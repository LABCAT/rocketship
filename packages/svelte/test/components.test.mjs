import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'
import { compile, preprocess } from 'svelte/compiler'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { createRawSnippet } from 'svelte'
import { render } from 'svelte/server'
import { preprocessCSS, resolveConfig } from 'vite'

const require = createRequire(import.meta.url)
const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const repoRoot = dirname(dirname(packageRoot))
const componentsDir = join(packageRoot, 'src', 'components')
// Compiled components are emitted inside node_modules so bare `svelte` imports resolve.
const renderCache = join(packageRoot, 'node_modules', '.cache', 'rocketship-svelte-component-tests')

/**
 * Compiles component source to a server-renderable ES module and imports it, mirroring
 * how the Svelte compiler consumes the component source at build time. Sibling
 * component imports are compiled too, so composed components (Field renders Label)
 * resolve instead of failing on the raw `.svelte` specifier.
 */
const runCache = join(renderCache, randomUUID())

const compileComponent = async (source, filename) => {
  const { code } = await preprocess(source, vitePreprocess(), { filename: `${filename}.svelte` })
  const { js } = compile(code, { generate: 'server', filename: `${filename}.svelte` })

  const siblings = [
    ...new Set(
      [...js.code.matchAll(/from\s+['"]\.\/([A-Za-z0-9_]+)\.svelte['"]/g)].map((match) => match[1]),
    ),
  ]
  for (const sibling of siblings) await loadComponent(sibling)

  const rewritten = js.code.replace(
    /from\s+(['"])\.\/([A-Za-z0-9_]+)\.svelte\1/g,
    (_, quote, sibling) => `from ${quote}./${sibling}.compiled.mjs${quote}`,
  )

  mkdirSync(runCache, { recursive: true })
  const file = join(runCache, `${filename}.compiled.mjs`)
  writeFileSync(file, rewritten)
  const module = await import(pathToFileURL(file).href)
  return module.default
}

const loadComponent = async (name) =>
  compileComponent(readFileSync(join(componentsDir, `${name}.svelte`), 'utf8'), name)

/** Compiles a throwaway wrapper component so several instances can render in one pass. */
const loadInline = async (source) => compileComponent(source, `inline-${randomUUID()}`)

/** Renders a component and returns the server-rendered body markup. */
const renderMarkup = (Component, props = {}) => render(Component, { props }).body

/**
 * Strips the Svelte server-render anchor comments (`<!--[0-->`, `<!--]-->`) so assertions can
 * read the markup the way a consumer sees it. Blocks left empty by a false `{#if}` become `<!---->`,
 * which is removed too.
 */
const visible = (markup) => markup.replace(/<!--[\s\S]*?-->/g, '')

/** Returns the opening tag for the first element with the given name. */
const openingTag = (markup, name) => markup.match(new RegExp(`<${name}\\b[^>]*>`))?.[0] ?? ''

/** Parses the class attribute of the first element with the given name into tokens. */
const classList = (markup, name = 'div') =>
  (openingTag(markup, name).match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean)

/** Renders a Svelte snippet around raw markup, standing in for a default slot. */
const snippet = (html) => createRawSnippet(() => ({ render: () => html }))

/**
 * Installs a jsdom window on `globalThis` and returns the Svelte client runtime. Svelte resolves
 * its entry through the `browser` export condition, which `node --test` does not set, so the
 * client module is imported from its file path instead.
 */
const setupDom = async () => {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true })
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
  })
  for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (key in globalThis) continue
    try {
      globalThis[key] = dom.window[key]
    } catch {
      // Read-only accessor on the Node global (location, top, ...): the component does not use it.
    }
  }

  const clientEntry = join(
    dirname(require.resolve('svelte/package.json')),
    'src',
    'index-client.js',
  )
  const client = await import(pathToFileURL(clientEntry).href)
  return { ...client, dom }
}

const { mount, tick, unmount, createRawSnippet: createClientSnippet } = await setupDom()

/**
 * Renders a Svelte snippet for a client-mounted component. The `svelte` entry resolves to the
 * server build under `node --test`, and a server snippet cannot be rendered by the client runtime.
 */
const clientSnippet = (html) => createClientSnippet(() => ({ render: () => html }))

/** Compiles a component for the browser and imports it, so effects and bindings run. */
const loadClientComponent = async (name) => {
  const source = readFileSync(join(componentsDir, `${name}.svelte`), 'utf8')
  const { code } = await preprocess(source, vitePreprocess(), { filename: `${name}.svelte` })
  const { js } = compile(code, { generate: 'client', filename: `${name}.svelte` })
  mkdirSync(renderCache, { recursive: true })
  const file = join(renderCache, `${name}-client-${randomUUID()}.mjs`)
  writeFileSync(file, js.code)
  const module = await import(pathToFileURL(file).href)
  return module.default
}

/**
 * Stands in for the platform ResizeObserver so a test can drive a re-measure on demand. The
 * callbacks are collected because the component registers one observer over two targets.
 */
const observerCallbacks = new Set()
globalThis.ResizeObserver = class {
  constructor(callback) {
    this.callback = callback
  }
  observe() {
    observerCallbacks.add(this.callback)
  }
  unobserve() {}
  disconnect() {
    observerCallbacks.delete(this.callback)
  }
}

/** Fires every observed resize, as the browser would after a layout change. */
const resize = () => {
  for (const callback of observerCallbacks) callback([])
}

/** jsdom does no layout, so the scroll and client widths are stubbed to model an overflow. */
const setOverflow = (element, scrollWidth, clientWidth) => {
  Object.defineProperty(element, 'scrollWidth', { value: scrollWidth, configurable: true })
  Object.defineProperty(element, 'clientWidth', { value: clientWidth, configurable: true })
}

/** Mounts a component into a detached target and returns the element plus a teardown. */
const mountComponent = async (Component, props = {}) => {
  const target = document.createElement('div')
  document.body.appendChild(target)
  const instance = mount(Component, { target, props })
  await tick()
  return {
    instance,
    target,
    unmount: () => {
      unmount(instance)
      target.remove()
    },
  }
}

/**
 * Client-side fixture harness for the interactive components (Accordion/Disclosure). It shares
 * the jsdom globals and Svelte client runtime installed by setupDom above, so both harnesses run
 * against one DOM. Components are compiled with `generate: 'client'` and their relative component
 * imports and the bare `svelte` specifier are rewritten to resolve from the cache directory.
 */
const ensureClientDom = () => ({ window: globalThis.window, dom: globalThis.document })

const clientCache = join(packageRoot, 'node_modules', '.cache', 'rocketship-svelte-client-tests')

/** Reads a component's raw source so it can be compiled for the client. */
const loadComponentSource = (name) => readFileSync(join(componentsDir, `${name}.svelte`), 'utf8')

/**
 * Compiles a component (or a test fixture) with `generate: 'client'` and writes it to the cache.
 * Shared components use a stable file name so fixtures can import them by path; fixtures get a
 * unique name.
 */
const writeClientComponent = async (name, source, { stable = false } = {}) => {
  ensureClientDom()
  const clientEntry = pathToFileURL(
    join(
      dirname(require.resolve('svelte/package.json')),
      require('svelte/package.json').exports['.'].browser,
    ),
  ).href

  const { code } = await preprocess(source, vitePreprocess(), { filename: `${name}.svelte` })
  const { js } = compile(code, { generate: 'client', filename: `${name}.svelte` })

  const rewritten = js.code
    .replace(
      /(['"])\.\/([A-Za-z0-9_.]+)\.svelte\1/g,
      (_, quote, base) => `${quote}./${base}.compiled.mjs${quote}`,
    )
    .replace(/(['"])svelte\1/g, (_, quote) => `${quote}${clientEntry}${quote}`)

  mkdirSync(clientCache, { recursive: true })
  const file = join(
    clientCache,
    stable ? `${name}.compiled.mjs` : `${name}-${randomUUID()}.compiled.mjs`,
  )
  writeFileSync(file, rewritten)
  return file
}

const importClientComponent = async (file) => (await import(pathToFileURL(file).href)).default

const loadFixtureComponent = async (name, source, options) =>
  importClientComponent(await writeClientComponent(name, source, options))

const mountFixture = async (markup, script = '') => {
  const { window } = ensureClientDom()
  const clientEntry = pathToFileURL(
    join(
      dirname(require.resolve('svelte/package.json')),
      require('svelte/package.json').exports['.'].browser,
    ),
  ).href
  const { mount, flushSync } = await import(clientEntry)

  // Both components must exist on disk before either is imported, because the compiled
  // Accordion imports the compiled Disclosure at module link time.
  for (const name of ['Accordion', 'Disclosure']) {
    await writeClientComponent(name, loadComponentSource(name), { stable: true })
  }

  const Fixture = await loadFixtureComponent(
    `Fixture-${randomUUID()}`,
    `<script lang="ts">
  import Accordion from './Accordion.svelte'
  import Disclosure from './Disclosure.svelte'
  ${script}
</script>
${markup}`,
  )

  const target = window.document.createElement('div')
  window.document.body.appendChild(target)
  const instance = mount(Fixture, { target })
  flushSync()

  return {
    window,
    target,
    instance,
    flushSync,
    details: () => [...target.querySelectorAll('details')],
  }
}

/** Simulates a summary activation the way a keyboard or pointer user would trigger it. */
const activateSummary = (window, details, flushSync, key = 'Enter') => {
  const summary = details.querySelector('summary')
  const keydown = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  summary.dispatchEvent(keydown)
  summary.click()
  details.dispatchEvent(new window.Event('toggle', { bubbles: true }))
  flushSync()
  return keydown.defaultPrevented
}

/**
 * Mounts a fixture that composes the form controls with Field and Label, so the wiring Field
 * hands to a control can be exercised against the real components rather than a stub. The
 * controls are compiled to stable siblings first, because the fixture links them at import time.
 */
const mountControlFixture = async (markup, script = '') => {
  const { window } = ensureClientDom()
  const clientEntry = pathToFileURL(
    join(
      dirname(require.resolve('svelte/package.json')),
      require('svelte/package.json').exports['.'].browser,
    ),
  ).href
  const { mount, flushSync } = await import(clientEntry)

  for (const name of [
    'Checkbox',
    'Field',
    'Fieldset',
    'FileInput',
    'Input',
    'Label',
    'Radio',
    'RadioGroup',
    'RangeInput',
    'Select',
    'Textarea',
  ]) {
    await writeClientComponent(name, loadComponentSource(name), { stable: true })
  }

  const Fixture = await loadFixtureComponent(
    `ControlFixture-${randomUUID()}`,
    `<script lang="ts">
  import Checkbox from './Checkbox.svelte'
  import Field from './Field.svelte'
  import Fieldset from './Fieldset.svelte'
  import FileInput from './FileInput.svelte'
  import Input from './Input.svelte'
  import Label from './Label.svelte'
  import Radio from './Radio.svelte'
  import RadioGroup from './RadioGroup.svelte'
  import RangeInput from './RangeInput.svelte'
  import Select from './Select.svelte'
  import Textarea from './Textarea.svelte'
  ${script}
</script>
${markup}`,
  )

  const target = window.document.createElement('div')
  window.document.body.appendChild(target)
  const instance = mount(Fixture, { target })
  flushSync()

  return {
    window,
    target,
    instance,
    flushSync,
    input: () => target.querySelector('input'),
    textarea: () => target.querySelector('textarea'),
    select: () => target.querySelector('select'),
    fieldsets: () => [...target.querySelectorAll('fieldset')],
    controls: () => [...target.querySelectorAll('input, select, textarea, button')],
  }
}

/** Types into a control the way a user would, so the bound state is what the test reads. */
const typeInto = (window, element, next) => {
  element.value = next
  element.dispatchEvent(new window.Event('input', { bubbles: true }))
}

/** Picks an option the way the native dropdown does: the browser sets the value, then fires change. */
const chooseOption = (window, element, next) => {
  element.value = next
  element.dispatchEvent(new window.Event('change', { bubbles: true }))
}

const containerModifiers = [
  'rs-container--full-width',
  'rs-container--wide',
  'rs-container--content',
]

test('packages/svelte exports the Alert, Button, Card, Container, Grid, Stack and Typography subpaths like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )

  for (const name of ['Alert', 'Button', 'Card', 'Container', 'Grid', 'Stack', 'Typography']) {
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `packages/svelte must export ./components/${name}`,
    )
    assert.ok(
      basePkg.exports[`./components/${name}`],
      `the Astro package must expose the same ./components/${name} key`,
    )
  }

  assert.ok(
    pkg.files.includes('src/components'),
    'src/components must be in files[] so the published tarball contains the Svelte components',
  )
})

test('packages/svelte exports Table from the barrel and as a subpath, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(
    pkg.exports['./components/Table'],
    './src/components/Table.svelte',
    'packages/svelte must export ./components/Table',
  )
  assert.equal(
    basePkg.exports?.['./components/Table'],
    './src/components/Table.astro',
    'Table is a port, so the import path matches the Astro entry',
  )
  assert.match(
    barrel,
    /export \{ default as Table \} from '\.\/components\/Table\.svelte'/,
    'the barrel must export the Table value',
  )
  assert.match(
    barrel,
    /export type \* from '\.\/components\/Table\.svelte'/,
    'the barrel must re-export the Table prop union types',
  )
})

test('Container renders .rs-container and only the modifier for each size', async () => {
  const Container = await loadComponent('Container')

  const cases = [
    { label: 'default (no prop)', props: {}, expected: [] },
    { label: 'default', props: { size: 'default' }, expected: [] },
    { label: 'full', props: { size: 'full' }, expected: ['rs-container--full-width'] },
    { label: 'wide', props: { size: 'wide' }, expected: ['rs-container--wide'] },
    { label: 'content', props: { size: 'content' }, expected: ['rs-container--content'] },
  ]

  for (const { label, props, expected } of cases) {
    const classes = classList(renderMarkup(Container, props))
    assert.ok(classes.includes('rs-container'), `Container ${label} must render .rs-container`)
    for (const modifier of containerModifiers) {
      if (expected.includes(modifier)) {
        assert.ok(classes.includes(modifier), `Container ${label} must render ${modifier}`)
      } else {
        assert.ok(!classes.includes(modifier), `Container ${label} must not render ${modifier}`)
      }
    }
  }
})

test('Container padded is independent of size and never implies a width modifier', async () => {
  const Container = await loadComponent('Container')

  const defaultClasses = classList(renderMarkup(Container, { padded: true }))
  assert.ok(defaultClasses.includes('rs-container'))
  assert.ok(defaultClasses.includes('rs-container--padded'))
  for (const modifier of containerModifiers) {
    assert.ok(!defaultClasses.includes(modifier), `padded alone must not add ${modifier}`)
  }

  const contentClasses = classList(renderMarkup(Container, { size: 'content', padded: true }))
  assert.ok(contentClasses.includes('rs-container--content'))
  assert.ok(contentClasses.includes('rs-container--padded'))

  const unpaddedClasses = classList(renderMarkup(Container, { size: 'content' }))
  assert.ok(!unpaddedClasses.includes('rs-container--padded'))
})

test('Container as renders the requested tag while keeping the block class', async () => {
  const Container = await loadComponent('Container')

  assert.ok(openingTag(renderMarkup(Container), 'div').startsWith('<div'))

  for (const tag of ['section', 'main', 'article', 'header', 'footer', 'nav']) {
    const markup = renderMarkup(Container, { as: tag })
    assert.ok(openingTag(markup, tag).length > 0, `Container as="${tag}" must render a <${tag}>`)
    assert.ok(!openingTag(markup, 'div'), `Container as="${tag}" must not render a <div>`)
    assert.ok(classList(markup, tag).includes('rs-container'))
  }
})

test('Container spreads native attributes and lets a consumer class compose with the block', async () => {
  const Container = await loadComponent('Container')

  const markup = renderMarkup(Container, {
    as: 'section',
    id: 'page',
    'data-region': 'main',
    class: 'consumer-class',
    children: snippet('<p>body</p>'),
  })

  const tag = openingTag(markup, 'section')
  assert.match(tag, /id="page"/)
  assert.match(tag, /data-region="main"/)
  assert.match(markup, /<p>body<\/p>/)

  const classes = classList(markup, 'section')
  assert.deepEqual(classes, ['rs-container', 'consumer-class'])
})

test('Typography renders .rs-typography around a children snippet', async () => {
  const Typography = await loadComponent('Typography')

  const markup = renderMarkup(Typography, { children: snippet('<h1>Title</h1>') })
  const classes = classList(markup)

  assert.deepEqual(classes, ['rs-typography'])
  assert.match(markup, /<h1>Title<\/h1>/)
})

test('Typography html renders raw markup and takes precedence over children', async () => {
  const Typography = await loadComponent('Typography')

  const markup = renderMarkup(Typography, {
    html: '<p>From html</p>',
    children: snippet('<p>From children</p>'),
  })

  assert.match(markup, /<p>From html<\/p>/)
  assert.doesNotMatch(markup, /From children/)
})

test('Typography as and class mirror the Astro component and spread native attributes', async () => {
  const Typography = await loadComponent('Typography')

  assert.ok(openingTag(renderMarkup(Typography), 'div').startsWith('<div'))

  for (const tag of ['section', 'article']) {
    const markup = renderMarkup(Typography, { as: tag, class: 'consumer-class', lang: 'en' })
    const classes = classList(markup, tag)
    assert.deepEqual(classes, ['rs-typography', 'consumer-class'])
    assert.match(openingTag(markup, tag), /lang="en"/)
  }
})

/** Compiles a `<style lang="scss">` body through the real Vite Sass pipeline. */
const compileStyleBlock = async (block) => {
  const config = await resolveConfig(
    { configFile: false, root: packageRoot, logLevel: 'silent' },
    'build',
  )
  const filename = join(packageRoot, 'src', 'Probe.svelte')
  const source = `<style lang="scss">\n${block}\n</style>`

  const style = async ({ content, attributes, filename: file }) => {
    if (attributes.lang !== 'scss') return
    const { code } = await preprocessCSS(content, `${file}.scss`, config)
    return { code }
  }

  const { code } = await preprocess(source, { style }, { filename })
  return code
}

/** Extracts the `<style>` body from a component so its rules can be compiled directly. */
const styleBlockOf = (name) => {
  const source = readFileSync(join(componentsDir, `${name}.svelte`), 'utf8')
  return source.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? ''
}

test('Container styles compile through the shared barrel and keep every Astro selector', async () => {
  const css = await compileStyleBlock(styleBlockOf('Container'))

  for (const selector of [
    '.rs-container',
    '.rs-container--content',
    '.rs-container--wide',
    '.rs-container--full-width',
    '.rs-container--padded',
    '.rs-container--no-gutters',
  ]) {
    assert.ok(css.includes(selector), `compiled Container CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /@media\s*\(min-width:\s*992px\)/,
    'the content modifier keeps the lg breakpoint from media-breakpoint-up',
  )
})

test('Typography styles compile through the shared barrel and keep the Astro element rules', async () => {
  const css = await compileStyleBlock(styleBlockOf('Typography'))

  for (const selector of [':where(.rs-typography) h1', ':where(.rs-typography) a']) {
    assert.ok(css.includes(selector), `compiled Typography CSS must contain ${selector}`)
  }
  assert.doesNotMatch(
    css,
    /(^|[\s,}])\.rs-typography\b/,
    'every tag rule is scoped at tag weight, so a class inside the prose wins',
  )
})

test('Typography style block is identical to Typography.astro inside :global', () => {
  assertPortsAstroStyle('Typography')
})

test('Button renders .rs-button with a modifier only for a non-default variant or size', async () => {
  const Button = await loadComponent('Button')

  for (const variant of ['primary', 'secondary', 'ghost', 'danger']) {
    for (const size of ['small', 'medium', 'large']) {
      assert.deepEqual(classList(renderMarkup(Button, { variant, size }), 'button'), [
        'rs-button',
        ...(variant === 'primary' ? [] : [`rs-button--${variant}`]),
        ...(size === 'medium' ? [] : [`rs-button--${size}`]),
      ])
    }
  }
})

test('Button defaults to a primary medium button and honours the type attribute', async () => {
  const Button = await loadComponent('Button')

  const defaultTag = openingTag(renderMarkup(Button), 'button')
  assert.ok(defaultTag.startsWith('<button'), 'Button defaults to the button tag')
  assert.match(defaultTag, /type="button"/, 'Button defaults to type="button"')
  assert.deepEqual(classList(renderMarkup(Button), 'button'), ['rs-button'])

  for (const type of ['submit', 'reset']) {
    assert.match(
      openingTag(renderMarkup(Button, { type }), 'button'),
      new RegExp(`type="${type}"`),
      `Button type="${type}" must reach the native attribute`,
    )
  }
})

test('Button disabled disables the native button and composes a consumer class', async () => {
  const Button = await loadComponent('Button')

  const markup = renderMarkup(Button, { disabled: true, class: 'consumer-class' })
  const tag = openingTag(markup, 'button')

  assert.match(tag, /\bdisabled\b/, 'disabled must render the native disabled attribute')
  assert.doesNotMatch(tag, /aria-disabled|role=|tabindex/, 'a native button needs no ARIA')
  assert.deepEqual(classList(markup, 'button'), ['rs-button', 'consumer-class'])
})

test('Button href alone decides the element, and a disabled link cannot be used', async () => {
  const Button = await loadComponent('Button')

  const linkMarkup = renderMarkup(Button, { href: '/docs' })
  assert.ok(!openingTag(linkMarkup, 'button'), 'a href must not render a <button>')
  const linkTag = openingTag(linkMarkup, 'a')
  assert.match(linkTag, /href="\/docs"/)
  assert.doesNotMatch(linkTag, /type=|role=|tabindex|aria-disabled/)
  assert.deepEqual(classList(linkMarkup, 'a'), ['rs-button'])

  const disabledMarkup = renderMarkup(Button, { href: '/docs', disabled: true })
  const disabledTag = openingTag(disabledMarkup, 'a')
  assert.match(disabledTag, /aria-disabled="true"/, 'disabled link exposes aria-disabled')
  assert.match(disabledTag, /role="link"/, 'disabled link keeps an explicit role')
  assert.match(disabledTag, /tabindex="-1"/, 'disabled link is removed from tab order')
  assert.doesNotMatch(disabledTag, /href=/, 'disabled link drops href')
  assert.deepEqual(classList(disabledMarkup, 'a'), ['rs-button', 'rs-button--disabled'])

  const asMarkup = renderMarkup(Button, { as: 'a' })
  assert.ok(openingTag(asMarkup, 'button'), 'there is no as prop: without href it is a button')
})

test('Button keeps a consumer role, tabindex and aria-disabled on a link unless it is disabled', async () => {
  const Button = await loadComponent('Button')
  const props = { href: '/docs', role: 'menuitem', tabindex: -1, 'aria-disabled': 'false' }

  const enabled = openingTag(renderMarkup(Button, props), 'a')
  assert.match(enabled, /href="\/docs"/)
  assert.match(enabled, /role="menuitem"/)
  assert.match(enabled, /tabindex="-1"/)
  assert.match(enabled, /aria-disabled="false"/)

  const disabled = openingTag(
    renderMarkup(Button, { ...props, tabindex: 0, disabled: true }),
    'a',
  )
  assert.match(disabled, /role="link"/, 'the disabled state wins over a consumer role')
  assert.match(disabled, /tabindex="-1"/, 'the disabled state wins over a consumer tabindex')
  assert.match(disabled, /aria-disabled="true"/)
  assert.doesNotMatch(disabled, /href=|menuitem/)
})

test('Button keeps the Astro style block inside :global, with fixed sizes', async () => {
  const lines = (block) =>
    block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  const astro = readFileSync(
    join(repoRoot, 'packages', 'base', 'src', 'components', 'Button.astro'),
    'utf8',
  )
  const [, ...rules] = lines(astro.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1])

  assert.deepEqual(lines(styleBlockOf('Button')), [
    "@use '@labcat2020/rocketship/styles/mixins' as *;",
    ':global {',
    ...rules,
    '}',
  ])

  const css = await compileStyleBlock(styleBlockOf('Button'))
  for (const modifier of ['secondary', 'ghost', 'danger', 'disabled', 'small', 'large']) {
    assert.ok(css.includes(`.rs-button--${modifier}`), `compiled CSS must style --${modifier}`)
  }
  assert.doesNotMatch(css, /\.rs-button--(primary|medium)\b/, 'the defaults have no modifier')
  assert.doesNotMatch(css, /@container/, 'sizes are fixed and never grow with the container')
})

test('packages/svelte exports Button and its types from the barrel', () => {
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.match(barrel, /export \{ default as Button \} from '\.\/components\/Button\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Button\.svelte'/)
})

test('Card renders the block plus body/content wrappers and no media band by default', async () => {
  const Card = await loadComponent('Card')

  const markup = renderMarkup(Card, { children: snippet('<p>Body</p>') })

  assert.deepEqual(classList(markup, 'article'), ['rs-card'])
  assert.ok(markup.includes('rs-card__body'), 'Card always renders the body wrapper')
  assert.ok(markup.includes('rs-card__content'), 'Card always renders the content wrapper')
  assert.ok(!markup.includes('rs-card__media'), 'Card omits the media band when media is absent')
  assert.ok(!markup.includes('rs-card__meta'), 'Card omits the meta row when meta is absent')
})

test('Card renders media and meta wrappers only when their snippets are provided', async () => {
  const Card = await loadComponent('Card')

  const mediaMarkup = renderMarkup(Card, { media: snippet('<img alt="" src="x.png" />') })
  assert.ok(mediaMarkup.includes('rs-card__media'), 'media snippet renders the media band')
  assert.match(mediaMarkup, /<img[^>]*src="x\.png"/)

  const metaMarkup = renderMarkup(Card, { meta: snippet('<span>Tag</span>') })
  assert.ok(metaMarkup.includes('rs-card__meta'), 'meta snippet renders the meta row')
  assert.ok(!metaMarkup.includes('rs-card__media'), 'a meta-only card keeps the media band off')

  const fullMarkup = renderMarkup(Card, {
    media: snippet('<img alt="" src="x.png" />'),
    meta: snippet('<span>Tag</span>'),
    children: snippet('<p>Body</p>'),
  })
  assert.ok(fullMarkup.indexOf('rs-card__media') < fullMarkup.indexOf('rs-card__body'))
  assert.ok(fullMarkup.indexOf('rs-card__body') < fullMarkup.indexOf('rs-card__meta'))
})

test('Card as and class mirror the Astro component and spread native attributes', async () => {
  const Card = await loadComponent('Card')

  for (const tag of ['section', 'div', 'li']) {
    const markup = renderMarkup(Card, { as: tag, class: 'consumer-class', id: 'card-1' })
    assert.ok(openingTag(markup, tag).length > 0, `Card as="${tag}" must render a <${tag}>`)
    assert.ok(!openingTag(markup, 'article'), `Card as="${tag}" must not render an <article>`)
    assert.deepEqual(classList(markup, tag), ['rs-card', 'consumer-class'])
    assert.match(openingTag(markup, tag), /id="card-1"/)
  }
})

test('Card styles compile through the shared barrel and keep every Astro selector', async () => {
  const css = await compileStyleBlock(styleBlockOf('Card'))

  for (const selector of [
    '.rs-card',
    '.rs-card__media',
    '.rs-card__body',
    '.rs-card__content',
    '.rs-card__meta',
    '.rs-card__title',
    '.rs-card__description',
    '.rs-card__token',
  ]) {
    assert.ok(css.includes(selector), `compiled Card CSS must contain ${selector}`)
  }
})

test('Grid renders .rs-grid with exactly the column modifier for each column count', async () => {
  const Grid = await loadComponent('Grid')

  const cases = [
    { columns: 2, expected: [] },
    { columns: 3, expected: ['rs-grid--3-cols'] },
    { columns: 4, expected: ['rs-grid--4-cols'] },
  ]
  const allModifiers = ['rs-grid--3-cols', 'rs-grid--4-cols']

  for (const { columns, expected } of cases) {
    const classes = classList(renderMarkup(Grid, { columns }))
    assert.deepEqual(classes, ['rs-grid', ...expected], `Grid columns=${columns} class list`)
    for (const modifier of allModifiers) {
      assert.equal(
        classes.includes(modifier),
        expected.includes(modifier),
        `Grid columns=${columns} must ${expected.includes(modifier) ? '' : 'not '}render ${modifier}`,
      )
    }
  }

  assert.deepEqual(classList(renderMarkup(Grid)), ['rs-grid'], 'Grid defaults to two columns')
})

test('Grid as renders a list while keeping the block class and spreads native attributes', async () => {
  const Grid = await loadComponent('Grid')

  assert.ok(openingTag(renderMarkup(Grid), 'div').startsWith('<div'))

  for (const tag of ['ul', 'ol']) {
    const markup = renderMarkup(Grid, {
      as: tag,
      columns: 3,
      class: 'consumer-class',
      'data-region': 'cards',
      children: snippet('<li>Item</li>'),
    })
    assert.ok(openingTag(markup, tag).length > 0, `Grid as="${tag}" must render a <${tag}>`)
    assert.ok(!openingTag(markup, 'div'), `Grid as="${tag}" must not render a <div>`)
    assert.deepEqual(classList(markup, tag), ['rs-grid', 'rs-grid--3-cols', 'consumer-class'])
    assert.match(openingTag(markup, tag), /data-region="cards"/)
    assert.match(markup, /<li>Item<\/li>/)
  }
})

test('Grid gives a list root role="list", which a passed role overrides', async () => {
  const Grid = await loadComponent('Grid')

  assert.doesNotMatch(openingTag(renderMarkup(Grid), 'div'), /\srole=/)
  for (const tag of ['ul', 'ol']) {
    assert.match(openingTag(renderMarkup(Grid, { as: tag }), tag), /\srole="list"/)
  }
  assert.match(openingTag(renderMarkup(Grid, { as: 'ul', role: 'menu' }), 'ul'), /\srole="menu"/)
})

test('Grid styles compile through the shared barrel and keep every Astro selector', async () => {
  assert.match(styleBlockOf('Grid'), /#\{rs-token\(space-4\)\}/, 'the token is not hand-written')
  const css = await compileStyleBlock(styleBlockOf('Grid'))

  for (const selector of ['.rs-grid', '.rs-grid--3-cols', '.rs-grid--4-cols']) {
    assert.ok(css.includes(selector), `compiled Grid CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /gap:\s*var\(--rs-grid-gap,\s*var\(--rs-space-4,\s*16px\)\)/,
    'the gap hook falls back to the space-4 token',
  )
  assert.match(
    css,
    /@container\s*\(min-width:\s*500px\)/,
    'the base grid restates two columns at the sm container query',
  )
  assert.match(
    css,
    /@container\s*\(min-width:\s*700px\)/,
    'the 3/4 column modifiers restate at the md container query',
  )
})

test('Alert renders .rs-alert and emits no modifier for the default info variant', async () => {
  const Alert = await loadComponent('Alert')

  assert.deepEqual(
    classList(renderMarkup(Alert)),
    ['rs-alert'],
    'info is the base class, no modifier',
  )
  assert.deepEqual(classList(renderMarkup(Alert, { variant: 'info' })), ['rs-alert'])

  const modifiers = ['rs-alert--info', 'rs-alert--success', 'rs-alert--warning', 'rs-alert--error']
  for (const variant of ['success', 'warning', 'error']) {
    const classes = classList(renderMarkup(Alert, { variant }))
    assert.deepEqual(classes, ['rs-alert', `rs-alert--${variant}`], `Alert ${variant} class list`)
    for (const modifier of modifiers) {
      assert.equal(
        classes.includes(modifier),
        modifier === `rs-alert--${variant}`,
        `Alert ${variant} must ${modifier === `rs-alert--${variant}` ? '' : 'not '}render ${modifier}`,
      )
    }
  }
})

test('Alert is always a div and takes no as prop, mirroring the Astro original', async () => {
  const Alert = await loadComponent('Alert')
  const source = loadComponentSource('Alert')

  assert.ok(openingTag(renderMarkup(Alert), 'div').startsWith('<div'), 'the root is a div')
  assert.doesNotMatch(
    source,
    /export type AlertTag/,
    'Alert has no tag union, so it takes no as prop',
  )
  assert.doesNotMatch(
    source,
    /svelte:element/,
    'the root is a fixed div, not a polymorphic element',
  )
  assert.match(
    source,
    /& HTMLAttributes<HTMLDivElement>/,
    'the fixed div root types the native attributes of a div, not HTMLElement',
  )
  assert.doesNotMatch(
    source,
    /HTMLAttributes<HTMLElement>/,
    'Alert never widens the native attributes beyond the div it renders',
  )
})

test('Alert takes an opt-in role with no default and never derives it from the variant', async () => {
  const Alert = await loadComponent('Alert')

  for (const variant of ['info', 'success', 'warning', 'error']) {
    assert.doesNotMatch(
      openingTag(renderMarkup(Alert, { variant }), 'div'),
      /role=/,
      `Alert ${variant} must render no role of its own`,
    )
  }

  for (const role of ['alert', 'status', 'note']) {
    assert.match(
      openingTag(renderMarkup(Alert, { role }), 'div'),
      new RegExp(`role="${role}"`),
      `Alert must forward the ${role} role the consumer opts into`,
    )
  }
})

test('Alert renders consumer content directly, with no title prop, snippet or body wrapper', async () => {
  const Alert = await loadComponent('Alert')

  const markup = visible(
    renderMarkup(Alert, {
      children: snippet(
        '<h3 class="rs-alert__title">Saved</h3><p class="rs-alert__description">Body</p>',
      ),
    }),
  )

  assert.match(markup, /<h3 class="rs-alert__title">Saved<\/h3>/)
  assert.match(markup, /<p class="rs-alert__description">Body<\/p>/)
  assert.ok(
    markup.indexOf('<h3') < markup.indexOf('<p'),
    'the consumer content renders in the order it was written',
  )
  assert.doesNotMatch(markup, /rs-alert__body/, 'Alert renders no content wrapper of its own')

  const source = loadComponentSource('Alert')
  assert.doesNotMatch(
    source,
    /title\??:/,
    'Alert takes no title prop, which would shadow the native attribute',
  )
  assert.doesNotMatch(
    source,
    /titleSlot/,
    'Alert takes no title snippet; the consumer writes the element',
  )
  assert.doesNotMatch(source, /<h[1-6]/, 'Alert never hard-codes a heading level')
})

test('Alert composes a consumer class and spreads native attributes onto the div', async () => {
  const Alert = await loadComponent('Alert')

  const markup = renderMarkup(Alert, {
    variant: 'success',
    class: 'consumer-class',
    id: 'alert-1',
    'data-region': 'banner',
  })
  const tag = openingTag(markup, 'div')

  assert.deepEqual(classList(markup), ['rs-alert', 'rs-alert--success', 'consumer-class'])
  assert.match(tag, /id="alert-1"/)
  assert.match(tag, /data-region="banner"/)
})

test('Alert styles compile through the shared barrel with the Astro rule block and no container queries', async () => {
  const source = styleBlockOf('Alert')
  const css = await compileStyleBlock(source)

  for (const selector of [
    '.rs-alert',
    '.rs-alert--success',
    '.rs-alert--warning',
    '.rs-alert--error',
    '.rs-alert__title',
    '.rs-alert__description',
  ]) {
    assert.ok(css.includes(selector), `compiled Alert CSS must contain ${selector}`)
  }

  assert.ok(!css.includes('.rs-alert--info'), 'the default variant has no modifier rule')
  assert.ok(!css.includes('rs-alert__body'), 'the body wrapper is gone from the styles too')
  assert.ok(!/@container/.test(css), 'Alert has one comfortable size, so no container queries')
  assert.ok(!/@media\s*\(min-width/.test(css), 'Alert uses no viewport media queries either')
  assert.ok(!/font-family/.test(css), 'components never set font-family')
  assert.match(css, /font-size:\s*inherit/, 'the title class cancels tag defaults with inherit')
  assert.match(
    css,
    /--rs-alert-bg:\s*var\(--rs-color-surface-elevated,/,
    'every token reaches the stylesheet through rs-token()',
  )
  assert.deepEqual(
    [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Alert names tokens only, never a hex literal',
  )
})

test('Stack is exported from the barrel, as a subpath, with its prop union types', async () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(pkg.exports['./components/Stack'], './src/components/Stack.svelte')
  assert.equal(
    basePkg.exports?.['./components/Stack'],
    './src/components/Stack.astro',
    'Stack is a port, so the import path matches the Astro entry',
  )
  assert.match(barrel, /export \{ default as Stack \} from '\.\/components\/Stack\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Stack\.svelte'/)

  const source = loadComponentSource('Stack')
  assert.match(source, /export type StackTag = 'div' \| 'ul' \| 'ol'/)
  assert.match(source, /export type StackGap = 'small' \| 'medium' \| 'large' \| 'xlarge'/)
})

test('Stack renders .rs-stack on a div with no gap modifier for the default medium gap', async () => {
  const Stack = await loadComponent('Stack')

  assert.deepEqual(
    classList(renderMarkup(Stack)),
    ['rs-stack'],
    'medium is the base class, no modifier',
  )
  assert.deepEqual(classList(renderMarkup(Stack, { gap: 'medium' })), ['rs-stack'])

  for (const gap of ['small', 'large', 'xlarge']) {
    assert.deepEqual(classList(renderMarkup(Stack, { gap })), ['rs-stack', `rs-stack--${gap}`])
  }
})

test('Stack as renders the requested tag and adds role="list" for ul and ol only', async () => {
  const Stack = await loadComponent('Stack')

  assert.doesNotMatch(openingTag(renderMarkup(Stack), 'div'), /role=/, 'a div needs no role')

  for (const tag of ['ul', 'ol']) {
    const markup = renderMarkup(Stack, {
      as: tag,
      gap: 'large',
      class: 'consumer-class',
      children: snippet('<li>Item</li>'),
    })
    assert.ok(openingTag(markup, tag).length > 0, `Stack as="${tag}" must render a <${tag}>`)
    assert.match(
      openingTag(markup, tag),
      /role="list"/,
      `Stack as="${tag}" must keep list semantics, because list-style: none drops them in Safari`,
    )
    assert.deepEqual(classList(markup, tag), ['rs-stack', 'rs-stack--large', 'consumer-class'])
    assert.match(markup, /<li>Item<\/li>/)
  }
})

test('Stack spreads native attributes onto the root', async () => {
  const Stack = await loadComponent('Stack')

  const markup = renderMarkup(Stack, { as: 'div', id: 'team', 'data-region': 'list' })
  const tag = openingTag(markup, 'div')

  assert.match(tag, /id="team"/)
  assert.match(tag, /data-region="list"/)
})

test('Stack styles compile through the shared barrel and mirror the Astro rule block', async () => {
  const source = styleBlockOf('Stack')
  const css = await compileStyleBlock(source)

  for (const selector of [
    '.rs-stack',
    '.rs-stack--small',
    '.rs-stack--large',
    '.rs-stack--xlarge',
  ]) {
    assert.ok(css.includes(selector), `compiled Stack CSS must contain ${selector}`)
  }

  assert.match(css, /--rs-stack-gap:\s*var\(--rs-space-4,/, 'medium reads the space-4 token')
  assert.match(css, /\.rs-stack--small\s*\{\s*--rs-stack-gap:\s*var\(--rs-space-2,/, 'small is 8px')
  assert.match(
    css,
    /\.rs-stack--large\s*\{\s*--rs-stack-gap:\s*var\(--rs-space-6,/,
    'large is 24px',
  )
  assert.match(
    css,
    /\.rs-stack--xlarge\s*\{\s*--rs-stack-gap:\s*var\(--rs-space-8,/,
    'xlarge is 40px, the space decision 30 puts between consecutive fieldsets',
  )
  assert.ok(!css.includes('.rs-stack--medium'), 'medium has no modifier rule')
  assert.match(
    css,
    /list-style:\s*none/,
    'the list marker is removed, which is why role=list is added',
  )
  assert.deepEqual(
    [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Stack names tokens only, never a hex literal',
  )
})

/** Reads a reviewed Astro component's style block, with the barrel import the Svelte port uses. */
const astroStyleBlockOf = (name) => {
  const source = readFileSync(
    join(repoRoot, 'packages', 'base', 'src', 'components', `${name}.astro`),
    'utf8',
  )
  return (source.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? '').replace(
    "@use '../styles/mixins' as *;",
    "@use '@labcat2020/rocketship/styles/mixins' as *;",
  )
}

/** Normalises a style block to its significant lines, so indentation cannot hide a difference. */
const significantLines = (block) =>
  block
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

/**
 * Asserts a Svelte style block is the Astro block plus the `:global` wrapper and nothing else.
 * Selectors, declarations and their order must match the reviewed original exactly.
 */
const assertPortsAstroStyle = (name) => {
  const [astroImport, ...astroBody] = significantLines(astroStyleBlockOf(name))
  const svelte = significantLines(styleBlockOf(name))

  assert.equal(
    svelte[0],
    astroImport,
    `${name} must import the shared barrel exactly as the Astro original does`,
  )
  assert.deepEqual(
    svelte,
    [astroImport, ':global {', ...astroBody, '}'],
    `${name} must keep the Astro rule block identical inside :global`,
  )
}

const tableRows = (rows) =>
  `<thead><tr><th class="rs-table__column-header" scope="col">Name</th></tr></thead><tbody>${rows
    .map(
      ([name, role]) =>
        `<tr class="rs-table__body-row"><th class="rs-table__row-header" scope="row">${name}</th>` +
        `<td class="rs-table__cell">${role}</td></tr>`,
    )
    .join('')}</tbody>`

test('Table renders one table carrying .rs-table, with no wrapper element', async () => {
  const Table = await loadComponent('Table')

  const markup = visible(renderMarkup(Table, { children: snippet(tableRows([])) }))

  assert.match(markup, /^<table\b/, 'the component is the semantic table, never a wrapper')
  assert.equal((markup.match(/<table\b/g) ?? []).length, 1, 'Table renders exactly one <table>')
  assert.ok(
    !markup.includes('rs-table-holder'),
    'the reviewed original has no holder: sideways scrolling belongs to Scroll',
  )
  assert.deepEqual(classList(markup, 'table'), ['rs-table'])
})

test('Table renders .rs-table--striped only when striped is set', async () => {
  const Table = await loadComponent('Table')

  for (const [label, props, expected] of [
    ['default', {}, ['rs-table']],
    ['striped', { striped: true }, ['rs-table', 'rs-table--striped']],
    ['explicit false', { striped: false }, ['rs-table']],
  ]) {
    const markup = renderMarkup(Table, { ...props, children: snippet(tableRows([])) })
    assert.deepEqual(classList(markup, 'table'), expected, `Table ${label}: wrong classes`)
  }
})

test('Table puts consumer classes and native attributes on the table itself', async () => {
  const Table = await loadComponent('Table')

  const markup = renderMarkup(Table, {
    striped: true,
    class: 'consumer-class',
    id: 'revenue',
    'aria-describedby': 'revenue-note',
    children: snippet(tableRows([['Ada Lovelace', 'Engineer']])),
  })

  assert.deepEqual(classList(markup, 'table'), ['rs-table', 'rs-table--striped', 'consumer-class'])
  const table = openingTag(markup, 'table')
  assert.match(table, /id="revenue"/)
  assert.match(table, /aria-describedby="revenue-note"/)
  assert.match(
    markup,
    /<td class="rs-table__cell">Engineer<\/td>/,
    'children render inside the table',
  )
})

test('Table keeps a fixed table root with no as prop, compact or hover', async () => {
  const source = loadComponentSource('Table')

  assert.doesNotMatch(source, /TableTag|as\?:/, 'a table has one valid root tag, so there is no as')
  for (const removed of ['compact', 'hover']) {
    assert.doesNotMatch(
      source,
      new RegExp(`^\\s*${removed}\\??:`, 'm'),
      `${removed} is not part of the reviewed API`,
    )
  }
  assert.doesNotMatch(
    source,
    /^\s*caption\??:\s*string/m,
    'the caption is a snippet, because the consumer slots the element that carries the id',
  )
})

test('Table renders the caption snippet as the table first child on the caption class', async () => {
  const Table = await loadComponent('Table')

  const markup = visible(
    renderMarkup(Table, {
      caption: snippet('<span id="usage-caption">Quarterly revenue</span>'),
      children: snippet(tableRows([])),
    }),
  )

  assert.match(
    markup,
    /^<table class="rs-table"><caption class="rs-table__caption"><span id="usage-caption">Quarterly revenue<\/span><\/caption>/,
    'the caption must be the first child of the table, which is the only position the browser accepts',
  )
  assert.equal((markup.match(/<caption\b/g) ?? []).length, 1, 'one caption snippet, one caption')
})

test('Table renders no caption element when the snippet is absent', async () => {
  const Table = await loadComponent('Table')

  const markup = renderMarkup(Table, { children: snippet(tableRows([])) })
  assert.ok(!markup.includes('<caption'), 'no caption snippet must render no <caption>')
})

test('Table renders no header or body cells of its own, so the consumer owns the markup', async () => {
  const Table = await loadComponent('Table')

  const markup = visible(renderMarkup(Table))
  for (const tag of ['thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption']) {
    assert.ok(
      !new RegExp(`<${tag}\\b`).test(markup),
      `Table must not render <${tag}>: the consumer writes every content element`,
    )
  }
})

test('Table styles compile through the shared barrel and keep every Astro selector', async () => {
  const css = await compileStyleBlock(styleBlockOf('Table'))

  for (const selector of [
    '.rs-table',
    '.rs-table--striped',
    '.rs-table__caption',
    '.rs-table__body-row:nth-child(even)',
    '.rs-table__body-row:last-child',
    '.rs-table__foot-row:last-child',
    '.rs-table__foot-row:first-child',
    '.rs-table__column-header',
    '.rs-table__row-header',
    '.rs-table__cell',
    '.rs-table__column-header--numeric',
    '.rs-table__cell--numeric',
  ]) {
    assert.ok(css.includes(selector), `compiled Table CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /border-collapse:\s*separate/,
    'separate honours border-radius, collapse does not',
  )
  assert.match(
    css,
    /clip-path:\s*inset\(0 round var\(--rs-table-border-radius/,
    'corners are clipped',
  )
  assert.match(css, /font-variant-numeric:\s*tabular-nums/, 'numeric classes align digits')
  assert.match(css, /text-align:\s*end/, 'numeric classes align to the inline end')
  assert.ok(
    !/@media|@container/.test(css),
    'Table has one size, so it takes no viewport or container query',
  )
  assert.ok(!/:hover/.test(css), 'striping is the only row aid, so there is no hover state')
  assert.deepEqual(
    [...styleBlockOf('Table').matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Table paints only through rs-token(), with no hex values of its own',
  )
})

test('Table style block is identical to Table.astro inside :global', () => {
  assertPortsAstroStyle('Table')
})

test('Scroll is exported from the barrel and as a subpath, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(
    pkg.exports['./components/Scroll'],
    './src/components/Scroll.svelte',
    'packages/svelte must export ./components/Scroll',
  )
  assert.equal(
    basePkg.exports['./components/Scroll'],
    './src/components/Scroll.astro',
    'Scroll is a port, so the import path matches the Astro entry',
  )
  assert.match(
    barrel,
    /export \{ default as Scroll \} from '\.\/components\/Scroll\.svelte'/,
    'the barrel must export the Scroll value',
  )
  assert.match(
    barrel,
    /export type \* from '\.\/components\/Scroll\.svelte'/,
    'the barrel must re-export the Scroll props type',
  )
  assert.match(
    loadComponentSource('Scroll'),
    /export type ScrollProps = \{/,
    'Scroll must export its prop type so a consumer can wrap it',
  )
})

test('Scroll renders one .rs-scroll div with no modifier by default', async () => {
  const Scroll = await loadComponent('Scroll')

  const markup = visible(renderMarkup(Scroll, { children: snippet('<p>Wide content</p>') }))

  assert.match(markup, /^<div class="rs-scroll"><p>Wide content<\/p><\/div>$/)
  assert.equal(
    (markup.match(/<div\b/g) ?? []).length,
    1,
    'Scroll is the block, not a wrapper chain',
  )
})

test('Scroll adds rs-scroll--vertical only when vertical is set', async () => {
  const Scroll = await loadComponent('Scroll')

  for (const [props, expected] of [
    [{}, ['rs-scroll']],
    [{ vertical: true }, ['rs-scroll', 'rs-scroll--vertical']],
    [{ vertical: false }, ['rs-scroll']],
  ]) {
    const markup = renderMarkup(Scroll, props)
    assert.deepEqual(classList(markup, 'div'), expected, `Scroll ${JSON.stringify(props)}`)
  }
})

test('Scroll leaves the region semantics to the consumer, who names and focuses it', async () => {
  const Scroll = await loadComponent('Scroll')

  const bare = openingTag(renderMarkup(Scroll), 'div')
  for (const attribute of ['role=', 'tabindex', 'aria-labelledby', 'aria-label']) {
    assert.ok(
      !bare.includes(attribute),
      `Scroll must not write ${attribute}: the consumer makes and names the region`,
    )
  }

  const markup = renderMarkup(Scroll, {
    vertical: true,
    tabindex: '0',
    role: 'region',
    'aria-labelledby': 'notes-heading',
    class: 'consumer-class',
  })
  assert.deepEqual(classList(markup, 'div'), ['rs-scroll', 'rs-scroll--vertical', 'consumer-class'])
  const region = openingTag(markup, 'div')
  assert.match(region, /tabindex="0"/, 'the consumer-supplied tab stop lands on the block')
  assert.match(region, /role="region"/, 'the consumer opts into the region role')
  assert.match(region, /aria-labelledby="notes-heading"/, 'the consumer supplies the region name')
})

test('Scroll keeps a fixed div root with no as prop, mirroring the Astro original', async () => {
  const source = loadComponentSource('Scroll')

  assert.doesNotMatch(source, /ScrollTag|as\?:/, 'a scroll container has one valid root tag')
  assert.match(
    source,
    /^<div \{\.\.\.attrs\} class=\{classes\}>/m,
    'the root takes the consumer attributes, including tabindex and role',
  )
})

test('Scroll styles compile through the shared barrel and keep every Astro selector', async () => {
  const css = await compileStyleBlock(styleBlockOf('Scroll'))

  for (const selector of ['.rs-scroll', '.rs-scroll:focus-visible', '.rs-scroll--vertical']) {
    assert.ok(css.includes(selector), `compiled Scroll CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /overflow-x:\s*auto/,
    'sideways scrolling only appears when content is too wide',
  )
  assert.match(css, /overflow-y:\s*auto/, 'the vertical modifier scrolls up and down')
  assert.match(
    css,
    /max-block-size:\s*var\(--rs-scroll-max-block-size,\s*70dvh\)/,
    'the height cap is a hook with a screen-sized fallback',
  )
  assert.match(
    css,
    /outline:\s*2px solid var\(--rs-color-focus-ring,/,
    'the focus ring is Scroll paint and uses the focus-ring token',
  )
  assert.match(css, /outline-offset:\s*2px/, 'the ring clears the content it surrounds')
  assert.ok(
    !/background|border|padding/.test(css),
    'Scroll paints nothing but the focus ring: no border, padding or background',
  )
  assert.ok(!/@media|@container/.test(css), 'Scroll has no size steps, so it has no query')
  assert.deepEqual(
    [...styleBlockOf('Scroll').matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Scroll names tokens only, never a hex literal',
  )
})

test('Scroll style block is identical to Scroll.astro inside :global', () => {
  assertPortsAstroStyle('Scroll')
})

/** Builds a `children` snippet that renders the wiring Field hands to the control. */
const controlSnippet = () =>
  createRawSnippet((wiring) => ({
    render: () => {
      const props = wiring()
      const describedBy = props['aria-describedby']
      const invalid = props['aria-invalid']
      return [
        '<input',
        ` id="${props.id}"`,
        describedBy ? ` aria-describedby="${describedBy}"` : '',
        invalid ? ` aria-invalid="${invalid}"` : '',
        props.required ? ' required' : '',
        props.disabled ? ' disabled' : '',
        ' />',
      ].join('')
    },
  }))

/** Reads an attribute value off the first tag that carries it. */
const attributeValue = (markup, name) =>
  markup.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? undefined

test('Label renders .rs-label, defaults to <label> and only forwards for on a real label', async () => {
  const Label = await loadComponent('Label')

  const markup = renderMarkup(Label, { for: 'email', children: snippet('Email') })
  const tag = openingTag(markup, 'label')
  assert.ok(tag.startsWith('<label'), 'Label defaults to the label tag')
  assert.match(tag, /for="email"/)
  assert.deepEqual(classList(markup, 'label'), ['rs-label'])
  assert.match(markup, />Email</)

  for (const nonLabelTag of ['span', 'div']) {
    const nonLabel = renderMarkup(Label, { as: nonLabelTag, for: 'email' })
    assert.ok(
      openingTag(nonLabel, nonLabelTag).length > 0,
      `Label as="${nonLabelTag}" must render a <${nonLabelTag}>`,
    )
    assert.doesNotMatch(
      openingTag(nonLabel, nonLabelTag),
      /for=/,
      `Label as="${nonLabelTag}" must not render for — only a real label can own it`,
    )
    assert.ok(classList(nonLabel, nonLabelTag).includes('rs-label'))
  }
})

test('Label required and optional markers stay inside the label element', async () => {
  const Label = await loadComponent('Label')

  const required = renderMarkup(Label, { required: true, children: snippet('Email') })
  assert.match(required, /<span class="rs-label__required" aria-hidden="true">\*<\/span>/)
  assert.match(required, /<span class="rs-label__sr-only">\(required\)<\/span>/)
  assert.doesNotMatch(required, /rs-label__optional/)

  const optional = renderMarkup(Label, { optional: true, children: snippet('Phone') })
  assert.match(optional, /<span class="rs-label__optional">\(optional\)<\/span>/)
  assert.doesNotMatch(optional, /rs-label__required/)

  const both = renderMarkup(Label, { required: true, optional: true, children: snippet('Email') })
  assert.match(both, /rs-label__required/, 'required wins when both are set')
  assert.doesNotMatch(
    both,
    /rs-label__optional/,
    'required and optional are exclusive — never both',
  )

  const custom = renderMarkup(Label, {
    required: true,
    requiredText: '(must fill)',
    optionalText: '(nice to have)',
  })
  assert.match(custom, /<span class="rs-label__sr-only">\(must fill\)<\/span>/)

  const customOptional = renderMarkup(Label, {
    optional: true,
    requiredText: '(must fill)',
    optionalText: '(nice to have)',
  })
  assert.match(customOptional, /<span class="rs-label__optional">\(nice to have\)<\/span>/)

  const plain = renderMarkup(Label, { children: snippet('Notes') })
  assert.doesNotMatch(plain, /rs-label__required/)
  assert.doesNotMatch(plain, /rs-label__optional/)
})

test('Label composes a consumer class and spreads native attributes', async () => {
  const Label = await loadComponent('Label')

  const markup = renderMarkup(Label, {
    class: 'consumer-class',
    id: 'email-label',
    'data-test': 'label',
    children: snippet('Email'),
  })

  assert.deepEqual(classList(markup, 'label'), ['rs-label', 'consumer-class'])
  const tag = openingTag(markup, 'label')
  assert.match(tag, /id="email-label"/)
  assert.match(tag, /data-test="label"/)
})

test('Field renders the label, control, hint and error blocks it is given', async () => {
  const Field = await loadComponent('Field')

  const markup = renderMarkup(Field, {
    label: 'Email',
    hint: 'We only use this to reach you.',
    error: 'Enter a valid address.',
    children: controlSnippet(),
  })

  assert.ok(classList(markup).includes('rs-field'))
  assert.match(markup, /class="rs-field__label"/)
  assert.match(markup, /class="rs-field__control"/)
  assert.match(markup, /class="rs-field__hint"/)
  assert.match(markup, /class="rs-field__error"/)
  assert.match(markup, /We only use this to reach you\./)
  assert.match(markup, /Enter a valid address\./)

  const bare = renderMarkup(Field, { children: controlSnippet() })
  assert.doesNotMatch(bare, /rs-field__label/)
  assert.doesNotMatch(bare, /rs-field__hint/)
  assert.doesNotMatch(bare, /rs-field__error/)
  assert.match(bare, /class="rs-field__control"/)
})

test('Field generates an id, links the label to the control and derives hint and error ids', async () => {
  const Field = await loadComponent('Field')

  const markup = renderMarkup(Field, {
    label: 'Email',
    hint: 'Helper',
    error: 'Problem',
    children: controlSnippet(),
  })

  const controlId = attributeValue(openingTag(markup, 'input'), 'id')
  assert.match(controlId, /^rs-field-/, 'a missing id must be generated with the rs-field prefix')

  assert.equal(
    attributeValue(openingTag(markup, 'label'), 'for'),
    controlId,
    'the generated label for must match the control id',
  )

  const hintTag = markup.match(/<div class="rs-field__hint" id="([^"]*)"/)?.[1]
  const errorTag = markup.match(/<div class="rs-field__error" id="([^"]*)"/)?.[1]
  assert.equal(hintTag, `${controlId}-hint`)
  assert.equal(errorTag, `${controlId}-error`)

  const describedBy = attributeValue(openingTag(markup, 'input'), 'aria-describedby')
  assert.equal(describedBy, `${controlId}-hint ${controlId}-error`)
})

test('Field respects an explicit id and explicit hint and error ids', async () => {
  const Field = await loadComponent('Field')

  const markup = renderMarkup(Field, {
    id: 'account-email',
    hintId: 'account-email-help',
    errorId: 'account-email-error',
    label: 'Email',
    hint: 'Helper',
    error: 'Problem',
    children: controlSnippet(),
  })

  assert.equal(attributeValue(openingTag(markup, 'input'), 'id'), 'account-email')
  assert.equal(attributeValue(openingTag(markup, 'label'), 'for'), 'account-email')
  assert.match(markup, /class="rs-field__hint" id="account-email-help"/)
  assert.match(markup, /class="rs-field__error" id="account-email-error"/)
  assert.equal(
    attributeValue(openingTag(markup, 'input'), 'aria-describedby'),
    'account-email-help account-email-error',
  )

  const derived = renderMarkup(Field, {
    id: 'account-email',
    label: 'Email',
    hint: 'Helper',
    error: 'Problem',
    children: controlSnippet(),
  })
  assert.equal(
    attributeValue(derived, 'aria-describedby'),
    'account-email-hint account-email-error',
  )
})

test('Field only lists the hint and error ids that are actually rendered', async () => {
  const Field = await loadComponent('Field')

  const hintOnly = renderMarkup(Field, {
    id: 'f1',
    hint: 'Helper',
    children: controlSnippet(),
  })
  assert.equal(attributeValue(openingTag(hintOnly, 'input'), 'aria-describedby'), 'f1-hint')
  assert.doesNotMatch(hintOnly, /aria-invalid/)

  const errorOnly = renderMarkup(Field, {
    id: 'f2',
    error: 'Problem',
    children: controlSnippet(),
  })
  assert.equal(attributeValue(openingTag(errorOnly, 'input'), 'aria-describedby'), 'f2-error')
  assert.equal(attributeValue(openingTag(errorOnly, 'input'), 'aria-invalid'), 'true')

  const neither = renderMarkup(Field, { id: 'f3', children: controlSnippet() })
  assert.doesNotMatch(neither, /aria-describedby/)
  assert.doesNotMatch(neither, /aria-invalid/)
})

test('Field marks an error invalid and clears it once the error is removed', async () => {
  const Field = await loadComponent('Field')

  const invalid = renderMarkup(Field, { id: 'f1', error: 'Problem', children: controlSnippet() })
  assert.equal(attributeValue(openingTag(invalid, 'input'), 'aria-invalid'), 'true')

  const valid = renderMarkup(Field, { id: 'f1', children: controlSnippet() })
  assert.doesNotMatch(openingTag(valid, 'input'), /aria-invalid/)
})

test('Field propagates required and disabled to the control wiring and label', async () => {
  const Field = await loadComponent('Field')

  const markup = renderMarkup(Field, {
    id: 'f1',
    label: 'Email',
    required: true,
    disabled: true,
    children: controlSnippet(),
  })

  const input = openingTag(markup, 'input')
  assert.match(input, /\brequired\b/, 'required must reach the control')
  assert.match(input, /\bdisabled\b/, 'disabled must reach the control')
  assert.ok(classList(markup).includes('rs-field--disabled'))
  assert.match(markup, /<span class="rs-label__required" aria-hidden="true">\*<\/span>/)

  const enabled = renderMarkup(Field, { id: 'f1', label: 'Email', children: controlSnippet() })
  assert.doesNotMatch(openingTag(enabled, 'input'), /\brequired\b/)
  assert.doesNotMatch(openingTag(enabled, 'input'), /\bdisabled\b/)
  assert.ok(!classList(enabled).includes('rs-field--disabled'))
})

test('Field exposes aria-disabled on the wrapper only while disabled', async () => {
  const Field = await loadComponent('Field')

  const disabled = renderMarkup(Field, { id: 'f1', disabled: true, children: controlSnippet() })
  assert.match(openingTag(disabled, 'div'), /aria-disabled="true"/)

  const enabled = renderMarkup(Field, { id: 'f1', children: controlSnippet() })
  assert.doesNotMatch(openingTag(enabled, 'div'), /aria-disabled/)

  const explicit = renderMarkup(Field, {
    id: 'f1',
    'aria-disabled': 'true',
    children: controlSnippet(),
  })
  assert.match(
    openingTag(explicit, 'div'),
    /aria-disabled="true"/,
    'a consumer aria-disabled must be forwarded while enabled',
  )

  const override = renderMarkup(Field, {
    id: 'f1',
    disabled: true,
    'aria-disabled': 'false',
    children: controlSnippet(),
  })
  assert.match(
    openingTag(override, 'div'),
    /aria-disabled="true"/,
    'the disabled prop owns aria-disabled on the wrapper',
  )
})

test('Field disabled dims the label, control, hint and error together', async () => {
  const css = await compileStyleBlock(styleBlockOf('Field'))
  const disabledBlock = css.match(/\.rs-field--disabled[^{]*\{([^}]*)\}/)?.[0] ?? ''

  for (const element of ['__label', '__control', '__hint', '__error']) {
    assert.match(
      disabledBlock,
      new RegExp(`\\.rs-field--disabled\\s+\\.rs-field${element}\\b`),
      `the disabled modifier must dim .rs-field${element}`,
    )
  }

  assert.match(disabledBlock, /opacity:\s*0?\.\d+/, 'dimming must use a reduced opacity')
})

test('Field forwards requiredText and optionalText to the Label it renders', async () => {
  const Field = await loadComponent('Field')

  const required = renderMarkup(Field, {
    id: 'f1',
    label: 'Email',
    required: true,
    requiredText: '(must fill)',
    children: controlSnippet(),
  })
  assert.match(required, /<span class="rs-label__sr-only">\(must fill\)<\/span>/)

  const optional = renderMarkup(Field, {
    id: 'f2',
    label: 'Referral code',
    optional: true,
    optionalText: '(nice to have)',
    children: controlSnippet(),
  })
  assert.match(optional, /<span class="rs-label__optional">\(nice to have\)<\/span>/)
})

test('Field passes its control id into the labelSlot so for cannot drift', async () => {
  const Field = await loadComponent('Field')
  const labelSlot = createRawSnippet((id) => ({
    render: () => `<label class="custom-label" for="${id()}">Custom</label>`,
  }))

  const markup = renderMarkup(Field, {
    id: 'account-name',
    labelSlot,
    children: controlSnippet(),
  })

  const controlId = attributeValue(openingTag(markup, 'input'), 'id')
  assert.equal(controlId, 'account-name')
  assert.equal(
    attributeValue(openingTag(markup, 'label'), 'for'),
    controlId,
    'the labelSlot id must be the control id Field generated or received',
  )

  const generated = renderMarkup(Field, { labelSlot, children: controlSnippet() })
  const generatedId = attributeValue(openingTag(generated, 'input'), 'id')
  assert.match(generatedId, /^rs-field-/, 'a missing id must still be generated for the slot')
  assert.equal(attributeValue(openingTag(generated, 'label'), 'for'), generatedId)
})

test('Field gives each instance a distinct generated id', async () => {
  const TwoFields = await loadInline(`<script>
    import Field from './Field.svelte'
  </script>
  <Field label="One">
    {#snippet children(control)}
      <input {...control} />
    {/snippet}
  </Field>
  <Field label="Two">
    {#snippet children(control)}
      <input {...control} />
    {/snippet}
  </Field>`)

  const markup = renderMarkup(TwoFields)
  const ids = [...markup.matchAll(/<input id="([^"]*)"/g)].map((match) => match[1])

  assert.equal(ids.length, 2, 'both fields must render a control')
  assert.notEqual(ids[0], ids[1], 'two Field instances must not share a generated id')

  const fors = [...markup.matchAll(/<label[^>]*for="([^"]*)"/g)].map((match) => match[1])
  assert.deepEqual(fors, ids, 'each label for must follow its own control id')
})

test('Field keeps hint and error ids in sync when they come from snippets', async () => {
  const Field = await loadComponent('Field')

  const markup = renderMarkup(Field, {
    id: 'custom',
    hintId: 'custom-hint',
    hintSlot: snippet('Custom helper'),
    errorSlot: snippet('Custom problem'),
    children: controlSnippet(),
  })

  assert.match(markup, /Custom helper/)
  assert.match(markup, /Custom problem/)
  assert.match(markup, /class="rs-field__hint" id="custom-hint"/)
  assert.match(markup, /class="rs-field__error" id="custom-error"/)
  assert.equal(
    attributeValue(openingTag(markup, 'input'), 'aria-describedby'),
    'custom-hint custom-error',
  )
})

test('Field as and class mirror the Astro component and spread native attributes', async () => {
  const Field = await loadComponent('Field')

  assert.ok(openingTag(renderMarkup(Field), 'div').startsWith('<div'))

  const markup = renderMarkup(Field, {
    as: 'section',
    class: 'consumer-class',
    'data-region': 'account',
    children: controlSnippet(),
  })
  assert.ok(openingTag(markup, 'section').length > 0, 'Field as="section" must render a <section>')
  assert.deepEqual(classList(markup, 'section'), ['rs-field', 'consumer-class'])
  assert.match(openingTag(markup, 'section'), /data-region="account"/)

  const wrapped = renderMarkup(Field, { id: 'field-section', children: controlSnippet() })
  assert.equal(
    attributeValue(openingTag(wrapped, 'input'), 'id'),
    'field-section',
    'Field id is the control id, not a wrapper attribute',
  )
})

test('Field styles compile through the shared barrel and keep the Astro selectors', async () => {
  const css = await compileStyleBlock(styleBlockOf('Field'))

  for (const selector of [
    '.rs-field',
    '.rs-field__control',
    '.rs-field__hint',
    '.rs-field__error',
  ]) {
    assert.ok(css.includes(selector), `compiled Field CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /@container\s*\(min-width:\s*500px\)/,
    'Field restates its gap at the sm container query',
  )
})

test('Label styles compile through the shared barrel and keep the Astro selectors', async () => {
  const css = await compileStyleBlock(styleBlockOf('Label'))

  for (const selector of [
    '.rs-label',
    '.rs-label__required',
    '.rs-label__optional',
    '.rs-label__sr-only',
  ]) {
    assert.ok(css.includes(selector), `compiled Label CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /@container\s*\(min-width:\s*500px\)/,
    'Label restates its type scale at the sm container query',
  )
})

test('packages/svelte/src/index.ts re-exports Field and Label with their prop union types', () => {
  const index = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))

  const unions = {
    Field: ['FieldTag', 'FieldControlProps'],
    Label: ['LabelTag'],
  }

  for (const [name, exportedTypes] of Object.entries(unions)) {
    assert.match(
      index,
      new RegExp(`export \\{ default as ${name} \\} from './components/${name}\\.svelte'`),
      `index.ts must export the ${name} component`,
    )
    assert.match(
      index,
      new RegExp(`export type \\* from './components/${name}\\.svelte'`),
      `index.ts must re-export the ${name} prop union types`,
    )
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `package.json must expose ./components/${name}`,
    )

    const source = readFileSync(join(componentsDir, `${name}.svelte`), 'utf8')
    for (const exportedType of exportedTypes) {
      assert.match(
        source,
        new RegExp(`export type ${exportedType}\\b`),
        `${name}.svelte must export the ${exportedType} union`,
      )
    }
  }
})

test('Disclosure and Accordion are exported with subpaths and exported prop union types', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const index = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  for (const name of ['Accordion', 'Disclosure']) {
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `packages/svelte must export ./components/${name}`,
    )
    assert.match(
      index,
      new RegExp(`export \\{ default as ${name} \\}`),
      `${name} must be re-exported`,
    )
    assert.match(
      index,
      new RegExp(`export type \\* from './components/${name}.svelte'`),
      `${name} prop types must be re-exported`,
    )
  }

  const disclosure = loadComponentSource('Disclosure')
  assert.match(disclosure, /export type DisclosureTag = 'details'/)
  const accordion = loadComponentSource('Accordion')
  assert.match(accordion, /export type AccordionMode = 'multiple' \| 'single'/)
  assert.match(accordion, /export type AccordionTag = 'div' \| 'section' \| 'article' \| 'ul'/)
})

test('Disclosure renders native details/summary, the rs-disclosure classes, and spreads attrs', async () => {
  const Disclosure = await loadComponent('Disclosure')
  const markup = renderMarkup(Disclosure, {
    summary: 'Release notes',
    id: 'notes',
    'data-testid': 'notes',
    children: snippet('<p>Body</p>'),
  })

  const root = openingTag(markup, 'details')
  assert.ok(
    classList(markup, 'details').includes('rs-disclosure'),
    'the root must be a details element with rs-disclosure',
  )
  assert.match(root, /id="notes"/, 'native attributes must spread onto the root')
  assert.match(root, /data-testid="notes"/, 'data attributes must spread onto the root')
  assert.ok(
    markup.includes('<summary class="rs-disclosure__summary"'),
    'the summary must carry its element class',
  )
  assert.ok(
    markup.includes('rs-disclosure__label'),
    'the summary label must carry its element class',
  )
  assert.ok(
    markup.includes('<span class="rs-disclosure__indicator" aria-hidden="true">'),
    'the indicator must be decorative',
  )
  assert.ok(
    markup.includes('<div class="rs-disclosure__panel">'),
    'the panel must carry its element class',
  )

  const closed = renderMarkup(Disclosure, { summary: 'Release notes' })
  assert.ok(
    !openingTag(closed, 'details').includes('open'),
    'a closed disclosure must not render the open attribute',
  )

  const opened = renderMarkup(Disclosure, { summary: 'Release notes', open: true })
  assert.match(
    openingTag(opened, 'details'),
    /\bopen\b/,
    'an open disclosure must render the open attribute',
  )
})

test('Disclosure falls back to the summary snippet when no summary string is given', async () => {
  const Disclosure = await loadComponent('Disclosure')
  const markup = renderMarkup(Disclosure, {
    summarySlot: snippet('<strong>Custom</strong> label'),
    children: snippet('<p>Body</p>'),
  })

  assert.ok(
    markup.includes('<strong>Custom</strong> label'),
    'the summary snippet must render inside the summary',
  )

  const preferred = renderMarkup(Disclosure, {
    summary: 'Plain label',
    summarySlot: snippet('<strong>Custom</strong> label'),
  })
  assert.ok(preferred.includes('Plain label'), 'the summary string wins when both are provided')
  assert.ok(
    !preferred.includes('<strong>Custom</strong>'),
    'the snippet must not render when a summary string exists',
  )
})

test('bind:open stays in sync with the native details state in both directions', async () => {
  const { window, target, flushSync, details } = await mountFixture(
    `<Disclosure summary="Bound" bind:open>body</Disclosure>
  <p data-state>{open}</p>`,
    `let { open = $bindable(false) } = $props()`,
  )

  const element = details()[0]
  const state = () => target.querySelector('[data-state]').textContent
  assert.equal(element.open, false)
  assert.equal(state(), 'false')

  activateSummary(window, element, flushSync)
  assert.equal(element.open, true, 'activating the summary must open the element')
  assert.equal(state(), 'true', 'the bound parent state must follow the element')

  activateSummary(window, element, flushSync)
  assert.equal(element.open, false, 'activating again must close the element')
  assert.equal(state(), 'false', 'the bound parent state must follow the element on close')
})

test('a programmatic open prop drives the element and a native toggle reports back', async () => {
  const { window, target, flushSync, details } = await mountFixture(
    `<Disclosure summary="Controlled" bind:open>body</Disclosure>
  <p data-state>{open}</p>`,
    `let { open = $bindable(false) } = $props()`,
  )

  const element = details()[0]
  element.open = true
  element.dispatchEvent(new window.Event('toggle', { bubbles: true }))
  flushSync()

  assert.equal(
    target.querySelector('[data-state]').textContent,
    'true',
    'a native toggle must reach the bound state',
  )
  assert.equal(element.open, true)
})

test('keyboard activation toggles a summary and leaves the native behaviour intact', async () => {
  const { window, flushSync, details } = await mountFixture(
    `<Disclosure summary="Keyboard">body</Disclosure>`,
  )
  const element = details()[0]

  for (const key of ['Enter', ' ']) {
    const prevented = activateSummary(window, element, flushSync, key)
    assert.equal(prevented, false, `the ${key} keydown must not be prevented`)
    assert.equal(element.open, true, `the ${key} key must open the disclosure`)

    activateSummary(window, element, flushSync, key)
    assert.equal(element.open, false, `the ${key} key must close the disclosure again`)
  }
})

test('single-open mode closes the sibling that was open', async () => {
  const { window, flushSync, details } = await mountFixture(`<Accordion mode="single">
    <Disclosure summary="A">a</Disclosure>
    <Disclosure summary="B">b</Disclosure>
    <Disclosure summary="C">c</Disclosure>
  </Accordion>`)

  const [first, second, third] = details()
  activateSummary(window, first, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true, false, false],
  )

  activateSummary(window, second, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [false, true, false],
    'opening a sibling must close the previously open disclosure',
  )

  activateSummary(window, third, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [false, false, true],
  )

  activateSummary(window, third, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [false, false, false],
    'closing the open disclosure must leave every sibling closed',
  )
})

test('multiple mode keeps siblings open independently', async () => {
  const { window, flushSync, details } = await mountFixture(`<Accordion>
    <Disclosure summary="A">a</Disclosure>
    <Disclosure summary="B">b</Disclosure>
  </Accordion>`)

  const [first, second] = details()
  activateSummary(window, first, flushSync)
  activateSummary(window, second, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true, true],
  )

  activateSummary(window, first, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [false, true],
  )
})

test('Accordion renders rs-accordion and marks single mode, and spreads attrs', async () => {
  const Accordion = await loadComponent('Accordion')
  const multiple = renderMarkup(Accordion, { 'data-testid': 'faq', children: snippet('<p>x</p>') })
  const multipleTag = openingTag(multiple, 'div')
  assert.ok(classList(multiple, 'div').includes('rs-accordion'))
  assert.match(multipleTag, /data-testid="faq"/)
  assert.ok(
    !multiple.includes('rs-accordion--single'),
    'multiple mode must not render the single modifier',
  )

  const single = renderMarkup(Accordion, { mode: 'single' })
  assert.deepEqual(classList(single, 'div'), ['rs-accordion', 'rs-accordion--single'])
})

test('two initially-open items in single mode settle to one open disclosure', async () => {
  const { details } = await mountFixture(`<Accordion mode="single">
    <Disclosure summary="A" open>a</Disclosure>
    <Disclosure summary="B" open>b</Disclosure>
    <Disclosure summary="C">c</Disclosure>
  </Accordion>`)

  assert.deepEqual(
    details().map((element) => element.open),
    [false, true, false],
    'the last registered open disclosure wins',
  )
})

test('mode can change at runtime and a second single-mode accordion stays isolated', async () => {
  const { window, flushSync, details, instance } = await mountFixture(
    `<Accordion {mode}>
    <Disclosure summary="A">a</Disclosure>
    <Disclosure summary="B">b</Disclosure>
  </Accordion>
  <Accordion mode="single">
    <Disclosure summary="X">x</Disclosure>
    <Disclosure summary="Y">y</Disclosure>
  </Accordion>`,
    `let mode = $state('multiple')
  export const setMode = (value: 'multiple' | 'single') => { mode = value }`,
  )

  const [first, second, x, y] = details()
  activateSummary(window, first, flushSync)
  activateSummary(window, second, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true, true, false, false],
  )

  activateSummary(window, x, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true, true, true, false],
    'a separate accordion must not close disclosures in another accordion',
  )

  instance.setMode('single')
  flushSync()
  assert.deepEqual(
    details().map((element) => element.open),
    [false, true, true, false],
    'switching to single mode must collapse the first accordion to its most recent panel and leave the other alone',
  )

  activateSummary(window, y, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [false, true, false, true],
    'the two accordions must stay isolated from each other',
  )
})

test('an item removed from a single-open accordion stops receiving sibling updates', async () => {
  const { window, flushSync, details, instance } = await mountFixture(
    `<Accordion mode="single">
    {#if showA}<Disclosure summary="A">a</Disclosure>{/if}
    <Disclosure summary="B">b</Disclosure>
  </Accordion>`,
    `let showA = $state(true)
  export const setShowA = (value: boolean) => { showA = value }`,
  )

  activateSummary(window, details()[0], flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true, false],
  )

  instance.setShowA(false)
  flushSync()
  assert.equal(details().length, 1, 'the removed item must leave the DOM')

  const remaining = details()[0]
  assert.equal(remaining.open, false, 'the surviving item must stay closed')
  activateSummary(window, remaining, flushSync)
  assert.deepEqual(
    details().map((element) => element.open),
    [true],
  )
})

test('Disclosure and Accordion styles compile through the shared barrel with the expected selectors', async () => {
  const disclosure = await compileStyleBlock(styleBlockOf('Disclosure'))
  for (const selector of [
    '.rs-disclosure',
    '.rs-disclosure__summary',
    '.rs-disclosure__label',
    '.rs-disclosure__indicator',
    '.rs-disclosure__panel',
    '.rs-disclosure[open]',
  ]) {
    assert.ok(disclosure.includes(selector), `compiled Disclosure CSS must contain ${selector}`)
  }
  assert.match(
    disclosure,
    /@container\s*\(min-width:\s*500px\)/,
    'Disclosure type scale must restate at the sm container query',
  )
  assert.match(
    disclosure,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)/,
    'Disclosure must respect reduced motion',
  )
  assert.match(
    disclosure,
    /@media \(prefers-reduced-motion: reduce\) \{\s*:global \.rs-disclosure \.rs-disclosure__indicator,\s*:global \.rs-disclosure \.rs-disclosure__panel \{\s*transition: none;/,
    'reduced motion must drop the indicator and panel transitions',
  )
  assert.ok(!/@keyframes/.test(disclosure), 'Disclosure must not depend on keyframes animations')

  const accordion = await compileStyleBlock(styleBlockOf('Accordion'))
  for (const selector of ['.rs-accordion', '.rs-accordion--single']) {
    assert.ok(accordion.includes(selector), `compiled Accordion CSS must contain ${selector}`)
  }
})

test('Popover is exported from the barrel, as a subpath, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(pkg.exports['./components/Popover'], './src/components/Popover.svelte')
  assert.equal(basePkg.exports['./components/Popover'], './src/components/Popover.astro')
  assert.match(barrel, /export \{ default as Popover \} from '\.\/components\/Popover\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Popover\.svelte'/)
  assert.match(loadComponentSource('Popover'), /export type PopoverProps = \{/)
})

test('Popover renders an auto popover div with no role around its children', async () => {
  const Popover = await loadComponent('Popover')
  const markup = renderMarkup(Popover, {
    children: snippet('<h2 class="rs-popover__title">Build 482 passed</h2>'),
  })
  const tag = openingTag(markup, 'div')

  assert.match(tag, /popover="auto"/)
  assert.doesNotMatch(tag, /role=/, 'a popover is not a dialog')
  assert.deepEqual(classList(markup), ['rs-popover'])
  assert.match(
    visible(markup),
    /^<div [^>]*><h2 class="rs-popover__title">Build 482 passed<\/h2><\/div>$/,
    'the content sits directly in the root, with no wrapper',
  )
})

test('Popover lets a consumer override popover, and spreads attributes and a class', async () => {
  const Popover = await loadComponent('Popover')
  const markup = renderMarkup(Popover, {
    popover: 'manual',
    id: 'build-482',
    role: 'group',
    class: 'consumer-class',
  })
  const tag = openingTag(markup, 'div')

  assert.match(tag, /popover="manual"/)
  assert.doesNotMatch(tag, /popover="auto"/)
  assert.match(tag, /id="build-482"/)
  assert.match(tag, /role="group"/)
  assert.deepEqual(classList(markup), ['rs-popover', 'consumer-class'])
})

test('Popover ships no script of its own: no state, effects or event handlers', () => {
  const source = loadComponentSource('Popover')

  assert.doesNotMatch(source, /\$state|\$effect|\$bindable|onMount|addEventListener|\bon[a-z]+=/)
})

test('Popover styles match the Astro rule block', async () => {
  const astro = readFileSync(
    join(repoRoot, 'packages', 'base', 'src', 'components', 'Popover.astro'),
    'utf8',
  )
  /** Strips the indentation and the Svelte-only wrapper, leaving the rules in order. */
  const rules = (block) =>
    block
      .replace(/@use [^;]+;/, '')
      .replace(/:global \{([\s\S]*)\}/, '$1')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

  const astroBlock = astro.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1]
  assert.deepEqual(rules(styleBlockOf('Popover')), rules(astroBlock))

  const css = await compileStyleBlock(styleBlockOf('Popover'))
  assert.match(css, /\.rs-popover:popover-open\s*\{\s*display:\s*flex/, 'flex only while open')
  assert.match(css, /@supports \(position-area: block-end\)/, 'anchoring is progressive')
  assert.match(css, /position-anchor:\s*auto/)
})

test('Dialog is exported from the barrel, as a subpath, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(pkg.exports['./components/Dialog'], './src/components/Dialog.svelte')
  assert.equal(basePkg.exports['./components/Dialog'], './src/components/Dialog.astro')
  assert.match(barrel, /export \{ default as Dialog \} from '\.\/components\/Dialog\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Dialog\.svelte'/)
  assert.match(loadComponentSource('Dialog'), /export type DialogProps = \{/)
})

test('Dialog renders a closed dialog with no role around its children', async () => {
  const Dialog = await loadComponent('Dialog')
  const markup = renderMarkup(Dialog, {
    children: snippet('<h2 class="rs-dialog__title">Delete Apollo?</h2>'),
  })
  const tag = openingTag(markup, 'dialog')

  assert.doesNotMatch(tag, /role=/, 'alertdialog is opt-in')
  assert.doesNotMatch(tag, /\sopen\b/, 'closed until a button opens it')
  assert.deepEqual(classList(markup, 'dialog'), ['rs-dialog'])
  assert.match(
    visible(markup),
    /^<dialog [^>]*><h2 class="rs-dialog__title">Delete Apollo\?<\/h2><\/dialog>$/,
    'the content sits directly in the root, with no wrapper',
  )
})

test('Dialog spreads the role, native attributes and a consumer class onto the dialog', async () => {
  const Dialog = await loadComponent('Dialog')
  const markup = renderMarkup(Dialog, {
    role: 'alertdialog',
    id: 'delete-project',
    closedby: 'any',
    'aria-labelledby': 'delete-project-title',
    class: 'consumer-class',
  })
  const tag = openingTag(markup, 'dialog')

  assert.match(tag, /role="alertdialog"/)
  assert.match(tag, /id="delete-project"/)
  assert.match(tag, /closedby="any"/)
  assert.match(tag, /aria-labelledby="delete-project-title"/)
  assert.deepEqual(classList(markup, 'dialog'), ['rs-dialog', 'consumer-class'])
})

test('Dialog ships no script of its own: no state, effects or event handlers', () => {
  const source = loadComponentSource('Dialog')

  assert.doesNotMatch(source, /\$state|\$effect|\$bindable|onMount|addEventListener|\bon[a-z]+=/)
})

test('Dialog styles match the Astro rule block', async () => {
  const astro = readFileSync(
    join(repoRoot, 'packages', 'base', 'src', 'components', 'Dialog.astro'),
    'utf8',
  )
  /** Strips the indentation and the Svelte-only wrapper, leaving the rules in order. */
  const rules = (block) =>
    block
      .replace(/@use [^;]+;/, '')
      .replace(/:global \{([\s\S]*)\}/, '$1')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

  const astroBlock = astro.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1]
  assert.deepEqual(rules(styleBlockOf('Dialog')), rules(astroBlock))

  const css = await compileStyleBlock(styleBlockOf('Dialog'))
  assert.match(css, /\.rs-dialog:modal\s*\{\s*display:\s*flex/, 'flex only while modal')
  assert.match(css, /\.rs-dialog::backdrop/)
  assert.match(css, /prefers-reduced-motion: reduce/)
})

/**
 * jsdom has no Popover API, so this stands in for the three things Menu relies on: showPopover,
 * hidePopover and a `popovertarget` button, each followed by an async `toggle` event. Light dismiss
 * is the browser's, so the tests play it by hand: move focus, then hide.
 */
const installPopoverStandIn = (window) => {
  if (window.HTMLElement.prototype.showPopover) return
  const openPopovers = new WeakSet()
  const setOpen = (element, open) => {
    if (openPopovers.has(element) === open) return
    openPopovers[open ? 'add' : 'delete'](element)
    // jsdom hides `[popover]` and will not focus into it, as a browser does while closed.
    element.style.display = open ? 'flex' : ''
    const event = new window.Event('toggle')
    event.newState = open ? 'open' : 'closed'
    setTimeout(() => element.dispatchEvent(event))
  }
  window.HTMLElement.prototype.showPopover = function showPopover() {
    setOpen(this, true)
  }
  window.HTMLElement.prototype.hidePopover = function hidePopover() {
    setOpen(this, false)
  }
  window.document.addEventListener('click', (event) => {
    const button = event.target.closest('button[popovertarget]')
    if (!button || event.defaultPrevented) return
    const popover = window.document.getElementById(button.getAttribute('popovertarget'))
    setOpen(popover, !openPopovers.has(popover))
  })
}

/** Mounts Menus in the DOM and returns what a person can do with them. */
const mountMenu = async (t, markup, script = '') => {
  const { window } = ensureClientDom()
  installPopoverStandIn(window)
  for (const name of ['Button', 'Popover', 'Menu']) {
    await writeClientComponent(name, loadComponentSource(name), { stable: true })
  }
  const Fixture = await loadFixtureComponent(
    `MenuFixture-${randomUUID()}`,
    `<script lang="ts">
  import Menu from './Menu.svelte'
  ${script}
</script>
${markup}`,
  )

  const target = window.document.createElement('div')
  window.document.body.appendChild(target)
  const instance = mount(Fixture, { target })
  await tick()
  // Unmounted and removed, so no later test inherits its focus.
  t.after(async () => {
    await unmount(instance)
    target.remove()
  })

  /** Lets the queued toggle event and the state it sets reach the DOM. */
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve))
    await tick()
  }
  const press = async (key, init = {}) => {
    const event = new window.KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    })
    window.document.activeElement.dispatchEvent(event)
    await settle()
    return event
  }
  const button = () => target.querySelector('button[popovertarget]')
  /** A click the way a mouse makes it: the button takes focus, then activates. */
  const open = async () => {
    button().focus()
    button().click()
    await settle()
  }
  const focused = () => window.document.activeElement.textContent.trim()

  return { window, target, instance, settle, press, button, open, focused }
}

const menuItems = `
  <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#treehouses">My treehouses</a>
  <button class="rs-menu__item" role="menuitem" tabindex="-1" type="button" disabled>Archive</button>
  <a class="rs-menu__item" role="menuitem" tabindex="-1" href="#home">Back to Metal Monkey home</a>
  <button class="rs-menu__item" role="menuitem" tabindex="-1" type="button"
    onclick={() => chosen.push('log out')}>Log out</button>`

const menuScript = `export const chosen: string[] = []`

const accountMenu = (t) =>
  mountMenu(
    t,
    `<Menu>{#snippet trigger()}Your account{/snippet}${menuItems}</Menu><p>Text</p><input />`,
    menuScript,
  )

test('Menu server-renders a button wired to a closed, named menu, with no DOM to touch', async (t) => {
  const Fixture = await loadInline(`<script lang="ts">
  import Menu from './Menu.svelte'
</script>
<Menu class="site-menu" data-region="nav" button={{ 'aria-label': 'Site menu', variant: 'ghost' }} />
<Menu />`)
  const { window, document } = globalThis
  let markup
  try {
    delete globalThis.window
    delete globalThis.document
    markup = renderMarkup(Fixture)
  } finally {
    Object.assign(globalThis, { window, document })
  }

  const [button, other] = markup.match(/<button\b[^>]*>/g)
  const [panel, otherPanel] = markup.match(/<div\b[^>]*>/g)
  const attribute = (tag, name) => tag.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

  assert.equal(attribute(button, 'aria-haspopup'), 'menu')
  assert.equal(attribute(button, 'aria-expanded'), 'false')
  assert.equal(attribute(button, 'type'), 'button')
  assert.equal(attribute(button, 'aria-label'), 'Site menu')
  assert.match(button, /rs-button--ghost/)
  assert.equal(attribute(button, 'popovertarget'), attribute(panel, 'id'))
  assert.equal(attribute(panel, 'role'), 'menu')
  assert.equal(attribute(panel, 'popover'), 'auto')
  assert.equal(attribute(panel, 'aria-labelledby'), attribute(button, 'id'))
  assert.equal(attribute(panel, 'data-region'), 'nav')
  assert.equal(attribute(panel, 'class'), 'rs-popover rs-menu site-menu')
  assert.notEqual(attribute(panel, 'id'), attribute(otherPanel, 'id'), 'menus never share an id')
  assert.notEqual(attribute(button, 'id'), attribute(other, 'id'))
})

test('Menu opens on its first item, keeps aria-expanded current and closes from the button', async (t) => {
  const { button, open, settle, focused } = await accountMenu(t)

  await open()
  assert.equal(button().getAttribute('aria-expanded'), 'true')
  assert.equal(focused(), 'My treehouses')

  button().focus()
  button().click()
  await settle()
  assert.equal(button().getAttribute('aria-expanded'), 'false')
})

test('Menu arrow keys move and wrap, skipping disabled items, and Home and End jump', async (t) => {
  const { open, press, focused } = await accountMenu(t)
  await open()

  const order = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End']) {
    const event = await press(key)
    assert.ok(event.defaultPrevented, `${key} must not scroll the page`)
    order.push(focused())
  }

  assert.deepEqual(order, [
    'Back to Metal Monkey home',
    'Log out',
    'My treehouses',
    'Log out',
    'My treehouses',
    'Log out',
  ])
})

test('Menu button: ArrowDown opens on the first item and ArrowUp on the last', async (t) => {
  const { button, press, focused } = await accountMenu(t)

  for (const [key, expected] of [
    ['ArrowUp', 'Log out'],
    ['ArrowDown', 'My treehouses'],
  ]) {
    button().focus()
    await press(key)
    assert.equal(button().getAttribute('aria-expanded'), 'true')
    assert.equal(focused(), expected)
    await press('Escape')
  }
})

test('Menu Escape and Tab close it from the button, and only Escape is consumed', async (t) => {
  const { window, button, open, press } = await accountMenu(t)

  for (const [key, consumed] of [
    ['Escape', true],
    ['Tab', false],
  ]) {
    await open()
    const event = await press(key)
    assert.equal(event.defaultPrevented, consumed, `${key} default action`)
    assert.equal(button().getAttribute('aria-expanded'), 'false')
    assert.equal(window.document.activeElement, button(), `${key} leaves from the button`)
  }
})

test('Menu choosing an item runs its handler, closes the menu and returns focus', async (t) => {
  const { window, target, instance, button, open, settle } = await accountMenu(t)

  for (const item of target.querySelectorAll('[role="menuitem"]:not(:disabled)')) {
    await open()
    item.focus()
    const click = new window.MouseEvent('click', { bubbles: true, cancelable: true })
    item.dispatchEvent(click)
    await settle()
    assert.equal(button().getAttribute('aria-expanded'), 'false', `${item.textContent} closes`)
    assert.equal(click.defaultPrevented, false, 'a link still navigates')
    assert.equal(window.document.activeElement, button())
  }
  assert.deepEqual(instance.chosen, ['log out'])
})

test('Menu Space follows a link item, which the browser would only scroll', async (t) => {
  const { window, open, press, button } = await accountMenu(t)
  await open()
  let followed = 0
  window.document.activeElement.addEventListener('click', () => (followed += 1))

  const event = await press(' ')

  assert.ok(event.defaultPrevented)
  assert.equal(followed, 1)
  assert.equal(button().getAttribute('aria-expanded'), 'false')
})

test('Menu dismissed from outside returns focus to the button unless something else took it', async (t) => {
  const { window, target, button, open, settle } = await accountMenu(t)
  const panel = target.querySelector('[role="menu"]')
  const input = target.querySelector('input')

  await open()
  window.document.activeElement.blur()
  panel.hidePopover()
  await settle()
  assert.equal(window.document.activeElement, button(), 'a click on plain text')

  await open()
  input.focus()
  panel.hidePopover()
  await settle()
  assert.equal(window.document.activeElement, input, 'a click on a field keeps its focus')

  await open()
  target.tabIndex = -1
  target.focus()
  panel.hidePopover()
  await settle()
  assert.equal(window.document.activeElement, button(), 'a skip-link target around the menu')
})

test('Menu runs the consumer handlers, and a prevented key is left to the consumer', async (t) => {
  const { instance, button, press, focused, settle } = await mountMenu(
    t,
    `<Menu
  button={{ onclick: () => seen.push('button click'), onkeydown: () => seen.push('button key') }}
  onclick={() => seen.push('menu click')}
  onkeydown={(event) => { seen.push('menu key'); if (event.key === 'Escape') event.preventDefault() }}
  ontoggle={(event) => seen.push(event.newState)}
>
  <button class="rs-menu__item" role="menuitem" type="button">Log out</button>
</Menu>`,
    `export const seen: string[] = []`,
  )

  button().focus()
  await press('ArrowDown')
  await press('Escape')
  assert.equal(button().getAttribute('aria-expanded'), 'true', 'the consumer kept it open')
  document.activeElement.click()
  await settle()

  assert.equal(focused(), '')
  assert.deepEqual(instance.seen, [
    'button key',
    'button click',
    'open',
    'menu key',
    'menu click',
    'closed',
  ])
})

test('Menu with no items or one item opens, takes every key and closes without throwing', async (t) => {
  for (const [items, expected] of [
    ['', ''],
    ['<button class="rs-menu__item" role="menuitem" type="button">Log out</button>', 'Log out'],
  ]) {
    const { window, target, button, open, press, focused } = await mountMenu(
      t,
      `<Menu>${items}</Menu>`,
    )
    const errors = []
    window.addEventListener('error', (event) => errors.push(event.message))
    const home = () => (items ? focused() : window.document.activeElement.getAttribute('role'))

    await open()
    assert.equal(home(), expected || 'menu')
    for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
      await press(key)
      assert.equal(home(), expected || 'menu', key)
    }
    await press('Escape')
    assert.equal(window.document.activeElement, button())
    assert.equal(target.querySelector('button').getAttribute('aria-expanded'), 'false')
    assert.deepEqual(errors, [])
  }
})

test('Menu survives a consumer removing it from an item handler', async (t) => {
  const { window, target, open, settle } = await mountMenu(
    t,
    `{#if shown}
  <Menu>
    <button class="rs-menu__item" role="menuitem" type="button"
      onclick={() => flushSync(() => (shown = false))}>Log out</button>
  </Menu>
{/if}`,
    `import { flushSync } from 'svelte'
  let shown = $state(true)`,
  )
  const errors = []
  window.addEventListener('error', (event) => errors.push(event.message))

  await open()
  window.document.activeElement.click()
  await settle()

  assert.equal(target.querySelector('[role="menu"]'), null)
  assert.deepEqual(errors, [])
})

test('Menu is exported from the barrel and as a subpath, and styles its items', async (t) => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')
  assert.equal(pkg.exports['./components/Menu'], './src/components/Menu.svelte')
  assert.match(barrel, /export \{ default as Menu \} from '\.\/components\/Menu\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Menu\.svelte'/)
  assert.match(loadComponentSource('Menu'), /export type MenuProps = \{/)

  const css = await compileStyleBlock(styleBlockOf('Menu'))
  assert.match(css, /\.rs-menu\s*\{/)
  assert.match(css, /\.rs-menu__item:focus-visible\s*\{\s*outline:/)
  assert.doesNotMatch(css, /position|z-index/, 'positioning and the top layer are Popover’s')
})

test('the README Astro-original column matches what is actually on disk', () => {
  const readme = readFileSync(join(packageRoot, 'README.md'), 'utf8')
  const astroDir = join(repoRoot, 'packages', 'base', 'src', 'components')

  const rows = [...readme.matchAll(/^\|\s*`([A-Za-z]+)`\s*\|[^|]*\|\s*([^|]+?)\s*\|$/gm)].map(
    ([, component, provenance]) => ({ component, provenance }),
  )

  assert.ok(rows.length > 0, 'the README component table must list components')

  for (const { component, provenance } of rows) {
    // The claim must track the filesystem, so an unmerged Astro PR cannot be cited as the
    // original and a later port cannot leave a stale `— (Svelte-first)` behind.
    const hasAstroOriginal = existsSync(join(astroDir, `${component}.astro`))
    if (hasAstroOriginal) {
      assert.equal(
        provenance,
        `\`${component}.astro\``,
        `README must name \`${component}.astro\` as the original because it exists on disk`,
      )
    } else {
      assert.equal(
        provenance,
        '— (Svelte-first)',
        `README must mark ${component} as Svelte-first because packages/base/src/components/${component}.astro does not exist`,
      )
    }
  }
})

test('the Checks workflow runs the Svelte package tests after the type check', () => {
  const workflow = readFileSync(join(repoRoot, '.github', 'workflows', 'checks.yml'), 'utf8')

  const steps = [...workflow.matchAll(/^\s*- name: (.+)$[\s\S]*?^\s*run: (.+)$/gm)].map(
    ([, name, run]) => ({ name: name.trim(), run: run.trim() }),
  )

  const typeCheck = steps.findIndex((step) => step.name === 'Svelte type check')
  const packageTests = steps.findIndex((step) => step.name === 'Svelte package tests')

  assert.ok(typeCheck !== -1, 'checks.yml must keep the Svelte type check step')
  assert.ok(packageTests !== -1, 'checks.yml must run the Svelte package tests')
  assert.ok(
    typeCheck < packageTests,
    'the Svelte package tests run after the type check, so a type error fails first',
  )
  assert.equal(
    steps[packageTests].run,
    'pnpm --filter @labcat2020/rocketship-svelte test',
    'the step must run the package test script, not a different command',
  )
})

test('Figure is exported from the barrel, as a subpath, with its prop union types', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(
    pkg.exports['./components/Figure'],
    './src/components/Figure.svelte',
    'packages/svelte must export ./components/Figure',
  )
  assert.match(
    barrel,
    /export \{ default as Figure \} from '\.\/components\/Figure\.svelte'/,
    'the barrel must export the Figure value',
  )
  assert.match(
    barrel,
    /export type \* from '\.\/components\/Figure\.svelte'/,
    'the barrel must re-export the Figure prop union types',
  )

  const source = loadComponentSource('Figure')
  for (const union of ['FigureTag', 'FigureVariant', 'FigureCaptionAlign']) {
    assert.match(source, new RegExp(`export type ${union}\\b`), `Figure must export ${union}`)
  }
})

test('Figure renders a figure root with the media wrapper and no caption by default', async () => {
  const Figure = await loadComponent('Figure')

  const markup = renderMarkup(Figure, { children: snippet('<img alt="" src="x.png" />') })

  assert.ok(openingTag(markup, 'figure').length > 0, 'Figure must default to a <figure> root')
  assert.deepEqual(classList(markup, 'figure'), ['rs-figure'])
  assert.ok(markup.includes('rs-figure__media'), 'Figure always renders the media wrapper')
  assert.match(markup, /<img[^>]*src="x\.png"/, 'children render inside the media wrapper')
  assert.ok(
    markup.indexOf('rs-figure__media') < markup.indexOf('<img'),
    'children must render inside the media wrapper, not beside it',
  )
  assert.ok(
    !markup.includes('figcaption'),
    'no caption prop or snippet must render no <figcaption>',
  )
  assert.ok(
    !markup.includes('rs-figure__caption'),
    'no caption prop or snippet must render no caption element at all',
  )
})

test('Figure renders the caption prop as a figcaption inside the figure root', async () => {
  const Figure = await loadComponent('Figure')

  const markup = visible(
    renderMarkup(Figure, {
      caption: 'Deployment pipeline stages',
      children: snippet('<img alt="" src="x.png" />'),
    }),
  )

  assert.match(
    markup,
    /<figcaption class="rs-figure__caption">Deployment pipeline stages<\/figcaption>/,
    'the caption prop must render inside a figcaption',
  )
  assert.ok(
    markup.indexOf('</figure>') > markup.indexOf('</figcaption>'),
    'the figcaption must sit inside the figure so assistive tech associates it',
  )
  assert.equal((markup.match(/<figcaption/g) ?? []).length, 1, 'exactly one figcaption renders')
})

test('Figure renders the caption snippet and combines it with the caption prop', async () => {
  const Figure = await loadComponent('Figure')

  const slotOnly = visible(
    renderMarkup(Figure, {
      captionSlot: snippet('Fig. 1 — <em>Edge</em> reads.'),
      children: snippet('<img alt="" src="x.png" />'),
    }),
  )
  assert.ok(
    slotOnly.includes('rs-figure__caption'),
    'a caption snippet alone must render the caption element',
  )
  assert.match(slotOnly, /Fig\. 1 — <em>Edge<\/em> reads\./)

  const both = visible(
    renderMarkup(Figure, {
      caption: 'Fig. 1',
      captionSlot: snippet(' — Edge reads.'),
      children: snippet('<img alt="" src="x.png" />'),
    }),
  )
  assert.equal((both.match(/<figcaption/g) ?? []).length, 1, 'prop and snippet share one caption')
  assert.match(
    both,
    /<figcaption class="rs-figure__caption">Fig\. 1\s*— Edge reads\.<\/figcaption>/,
    'the caption prop renders before the snippet, in source order',
  )
  assert.ok(
    both.indexOf('Fig. 1') < both.indexOf('— Edge reads.'),
    'the prop text must precede the snippet text',
  )
})

test('Figure treats a blank caption as absent, but a snippet still renders the caption element', async () => {
  const Figure = await loadComponent('Figure')

  for (const caption of ['', '   ', '\n\t']) {
    const markup = visible(
      renderMarkup(Figure, {
        caption,
        children: snippet('<img alt="" src="x.png" />'),
      }),
    )
    assert.ok(
      !markup.includes('rs-figure__caption'),
      `caption ${JSON.stringify(caption)} must not render a caption element`,
    )
  }

  const withSlot = visible(
    renderMarkup(Figure, {
      caption: '   ',
      captionSlot: snippet('From the snippet.'),
      children: snippet('<img alt="" src="x.png" />'),
    }),
  )
  assert.match(
    withSlot,
    /<figcaption class="rs-figure__caption">From the snippet\.<\/figcaption>/,
    'a blank prop is dropped while the snippet still renders',
  )
})

test('Figure as="div" swaps figcaption for a role="note" caption, keeping the block classes', async () => {
  const Figure = await loadComponent('Figure')

  const markup = visible(
    renderMarkup(Figure, {
      as: 'div',
      caption: 'Rendered as a plain container',
      children: snippet('<img alt="" src="x.png" />'),
    }),
  )

  assert.ok(openingTag(markup, 'div').length > 0, 'as="div" must render a <div> root')
  assert.ok(!openingTag(markup, 'figure'), 'as="div" must not also render a <figure>')
  assert.deepEqual(classList(markup, 'div'), ['rs-figure'])
  assert.ok(
    !markup.includes('<figcaption'),
    'a <figcaption> outside a <figure> is invalid, so the div root must not render one',
  )
  assert.match(
    markup,
    /<div class="rs-figure__caption" role="note">Rendered as a plain container<\/div>/,
    'the div root pairs the caption with role="note"',
  )
})

test('Figure renders exactly the bordered and caption-align modifiers that were set', async () => {
  const Figure = await loadComponent('Figure')
  const variants = ['rs-figure--bordered']
  const alignments = ['rs-figure__caption--center']

  const cases = [
    { label: 'defaults', props: { caption: 'C' }, expected: [] },
    { label: 'default variant', props: { variant: 'default', caption: 'C' }, expected: [] },
    {
      label: 'bordered',
      props: { variant: 'bordered', caption: 'C' },
      expected: ['rs-figure--bordered'],
    },
  ]

  for (const { label, props, expected } of cases) {
    const classes = classList(renderMarkup(Figure, props), 'figure')
    for (const modifier of variants) {
      assert.equal(
        classes.includes(modifier),
        expected.includes(modifier),
        `Figure ${label} must ${expected.includes(modifier) ? '' : 'not '}render ${modifier}`,
      )
    }
  }

  const alignCases = [
    { label: 'default alignment', props: { caption: 'C' }, expected: [] },
    { label: 'start', props: { captionAlign: 'start', caption: 'C' }, expected: [] },
    {
      label: 'center',
      props: { captionAlign: 'center', caption: 'C' },
      expected: ['rs-figure__caption--center'],
    },
  ]

  for (const { label, props, expected } of alignCases) {
    const classes = classList(renderMarkup(Figure, props), 'figcaption')
    assert.ok(classes.includes('rs-figure__caption'), `Figure ${label} must keep the caption class`)
    for (const modifier of alignments) {
      assert.equal(
        classes.includes(modifier),
        expected.includes(modifier),
        `Figure ${label} must ${expected.includes(modifier) ? '' : 'not '}render ${modifier}`,
      )
    }
  }
})

test('Figure spreads native attributes and composes a consumer class on the root only', async () => {
  const Figure = await loadComponent('Figure')

  const markup = renderMarkup(Figure, {
    id: 'pipeline',
    'data-region': 'docs',
    class: 'consumer-class',
    variant: 'bordered',
    caption: 'Pipeline',
    children: snippet('<img alt="" src="x.png" />'),
  })

  const root = openingTag(markup, 'figure')
  assert.match(root, /id="pipeline"/)
  assert.match(root, /data-region="docs"/)
  assert.deepEqual(classList(markup, 'figure'), [
    'rs-figure',
    'rs-figure--bordered',
    'consumer-class',
  ])
  assert.ok(
    !root.includes('rs-figure__media'),
    'the media wrapper must not take the attributes the root owns',
  )
  assert.ok(
    !openingTag(markup, 'figcaption').includes('consumer-class'),
    'the consumer class belongs to the root, not the caption',
  )
})

test('Figure styles compile through the shared barrel and keep every selector', async () => {
  const css = await compileStyleBlock(styleBlockOf('Figure'))

  for (const selector of [
    '.rs-figure',
    '.rs-figure--bordered',
    '.rs-figure__media',
    '.rs-figure__caption',
    '.rs-figure__caption--center',
  ]) {
    assert.ok(css.includes(selector), `compiled Figure CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /@container\s*\(min-width:\s*500px\)/,
    'the caption type scale must restate at the sm container query',
  )
  assert.ok(
    !/@media/.test(css),
    'Figure sizes with container queries, so it must not reach for viewport media queries',
  )
  assert.match(
    css,
    /var\(--rs-figure-caption-color, var\(--rs-color-muted,/,
    'the caption colour keeps the opt-in hook over the token over the literal',
  )
  assert.ok(
    /\.rs-figure--bordered\s+\.rs-figure__media\s*\{[^}]*border:\s*var\(--rs-figure-media-border-width/ms.test(
      css,
    ),
    'only the bordered modifier frames the media',
  )

  const baseMedia = css.match(/^\s*:global\s+\.rs-figure__media\s*\{([^}]*)\}/m)?.[1] ?? ''
  assert.ok(
    baseMedia.length > 0,
    'the compiled CSS must contain a standalone .rs-figure__media rule',
  )
  assert.ok(
    !/(^|[\s;])border:/.test(baseMedia),
    'the default variant must not draw a media border at all',
  )
})

test('Input and Textarea are exported from the barrel, as subpaths, with their prop union types', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  for (const name of ['Input', 'Textarea']) {
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `packages/svelte must export ./components/${name}`,
    )
    assert.match(
      barrel,
      new RegExp(`export \\{ default as ${name} \\} from '\\./components/${name}\\.svelte'`),
      `the barrel must export the ${name} value`,
    )
    assert.match(
      barrel,
      new RegExp(`export type \\* from '\\./components/${name}\\.svelte'`),
      `the barrel must re-export the ${name} prop union types`,
    )
  }

  const input = loadComponentSource('Input')
  assert.match(
    input,
    /export type InputType = 'text' \| 'email' \| 'password' \| 'number' \| 'search' \| 'url' \| 'tel'/,
  )
  assert.match(input, /export type InputSize = 'sm' \| 'md' \| 'lg'/)

  const textarea = loadComponentSource('Textarea')
  assert.match(textarea, /export type TextareaSize = 'sm' \| 'md' \| 'lg'/)
})

test('Input renders .rs-input with the default text type and one size modifier', async () => {
  const Input = await loadComponent('Input')

  const bare = classList(renderMarkup(Input), 'input')
  assert.deepEqual(bare, ['rs-input', 'rs-input--md'], 'the default size is md')
  assert.match(openingTag(renderMarkup(Input), 'input'), /type="text"/, 'the default type is text')

  for (const size of ['sm', 'md', 'lg']) {
    const classes = classList(renderMarkup(Input, { size }), 'input')
    assert.deepEqual(classes, ['rs-input', `rs-input--${size}`])
  }
})

test('Input renders every supported native input type', async () => {
  const Input = await loadComponent('Input')

  for (const type of ['text', 'email', 'password', 'number', 'search', 'url', 'tel']) {
    const tag = openingTag(renderMarkup(Input, { type }), 'input')
    assert.match(
      tag,
      new RegExp(`type="${type}"`),
      `Input type="${type}" must render on the element`,
    )
  }
})

test('Input invalid raises aria-invalid and the invalid class, but an explicit attribute wins', async () => {
  const Input = await loadComponent('Input')

  const invalid = openingTag(renderMarkup(Input, { invalid: true }), 'input')
  assert.match(invalid, /aria-invalid="true"/)
  assert.ok(
    classList(renderMarkup(Input, { invalid: true }), 'input').includes('rs-input--invalid'),
    'the invalid state must add the modifier',
  )

  const valid = openingTag(renderMarkup(Input), 'input')
  assert.doesNotMatch(valid, /aria-invalid/, 'a valid control must not announce aria-invalid')
  assert.ok(
    !classList(renderMarkup(Input), 'input').includes('rs-input--invalid'),
    'a valid control must not carry the invalid modifier',
  )

  const overridden = renderMarkup(Input, { invalid: true, 'aria-invalid': 'false' })
  assert.match(
    openingTag(overridden, 'input'),
    /aria-invalid="false"/,
    'an explicit aria-invalid must win over the invalid prop',
  )
  assert.ok(
    !classList(overridden, 'input').includes('rs-input--invalid'),
    'the modifier must follow the effective aria-invalid, not the prop alone',
  )
})

test('Textarea renders .rs-textarea with one size modifier', async () => {
  const Textarea = await loadComponent('Textarea')

  const bare = classList(renderMarkup(Textarea), 'textarea')
  assert.deepEqual(bare, ['rs-textarea', 'rs-textarea--md'], 'the default size is md')

  for (const size of ['sm', 'md', 'lg']) {
    const classes = classList(renderMarkup(Textarea, { size }), 'textarea')
    assert.deepEqual(classes, ['rs-textarea', `rs-textarea--${size}`])
  }
})

test('Textarea invalid raises aria-invalid and the invalid class, but an explicit attribute wins', async () => {
  const Textarea = await loadComponent('Textarea')

  assert.match(
    openingTag(renderMarkup(Textarea, { invalid: true }), 'textarea'),
    /aria-invalid="true"/,
  )
  assert.ok(
    classList(renderMarkup(Textarea, { invalid: true }), 'textarea').includes(
      'rs-textarea--invalid',
    ),
    'the invalid state must add the modifier',
  )
  assert.doesNotMatch(
    openingTag(renderMarkup(Textarea), 'textarea'),
    /aria-invalid/,
    'a valid textarea must not announce aria-invalid',
  )

  const overridden = renderMarkup(Textarea, { invalid: true, 'aria-invalid': 'false' })
  assert.match(openingTag(overridden, 'textarea'), /aria-invalid="false"/)
  assert.ok(!classList(overridden, 'textarea').includes('rs-textarea--invalid'))
})

test('the controls spread native attributes and compose a consumer class with the block', async () => {
  const Input = await loadComponent('Input')
  const Textarea = await loadComponent('Textarea')

  const input = openingTag(
    renderMarkup(Input, {
      name: 'email',
      placeholder: 'you@example.com',
      autocomplete: 'email',
      class: 'consumer-class',
    }),
    'input',
  )
  assert.match(input, /name="email"/)
  assert.match(input, /placeholder="you@example.com"/)
  assert.match(input, /autocomplete="email"/)
  assert.deepEqual(classList(renderMarkup(Input, { class: 'consumer-class' }), 'input'), [
    'rs-input',
    'rs-input--md',
    'consumer-class',
  ])

  const textarea = openingTag(
    renderMarkup(Textarea, { rows: 4, placeholder: 'Notes', class: 'consumer-class' }),
    'textarea',
  )
  assert.match(textarea, /rows="4"/)
  assert.match(textarea, /placeholder="Notes"/)
  assert.deepEqual(classList(renderMarkup(Textarea, { class: 'consumer-class' }), 'textarea'), [
    'rs-textarea',
    'rs-textarea--md',
    'consumer-class',
  ])
})

test('bind:value round-trips for Input in both directions', async () => {
  const { window, target, instance, flushSync, input } = await mountControlFixture(
    `<Input bind:value={text} />
  <p data-echo>{text}</p>`,
    `let text = $state('initial')
  export const read = () => text
  export const write = (next: string) => { text = next }`,
  )

  const element = input()
  assert.equal(element.value, 'initial', 'the initial state must reach the element')
  assert.equal(target.querySelector('[data-echo]').textContent, 'initial')

  typeInto(window, element, 'typed by the user')
  flushSync()
  assert.equal(instance.read(), 'typed by the user', 'typing must update the bound state')
  assert.equal(target.querySelector('[data-echo]').textContent, 'typed by the user')

  instance.write('set from the parent')
  flushSync()
  assert.equal(element.value, 'set from the parent', 'a parent update must reach the element')
  assert.equal(target.querySelector('[data-echo]').textContent, 'set from the parent')
})

test('bind:value round-trips for Textarea in both directions', async () => {
  const { window, target, instance, flushSync, textarea } = await mountControlFixture(
    `<Textarea bind:value={notes} />
  <p data-echo>{notes}</p>`,
    `let notes = $state('draft')
  export const read = () => notes
  export const write = (next: string) => { notes = next }`,
  )

  const element = textarea()
  assert.equal(element.value, 'draft', 'the initial state must reach the element')
  assert.equal(target.querySelector('[data-echo]').textContent, 'draft')

  typeInto(window, element, 'multi\nline\nnotes')
  flushSync()
  assert.equal(instance.read(), 'multi\nline\nnotes', 'typing must update the bound state')
  assert.equal(target.querySelector('[data-echo]').textContent, 'multi\nline\nnotes')

  instance.write('rewritten by the parent')
  flushSync()
  assert.equal(element.value, 'rewritten by the parent', 'a parent update must reach the element')
})

test('the invalid state Field derives from its error reaches the Input control', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Work email" error="Enter a valid email address.">
    {#snippet children(control)}
      <Input {...control} type="email" />
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('input')
  const errorId = target.querySelector('.rs-field__error').id
  assert.equal(
    element.getAttribute('aria-invalid'),
    'true',
    'the error must mark the control invalid',
  )
  assert.equal(
    element.getAttribute('aria-describedby'),
    errorId,
    'the control must point at the error text',
  )
  assert.ok(
    element.classList.contains('rs-input--invalid'),
    'the Field error must reach the control styling',
  )
})

test('the invalid state Field derives from its error reaches the Textarea control', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Release notes" error="Add at least ten characters.">
    {#snippet children(control)}
      <Textarea {...control} rows="3" />
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('textarea')
  assert.equal(element.getAttribute('aria-invalid'), 'true')
  assert.ok(element.classList.contains('rs-textarea--invalid'))
})

test('a Field without an error leaves its control valid', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Work email" hint="We send deployment alerts here.">
    {#snippet children(control)}
      <Input {...control} type="email" />
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('input')
  assert.equal(element.getAttribute('aria-invalid'), null, 'no error must mean no aria-invalid')
  assert.ok(!element.classList.contains('rs-input--invalid'))
  assert.equal(
    element.getAttribute('aria-describedby'),
    target.querySelector('.rs-field__hint').id,
    'the control must still point at the hint',
  )
})

test('Field wires the control id to the label and the described-by ids to the control', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Workspace" hint="Shown in the dashboard header." error="This name is taken.">
    {#snippet children(control)}
      <Input {...control} />
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('input')
  const label = target.querySelector('label')
  assert.equal(label.getAttribute('for'), element.id, 'the label must point at the control id')
  assert.equal(
    element.getAttribute('aria-describedby'),
    `${target.querySelector('.rs-field__hint').id} ${target.querySelector('.rs-field__error').id}`,
    'both the hint and the error must be described',
  )
})

test('a disabled Field disables the control and blocks interaction, while an enabled one stays focusable', async () => {
  const { window, target } = await mountControlFixture(
    `<Field label="Region" disabled>
    {#snippet children(control)}
      <Input {...control} />
    {/snippet}
  </Field>
  <Field label="Workspace">
    {#snippet children(control)}
      <Input {...control} />
    {/snippet}
  </Field>`,
  )

  const [disabled, enabled] = target.querySelectorAll('input')
  assert.equal(disabled.disabled, true, 'the disabled Field must disable its control')

  disabled.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'BODY',
    'a disabled control must not take focus, so it cannot receive typed input',
  )

  enabled.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'INPUT',
    'precondition: an enabled control takes focus, so the disabled assertion is meaningful',
  )
})

test('a standalone disabled control blocks focus while the enabled one stays focusable', async () => {
  const { window, target } = await mountControlFixture(
    `<Input disabled />
  <Textarea disabled rows="2" />
  <Input />`,
  )

  const [disabledInput, disabledTextarea, enabledInput] = target.querySelectorAll('input, textarea')
  assert.equal(disabledInput.disabled, true)
  assert.equal(disabledTextarea.disabled, true)

  // Other tests in this file share one jsdom document and may leave a control focused.
  if (window.document.activeElement instanceof window.HTMLElement) {
    window.document.activeElement.blur()
  }

  disabledInput.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'BODY',
    'a disabled Input must not take focus, so it cannot receive typed input',
  )

  disabledTextarea.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'BODY',
    'a disabled Textarea must not take focus, so it cannot receive typed input',
  )

  enabledInput.focus()
  assert.equal(window.document.activeElement.tagName, 'INPUT')
})

test('a disabled Field disables a Textarea control too', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Frozen transcript" disabled>
    {#snippet children(control)}
      <Textarea {...control} rows="2" />
    {/snippet}
  </Field>`,
  )

  assert.equal(target.querySelector('textarea').disabled, true)
})

test('Input and Textarea styles compile through the shared barrel with container queries', async () => {
  const input = await compileStyleBlock(styleBlockOf('Input'))
  for (const selector of [
    '.rs-input',
    '.rs-input--sm',
    '.rs-input--md',
    '.rs-input--lg',
    '.rs-input--invalid',
  ]) {
    assert.ok(input.includes(selector), `compiled Input CSS must contain ${selector}`)
  }
  assert.match(
    input,
    /@container\s*\(min-width:\s*500px\)/,
    'Input must restate its type scale at the sm container query',
  )
  assert.ok(
    !/@media\s*\(min-width/.test(input),
    'Input sizes with container queries, so it must not use viewport min-width media queries',
  )
  assert.match(
    input,
    /var\(--rs-input-bg, var\(--rs-color-surface,/,
    'the invalid modifier keeps the opt-in hook over the token over the literal',
  )

  const textarea = await compileStyleBlock(styleBlockOf('Textarea'))
  for (const selector of [
    '.rs-textarea',
    '.rs-textarea--sm',
    '.rs-textarea--md',
    '.rs-textarea--lg',
    '.rs-textarea--invalid',
  ]) {
    assert.ok(textarea.includes(selector), `compiled Textarea CSS must contain ${selector}`)
  }
  assert.match(
    textarea,
    /resize:\s*var\(--rs-textarea-resize,\s*vertical\)/,
    'the resize default is a token hook, so a consumer can override it',
  )
  assert.match(textarea, /@container\s*\(min-width:\s*500px\)/)
  assert.ok(!/@media\s*\(min-width/.test(textarea), 'Textarea must not use viewport media queries')
})

test('Select is exported from the barrel and as a subpath like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(pkg.exports['./components/Select'], './src/components/Select.svelte')
  assert.equal(
    basePkg.exports?.['./components/Select'],
    './src/components/Select.astro',
    'Select is a port, so the import path matches the Astro entry',
  )
  assert.match(barrel, /export \{ default as Select \} from '\.\/components\/Select\.svelte'/)
  assert.match(barrel, /export type \* from '\.\/components\/Select\.svelte'/)
})

test('Select renders one native select carrying .rs-select, with no wrapper or icon element', async () => {
  const Select = await loadComponent('Select')

  const markup = visible(renderMarkup(Select))
  assert.deepEqual(classList(markup, 'select'), ['rs-select'])
  assert.ok(markup.startsWith('<select'), 'the control is the root, so it owns class and aria-*')
  assert.doesNotMatch(markup, /<span/, 'the block is the control itself, not a wrapper')
  assert.doesNotMatch(markup, /<svg/, 'the chevron is painted, never an element')
})

test('Select composes a consumer class onto the control and spreads native attributes', async () => {
  const Select = await loadComponent('Select')

  const markup = renderMarkup(Select, {
    name: 'region',
    required: true,
    class: 'consumer-class',
  })
  const tag = openingTag(markup, 'select')

  assert.match(tag, /name="region"/)
  assert.match(tag, /required/, 'native attributes land on the control')
  assert.deepEqual(classList(markup, 'select'), ['rs-select', 'consumer-class'])
})

test('Select derives rs-select--list from multiple or a row count above one', async () => {
  const Select = await loadComponent('Select')

  for (const props of [{ multiple: true }, { size: 4 }, { multiple: true, size: 4 }]) {
    assert.ok(
      classList(renderMarkup(Select, props), 'select').includes('rs-select--list'),
      `${JSON.stringify(props)} renders a list box, which must drop the dropdown chevron`,
    )
  }

  for (const props of [{}, { size: 1 }]) {
    assert.ok(
      !classList(renderMarkup(Select, props), 'select').includes('rs-select--list'),
      `${JSON.stringify(props)} is a dropdown, so the chevron stays`,
    )
  }

  assert.match(
    openingTag(renderMarkup(Select, { size: 4 }), 'select'),
    /size="4"/,
    'the native size attribute still renders the visible row count',
  )
})

test('Select derives rs-select--invalid from aria-invalid alone, with no invalid prop', async () => {
  const Select = await loadComponent('Select')

  for (const value of ['true', true]) {
    assert.ok(
      classList(renderMarkup(Select, { 'aria-invalid': value }), 'select').includes(
        'rs-select--invalid',
      ),
      `aria-invalid=${JSON.stringify(value)} must style the control as an error`,
    )
  }

  for (const props of [
    {},
    { 'aria-invalid': 'false' },
    { 'aria-invalid': 'spelling' },
    { invalid: true },
  ]) {
    assert.ok(
      !classList(renderMarkup(Select, props), 'select').includes('rs-select--invalid'),
      `${JSON.stringify(props)} must not paint an error, because the control does not announce one`,
    )
  }

  assert.doesNotMatch(
    loadComponentSource('Select'),
    /invalid\?:/,
    'the reviewed Astro original has no invalid prop; the attribute is the one source of truth',
  )
})

test('Select renders the options handed to it through the children snippet, optgroups included', async () => {
  const Select = await loadComponent('Select')

  const markup = visible(
    renderMarkup(Select, {
      children: snippet(
        '<optgroup label="Design"><option value="product">Product design</option></optgroup>' +
          '<option value="platform">Platform</option>',
      ),
    }),
  )

  assert.match(markup, /<optgroup label="Design">/)
  assert.match(markup, /<option value="product">Product design<\/option>/)
  assert.ok(
    markup.indexOf('Product design') < markup.indexOf('Platform'),
    'the snippet options render in the order the consumer writes them',
  )
  assert.doesNotMatch(
    markup,
    /<option[^>]*value=""[^>]*>[\s\S]*<\/option>/,
    'the component renders no option of its own, so there is no placeholder prop',
  )
})

test('bind:value round-trips for Select in both directions', async () => {
  const { window, target, instance, flushSync, select } = await mountControlFixture(
    `<Select bind:value={team}>
    <option value="product">Product design</option>
    <option value="platform">Platform</option>
  </Select>
  <p data-echo>{team}</p>`,
    `let team = $state('product')
  export const read = () => team
  export const write = (next: string) => { team = next }`,
  )

  const element = select()
  assert.equal(element.value, 'product', 'the initial state must reach the element')
  assert.equal(target.querySelector('[data-echo]').textContent, 'product')

  chooseOption(window, element, 'platform')
  flushSync()
  assert.equal(instance.read(), 'platform', 'a user pick must update the bound state')
  assert.equal(target.querySelector('[data-echo]').textContent, 'platform')

  instance.write('product')
  flushSync()
  assert.equal(element.value, 'product', 'a parent update must reach the element')
  assert.equal(target.querySelector('[data-echo]').textContent, 'product')
})

test('a multiple Select binds an array of chosen values', async () => {
  const { window, target, instance, flushSync, select } = await mountControlFixture(
    `<Select bind:value={topics} multiple size={4}>
    <option value="components">Components</option>
    <option value="tokens">Design tokens</option>
  </Select>
  <p data-echo>{topics.join(',')}</p>`,
    `let topics = $state(['components'])
  export const read = () => topics`,
  )

  const element = select()
  assert.equal(element.multiple, true)
  assert.equal(element.options[0].selected, true, 'the bound array owns the initial selection')
  assert.equal(element.options[1].selected, false)

  element.options[1].selected = true
  element.dispatchEvent(new window.Event('change', { bubbles: true }))
  flushSync()

  assert.deepEqual(instance.read(), ['components', 'tokens'], 'a user pick adds to the bound array')
  assert.equal(target.querySelector('[data-echo]').textContent, 'components,tokens')
})

test('the invalid state Field derives from its error reaches the Select control itself', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Billing plan" error="Choose a plan before you start the trial.">
    {#snippet children(control)}
      <Select {...control} name="plan">
        <option value="starter">Starter</option>
      </Select>
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('select')
  assert.equal(
    element.getAttribute('aria-invalid'),
    'true',
    'the error must mark the control invalid',
  )
  assert.equal(
    element.getAttribute('aria-describedby'),
    target.querySelector('.rs-field__error').id,
    'the control must point at the error text',
  )
  assert.ok(
    element.classList.contains('rs-select--invalid'),
    'the error state lands on the control, which is the block',
  )
  assert.equal(
    target.querySelector('label').getAttribute('for'),
    element.id,
    'the label must point at the select',
  )
})

test('a Field without an error leaves its Select control valid and pointed at the hint', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Team" hint="Controls which runbooks appear in your sidebar.">
    {#snippet children(control)}
      <Select {...control}>
        <option value="platform">Platform</option>
      </Select>
    {/snippet}
  </Field>`,
  )

  const element = target.querySelector('select')
  assert.equal(element.getAttribute('aria-invalid'), null, 'no error must mean no aria-invalid')
  assert.ok(!element.classList.contains('rs-select--invalid'))
  assert.equal(element.getAttribute('aria-describedby'), target.querySelector('.rs-field__hint').id)
})

test('a disabled Field disables its Select control while an enabled one stays focusable', async () => {
  const { window, target } = await mountControlFixture(
    `<Field label="Region" disabled>
    {#snippet children(control)}
      <Select {...control}><option value="eu">Europe</option></Select>
    {/snippet}
  </Field>
  <Field label="Workspace">
    {#snippet children(control)}
      <Select {...control}><option value="acme">Acme</option></Select>
    {/snippet}
  </Field>`,
  )

  const [disabled, enabled] = target.querySelectorAll('select')
  assert.equal(disabled.disabled, true, 'the disabled Field must disable its control')

  if (window.document.activeElement instanceof window.HTMLElement) {
    window.document.activeElement.blur()
  }
  disabled.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'BODY',
    'a disabled Select must not take focus, so it cannot be opened',
  )

  enabled.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'SELECT',
    'precondition: an enabled Select takes focus, so the disabled assertion is meaningful',
  )
})

test('Select styles compile through the shared barrel and match the Astro rule block', async () => {
  const css = await compileStyleBlock(styleBlockOf('Select'))

  for (const selector of ['.rs-select', '.rs-select--list', '.rs-select--invalid']) {
    assert.ok(css.includes(selector), `compiled Select CSS must contain ${selector}`)
  }

  assert.match(
    css,
    /appearance:\s*none/,
    'the native arrow is replaced by the painted chevron, so appearance must reset',
  )
  assert.match(
    css,
    /background-image:\s*var\(--rs-select-icon\)/,
    'the chevron is painted through --rs-select-icon, never an element',
  )
  assert.match(
    css,
    /--rs-select-icon-color:\s*var\(--rs-color-muted,/,
    'the chevron follows the theme through the muted colour token',
  )
  assert.match(
    css,
    /--rs-select-border-color:\s*var\(--rs-color-border-control,/,
    'the control edge comes from the control-border token, not a decorative line',
  )
  assert.match(
    css,
    /\.rs-select--invalid\s*\{[^}]*--rs-select-border-color:\s*var\(--rs-color-danger-accent,/m,
    'the error modifier reassigns the local the block already reads',
  )
  assert.match(
    css,
    /@media\s*\(forced-colors:\s*active\)\s*\{[^}]*appearance:\s*auto/,
    'forced colours drop background images, so high-contrast users get the native arrow',
  )
  assert.match(
    css,
    /--rs-select-icon:\s*none/,
    'the list modifier and the forced-colours fallback both remove the chevron',
  )
  assert.ok(
    !/@media\s*\(min-width/.test(css) && !/@container/.test(css),
    'Select has one size, so it takes no container or viewport size query',
  )
  assert.ok(
    !/:invalid/.test(css),
    'a required empty select matches :invalid on load, so errors come from aria-invalid only',
  )
  assert.ok(
    !/font-family/.test(css),
    'text controls inherit the page typeface through font: inherit',
  )
  assert.ok(
    !/:hover/.test(css),
    'form controls have no hover state, because a hover border reads as focus',
  )
  assert.ok(
    !/--rs-select-(sm|md|lg)\b|--rs-select-font-size|--rs-select-min-height/.test(css),
    'the reviewed original has no size steps, min-height or font-size hook',
  )

  // Every literal in the block must restate a value that already exists in variables.scss; a new
  // hex would mean a colour the design system does not define.
  const source = styleBlockOf('Select')
  assert.deepEqual(
    [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Select must paint only through rs-token(), with no hex values of its own',
  )
})

test('Fieldset is exported from the barrel, as a subpath, with the props type', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  assert.equal(
    pkg.exports['./components/Fieldset'],
    './src/components/Fieldset.svelte',
    'packages/svelte must export ./components/Fieldset',
  )
  assert.equal(
    basePkg.exports['./components/Fieldset'],
    './src/components/Fieldset.astro',
    'the Astro package is the source of truth, so it must export the same subpath',
  )
  assert.match(
    barrel,
    /export \{ default as Fieldset \} from '\.\/components\/Fieldset\.svelte'/,
    'the barrel must export the Fieldset value',
  )
  assert.match(
    barrel,
    /export type \* from '\.\/components\/Fieldset\.svelte'/,
    'the barrel must re-export the Fieldset props type',
  )
  assert.match(
    loadComponentSource('Fieldset'),
    /export type FieldsetProps = \{/,
    'Fieldset must export its prop type so a consumer can wrap it',
  )
})

test('Fieldset is a fixed fieldset root with no as prop, mirroring the Astro original', () => {
  const source = loadComponentSource('Fieldset')

  // Decision 1: `as` only where more than one root tag is valid. A fieldset group is only ever
  // a <fieldset>, so the Svelte port must not carry a tag union the Astro original lacks.
  assert.doesNotMatch(source, /FieldsetTag|as\?:/, 'a fieldset group has one valid root tag')
  assert.match(
    source,
    /^<fieldset \{\.\.\.attrs\} class=\{classes\}>/m,
    'the root is the semantic element itself, with consumer attrs spread onto it',
  )
  // Decision 24: a prop never re-declares a native attribute, so `disabled` flows through `...attrs`.
  assert.doesNotMatch(
    source,
    /^\s*disabled\??:/m,
    'disabled is a native fieldset attribute, so it is not re-declared as a prop',
  )
})

test('Fieldset renders the native block with no legend of its own by default', async () => {
  const Fieldset = await loadComponent('Fieldset')

  const markup = visible(renderMarkup(Fieldset))
  assert.match(markup, /^<fieldset class="rs-fieldset">/, 'the root is a real fieldset')
  assert.doesNotMatch(markup, /<legend/, 'a fieldset with no legend renders no legend element')
  assert.match(markup, /<\/fieldset>$/)
})

test('Fieldset renders the legend snippet as the fieldset first child', async () => {
  const Fieldset = await loadComponent('Fieldset')

  const markup = visible(
    renderMarkup(Fieldset, { legend: snippet('Billing <strong>address</strong>') }),
  )
  assert.match(
    markup,
    /^<fieldset class="rs-fieldset"><legend class="rs-fieldset__legend">Billing <strong>address<\/strong><\/legend>/,
    'the legend must be the first child of the fieldset, which is the only position the browser accepts',
  )
})

test('Fieldset takes the native disabled attribute through attrs and keeps consumer attrs on the root', async () => {
  const Fieldset = await loadComponent('Fieldset')

  const enabled = renderMarkup(Fieldset, { legend: snippet('Contact') })
  assert.doesNotMatch(openingTag(enabled, 'fieldset'), /disabled/)

  const disabled = renderMarkup(Fieldset, { legend: snippet('Contact'), disabled: true })
  assert.match(openingTag(disabled, 'fieldset'), /disabled/, 'disabled is the native attribute')

  const composed = renderMarkup(Fieldset, {
    legend: snippet('Contact'),
    name: 'billing',
    'aria-labelledby': 'billing-heading',
    class: 'consumer-class',
  })
  assert.deepEqual(classList(composed, 'fieldset'), ['rs-fieldset', 'consumer-class'])
  assert.match(openingTag(composed, 'fieldset'), /name="billing"/)
  assert.match(
    openingTag(composed, 'fieldset'),
    /aria-labelledby="billing-heading"/,
    'native and ARIA attributes land on the fieldset, so it can be named by an external heading',
  )
})

test('a disabled Fieldset disables every nested control from the control components', async () => {
  const { target } = await mountControlFixture(
    `<Fieldset legend={undefined} disabled>
    <Field label="Full name">
      {#snippet children(control)}
        <Input {...control} value="Ada Lovelace" />
      {/snippet}
    </Field>
    <Field label="Country">
      {#snippet children(control)}
        <Select {...control} value="gb"><option value="gb">United Kingdom</option></Select>
      {/snippet}
    </Field>
    <Field label="Purchase order">
      {#snippet children(control)}
        <Textarea {...control} rows="2" value="PO-4471"></Textarea>
      {/snippet}
    </Field>
    <button type="button">Remove contact</button>
  </Fieldset>`,
  )

  const [fieldset] = target.querySelectorAll('fieldset')
  assert.equal(fieldset.disabled, true, 'the fieldset itself must carry the disabled attribute')
  assert.match(fieldset.className, /\brs-fieldset\b/)

  const controls = [...target.querySelectorAll('input, select, textarea, button')]
  assert.equal(controls.length, 4, 'the fixture must render one of each control')

  for (const control of controls) {
    assert.equal(
      control.matches(':disabled'),
      true,
      `${control.tagName.toLowerCase()} must be disabled by the fieldset, with no per-control prop`,
    )
    assert.equal(
      control.hasAttribute('disabled'),
      false,
      'the fieldset disables descendants itself, so no component may hard-code the attribute',
    )
  }
})

test('an enabled Fieldset leaves its controls operable, and toggling disabled locks and unlocks them', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Fieldset disabled={locked}>
    <Field label="Full name">
      {#snippet children(control)}
        <Input {...control} value="Ada Lovelace" />
      {/snippet}
    </Field>
  </Fieldset>`,
    `let locked = $state(false)
  export const lock = () => { locked = true }
  export const unlock = () => { locked = false }`,
  )

  const [fieldset] = target.querySelectorAll('fieldset')
  const input = target.querySelector('input')

  assert.equal(input.matches(':disabled'), false, 'precondition: an enabled group is editable')
  input.focus()
  assert.equal(window.document.activeElement, input, 'an enabled control takes focus')
  // Focus has to be released while the control is still focusable: a disabled control cannot be
  // blurred, so it would stay the active element and the check below would prove nothing.
  input.blur()
  assert.equal(window.document.activeElement.tagName, 'BODY')

  instance.lock()
  flushSync()
  assert.equal(fieldset.disabled, true, 'a prop change must reach the native attribute')
  assert.equal(input.matches(':disabled'), true, 'the nested control is disabled at runtime too')

  input.focus()
  assert.equal(
    window.document.activeElement.tagName,
    'BODY',
    'a control inside a disabled fieldset cannot take focus, so it cannot be edited',
  )

  instance.unlock()
  flushSync()
  assert.equal(fieldset.disabled, false, 'unlocking must clear the native attribute')
  assert.equal(input.matches(':disabled'), false)
  input.focus()
  assert.equal(window.document.activeElement, input, 'the control becomes focusable again')
})

test('a disabled Fieldset leaves interactions in its legend alone, and keeps them out of the form data', async () => {
  const { target, window } = await mountControlFixture(
    `<form>
    <Fieldset disabled>
      {#snippet legend()}
        Billing contact <button type="button" data-legend-action>Edit</button>
      {/snippet}
      <Input aria-label="Account label" name="label" value="Primary" />
    </Fieldset>
    <Input aria-label="Separate field" name="separate" value="kept" />
  </form>`,
  )

  const legendButton = target.querySelector('[data-legend-action]')
  assert.equal(
    legendButton.matches(':disabled'),
    false,
    'the HTML spec exempts controls inside the legend from the fieldset disabled state',
  )
  legendButton.focus()
  assert.equal(
    window.document.activeElement,
    legendButton,
    'so an action in the legend stays operable',
  )

  const form = target.querySelector('form')
  const submitted = [...new window.FormData(form).keys()]
  assert.deepEqual(
    submitted,
    ['separate'],
    'a disabled fieldset also drops its controls from the submitted form data',
  )
})

test('Fieldset styles compile through the shared barrel and match the Astro rule block', async () => {
  const css = await compileStyleBlock(styleBlockOf('Fieldset'))

  for (const selector of [
    '.rs-fieldset',
    '.rs-fieldset__legend',
    '.rs-fieldset__hint',
    '.rs-fieldset__error',
  ]) {
    assert.ok(css.includes(selector), `compiled Fieldset CSS must contain ${selector}`)
  }

  // Decision 25: Fieldset groups, it does not box. The native chrome is reset and nothing paints.
  assert.match(css, /border:\s*0/, 'the native border is reset rather than styled')
  assert.match(css, /min-inline-size:\s*0/, 'a fieldset must shrink inside a grid or flex parent')
  assert.ok(!/background|border-radius|box-shadow/.test(css), 'Fieldset adds no box of its own')
  assert.ok(!/@container|@media/.test(css), 'the Astro block has no query, so the port has none')

  // Decision 26: float opts the legend out of the border-notch layout so the gap reaches it.
  assert.match(css, /float:\s*inline-start/, 'the legend floats to become an ordinary flex item')
  // Decision 27: no disabled legend style; disabled controls dim through their own rules.
  assert.ok(
    !/:disabled/.test(css),
    'a disabled fieldset has no legend rule, so the caption stays readable',
  )

  assert.deepEqual(
    [...styleBlockOf('Fieldset').matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
    [],
    'Fieldset names tokens only, never a hex literal',
  )
})

test('Checkbox and Radio are exported from the barrel, as subpaths, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  for (const name of ['Checkbox', 'Radio']) {
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `packages/svelte must export ./components/${name}`,
    )
    assert.equal(
      basePkg.exports[`./components/${name}`],
      `./src/components/${name}.astro`,
      `${name} is a port, so the Svelte subpath mirrors the Astro entry`,
    )
    assert.match(
      barrel,
      new RegExp(`export \\{ default as ${name} \\} from '\\./components/${name}\\.svelte'`),
      `the barrel must export the ${name} value`,
    )
    assert.match(
      barrel,
      new RegExp(`export type \\* from '\\./components/${name}\\.svelte'`),
      `the barrel must re-export the ${name} props type`,
    )
  }
})

test('Checkbox is one native checkbox carrying .rs-checkbox, with no wrapper or mark element', async () => {
  const Checkbox = await loadComponent('Checkbox')

  const markup = visible(renderMarkup(Checkbox))
  assert.ok(markup.startsWith('<input'), 'the control is the root, so it owns class and aria-*')
  assert.match(openingTag(markup, 'input'), /type="checkbox"/, 'the native type is the behaviour')
  assert.deepEqual(classList(markup, 'input'), ['rs-checkbox'])
  assert.doesNotMatch(markup, /<span/, 'the block is the control itself, not a wrapper')
  assert.doesNotMatch(markup, /<svg/, 'the tick is a clipped ::before, never an element')
})

test('Radio is one native radio carrying .rs-radio, with no wrapper or mark element', async () => {
  const Radio = await loadComponent('Radio')

  const markup = visible(renderMarkup(Radio))
  assert.ok(markup.startsWith('<input'), 'the control is the root, so it owns class and aria-*')
  assert.match(openingTag(markup, 'input'), /type="radio"/, 'the native type is the behaviour')
  assert.deepEqual(classList(markup, 'input'), ['rs-radio'])
  assert.doesNotMatch(markup, /<span/, 'the block is the control itself, not a wrapper')
  assert.doesNotMatch(markup, /<svg/, 'the dot is a clipped ::before, never an element')
})

test('a consumer cannot override the control type, because type is omitted from the props', () => {
  for (const [name, type] of [
    ['Checkbox', 'checkbox'],
    ['Radio', 'radio'],
  ]) {
    const source = loadComponentSource(name)
    assert.match(
      source,
      /Omit<HTMLInputAttributes, 'type'/,
      `${name} must omit type so a consumer cannot turn the control into another input`,
    )

    // Every branch that renders the input spreads the attributes before the fixed native type, so
    // neither a consumer attribute nor a controlled checked can override what the control is.
    const tags = [...source.matchAll(/<input\b[^>]*>/g)].map(([tag]) => tag)
    assert.ok(tags.length > 0, `${name} must render an input`)
    for (const tag of tags) {
      const spread = tag.search(/\{\.\.\.\w+\}/)
      const typeIndex = tag.indexOf(`type="${type}"`)
      assert.ok(spread !== -1, `${name} must spread the consumer attributes: ${tag}`)
      assert.ok(typeIndex > spread, `${name} must fix the native type after the spread: ${tag}`)
    }
  }
})

test('Checkbox and Radio compose a consumer class and spread native attributes onto the control', async () => {
  for (const [name, type, block] of [
    ['Checkbox', 'checkbox', 'rs-checkbox'],
    ['Radio', 'radio', 'rs-radio'],
  ]) {
    const Component = await loadComponent(name)
    const markup = renderMarkup(Component, {
      id: `${type}-notify`,
      name: 'notify',
      value: 'builds',
      checked: true,
      required: true,
      class: 'consumer-class',
      'aria-describedby': 'notify-hint',
    })
    const tag = openingTag(markup, 'input')

    assert.deepEqual(classList(markup, 'input'), [block, 'consumer-class'])
    assert.match(tag, new RegExp(`id="${type}-notify"`), 'the id lands on the control itself')
    assert.match(tag, /name="notify"/)
    assert.match(tag, /value="builds"/)
    assert.match(tag, /checked/, 'checked is a native attribute, not a prop')
    assert.match(tag, /required/)
    assert.match(tag, /aria-describedby="notify-hint"/)
  }
})

test('Checkbox and Radio derive their error modifier from aria-invalid alone, with no invalid prop', async () => {
  for (const [name, block] of [
    ['Checkbox', 'rs-checkbox--invalid'],
    ['Radio', 'rs-radio--invalid'],
  ]) {
    const Component = await loadComponent(name)

    for (const value of ['true', true]) {
      assert.ok(
        classList(renderMarkup(Component, { 'aria-invalid': value }), 'input').includes(block),
        `${name} with aria-invalid=${JSON.stringify(value)} must style the control as an error`,
      )
    }

    for (const props of [
      {},
      { 'aria-invalid': 'false' },
      { 'aria-invalid': 'spelling' },
      { invalid: true },
    ]) {
      assert.ok(
        !classList(renderMarkup(Component, props), 'input').includes(block),
        `${name} with ${JSON.stringify(props)} must not paint an error, because the control does not announce one`,
      )
    }

    assert.doesNotMatch(
      loadComponentSource(name),
      /invalid\??:/,
      `${name} takes no invalid prop; the control's own aria-invalid is the one source of truth`,
    )
  }
})

test('Checkbox and Radio expose no indeterminate, size or transition, mirroring the Astro original', () => {
  for (const name of ['Checkbox', 'Radio']) {
    const source = loadComponentSource(name)
    const script = source.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? ''

    // Decision 33: indeterminate is a DOM property only script can set, and no HTML attribute
    // exists. A prop could only paint a dash while assistive tech announced "not checked".
    assert.doesNotMatch(
      script,
      /indeterminate\??:/,
      `${name} must not declare an indeterminate prop`,
    )
    assert.doesNotMatch(
      script,
      /size\??:/,
      `${name} has one reviewed size, so it takes no size prop`,
    )
    assert.doesNotMatch(
      source,
      /transition/,
      'a choice control changes state instantly, so it declares no transition',
    )
  }
})

test('the Checkbox and Radio style blocks compile to the Astro rule block', async () => {
  for (const [name, block, radius] of [
    ['Checkbox', 'rs-checkbox', 'radius-sm'],
    ['Radio', 'rs-radio', 'radius-pill'],
  ]) {
    const source = styleBlockOf(name)
    const css = await compileStyleBlock(source)

    for (const selector of [`.${block}`, `.${block}--invalid`]) {
      assert.ok(css.includes(selector), `compiled ${name} CSS must contain ${selector}`)
    }

    assert.match(css, /appearance:\s*none/, 'the native box is replaced, not restyled')
    assert.match(
      css,
      new RegExp(`block-size:\\s*var\\(--${block}-size,\\s*24px\\)`),
      'the control meets WCAG 2.2 target size through its own 24px hook',
    )
    assert.match(
      css,
      new RegExp(`inline-size:\\s*var\\(--${block}-size,\\s*24px\\)`),
      'the box is square through the same hook',
    )
    assert.match(
      css,
      new RegExp(`border:\\s*var\\(--${block}-border-width,\\s*var\\(--rs-border-width-sm,`),
      'the edge is one border-width-sm line',
    )
    assert.match(
      css,
      new RegExp(`--${block}-border-color:\\s*var\\(--rs-color-border-control,`),
      'the control edge comes from the control-border token, not a decorative line',
    )
    assert.match(
      css,
      new RegExp(`border-radius:\\s*var\\(--${block}-border-radius,\\s*var\\(--rs-${radius},`),
      `the corners read the ${radius} token through a hook`,
    )
    assert.match(css, /clip-path:/, 'the mark is shaped with clip-path, never an SVG data URI')
    assert.ok(!/data:image/.test(css), 'the mark is painted from a variable, not a data URI')
    assert.match(css, /content:\s*(""|'')/, "the mark is the input's own ::before")

    // Decision 34: states reassign the block's own locals instead of repainting declarations.
    assert.match(
      css,
      new RegExp(`\\.${block}:checked[^{]*\\{[^}]*--${block}-bg:\\s*var\\(--rs-color-accent,`, 'm'),
      'checked sets the fill to the accent colour through the block local',
    )
    assert.match(
      css,
      new RegExp(
        `\\.${block}:checked[^{]*\\{[^}]*--${block}-mark-color:\\s*var\\(--rs-color-accent-contrast,`,
        'm',
      ),
      'checked sets the mark to accent-contrast, so it passes contrast on the fill',
    )
    assert.match(
      css,
      new RegExp(
        `\\.${block}--invalid\\s*\\{[^}]*--${block}-border-color:\\s*var\\(--rs-color-danger-accent,`,
        'm',
      ),
      'the error modifier reassigns the local the block already reads',
    )
    assert.match(
      css,
      /@media\s*\(forced-colors:\s*active\)\s*\{[^}]*appearance:\s*auto/,
      'forced colours restore the native control, because author backgrounds can drop',
    )
    assert.match(
      css,
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*content:\s*none/,
      'forced colours also drop the painted ::before mark',
    )
  }
})

test('the choice controls keep the shared focus, disabled and no-motion rules', async () => {
  for (const name of ['Checkbox', 'Radio']) {
    const css = await compileStyleBlock(styleBlockOf(name))

    assert.match(css, /:focus-visible/, 'the control shows the shared focus ring')
    assert.match(
      css,
      /outline:\s*2px solid var\(--rs-color-focus-ring,/,
      'focus is 2px, per the rule',
    )
    assert.match(css, /outline-offset:\s*2px/)
    assert.match(css, /cursor:\s*pointer/, 'at rest a choice control reads as clickable')
    assert.match(css, /:disabled/, 'a disabled control keeps its native state painted')
    assert.match(css, /cursor:\s*not-allowed/, 'a disabled control tells the pointer it cannot act')
    assert.match(css, /opacity:\s*0\.55/, 'disabled matches Input, so the dimming is one value')

    assert.ok(!/:hover/.test(css), 'a choice control has no hover state')
    assert.ok(!/transition/.test(css), 'decision 38: a choice control changes state instantly')
    assert.ok(
      !/@media\s*\(min-width/.test(css) && !/@container/.test(css),
      `${name} has one size, so it takes no container or viewport size query`,
    )
    assert.ok(!/:invalid/.test(css), 'errors come from aria-invalid, never :invalid')
    assert.ok(!/font-family/.test(css), 'a choice control inherits the page typeface')

    assert.deepEqual(
      [...styleBlockOf(name).matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
      [],
      `${name} must paint only through rs-token(), with no hex values of its own`,
    )
  }
})

test('Checkbox paints the tick, and its indeterminate dash is a :indeterminate rule only', async () => {
  const css = await compileStyleBlock(styleBlockOf('Checkbox'))

  assert.match(css, /clip-path:\s*polygon\(/, 'the tick is a polygon clip')
  assert.match(
    css,
    /:indeterminate[^{]*\{[^}]*--rs-checkbox-bg:/,
    'indeterminate shares the checked fill, so the box reads as selected',
  )
  assert.match(
    css,
    /:indeterminate::before\s*\{[^}]*clip-path:\s*inset\(/,
    'indeterminate overrides the tick with an inset dash on the same pseudo-element',
  )
})

test('Radio paints a dot, and never styles an indeterminate state', async () => {
  const css = await compileStyleBlock(styleBlockOf('Radio'))

  assert.match(css, /clip-path:\s*circle\(50%\)/, 'the dot is a circular clip')
  assert.ok(!/:indeterminate/.test(css), 'a radio has no indeterminate state to paint')
  assert.match(css, /block-size:\s*10px/, 'the dot is 10px, so the ring stays visible around it')
})

test('a Field inline row puts the control and Label side by side and links them', async () => {
  const { target } = await mountControlFixture(
    `<Field inline>
    {#snippet children()}
      <Checkbox id="row-summary" name="summary" aria-describedby="row-summary-hint" />
      <Label for="row-summary">Email me a monthly summary</Label>
      <p class="rs-field__hint" id="row-summary-hint">We send one email a month.</p>
    {/snippet}
  </Field>`,
  )

  const field = target.querySelector('.rs-field')
  assert.ok(field.classList.contains('rs-field--inline'), 'inline adds the row modifier')

  const control = target.querySelector('input.rs-checkbox')
  const label = target.querySelector('label.rs-label')
  assert.equal(label.getAttribute('for'), control.id, 'the Label points at the control')
  assert.equal(control.getAttribute('aria-describedby'), 'row-summary-hint')
  assert.equal(
    control.parentElement,
    field,
    'the control is a direct child of the row, so the grid has two columns',
  )
  assert.ok(
    !target.querySelector('.rs-field__control'),
    'an inline Field renders no control wrapper, or the row would have a single cell',
  )
})

test('the invalid state Field derives from its error reaches the Checkbox and Radio controls', async () => {
  const { target } = await mountControlFixture(
    `<Field label="Terms" error="Accept the terms to continue.">
    {#snippet children(control)}
      <Checkbox {...control} name="terms" />
    {/snippet}
  </Field>
  <Field label="Delivery" error="Choose a delivery option.">
    {#snippet children(control)}
      <Radio {...control} name="delivery" value="standard" />
    {/snippet}
  </Field>`,
  )

  const [checkbox, radio] = target.querySelectorAll('input')
  for (const [element, block] of [
    [checkbox, 'rs-checkbox--invalid'],
    [radio, 'rs-radio--invalid'],
  ]) {
    assert.equal(element.getAttribute('aria-invalid'), 'true')
    assert.ok(
      element.classList.contains(block),
      `the error state lands on the control, which is the .${block.split('--')[0]} block`,
    )
  }
})

test('a disabled Fieldset disables the choice controls while an enabled one stays operable', async () => {
  const { target, window } = await mountControlFixture(
    `<Fieldset disabled>
    {#snippet legend()}Gift wrapping{/snippet}
    <Field inline>
      {#snippet children()}
        <Radio id="wrap-none" name="wrap" value="none" />
        <Label for="wrap-none">No wrapping</Label>
      {/snippet}
    </Field>
  </Fieldset>
  <Fieldset>
    {#snippet legend()}Delivery{/snippet}
    <Field inline>
      {#snippet children()}
        <Radio id="delivery-standard" name="delivery" value="standard" />
        <Label for="delivery-standard">Standard, 3 to 5 days</Label>
      {/snippet}
    </Field>
  </Fieldset>`,
  )

  const [locked, enabled] = target.querySelectorAll('input[type="radio"]')
  assert.equal(locked.matches(':disabled'), true, 'the fieldset disables its radios')
  assert.equal(locked.hasAttribute('disabled'), false, 'no component hard-codes the attribute')
  assert.equal(
    target.querySelector('label[for="wrap-none"]').textContent.trim(),
    'No wrapping',
    'the Label beside a disabled control stays readable',
  )

  // Release any focus a previous fixture left behind: a disabled control cannot be blurred, so a
  // stale active element would make the check below prove nothing.
  if (window.document.activeElement instanceof window.HTMLElement) {
    window.document.activeElement.blur()
  }
  locked.focus()
  assert.equal(window.document.activeElement.tagName, 'BODY')

  enabled.focus()
  assert.equal(window.document.activeElement, enabled, 'an enabled radio still takes focus')
})

test('indeterminate is set only from the consumer script, never rendered by the component', async () => {
  const Checkbox = await loadComponent('Checkbox')
  const markup = visible(renderMarkup(Checkbox, { id: 'notify-all', name: 'notify' }))

  assert.doesNotMatch(
    markup,
    /indeterminate/,
    'the rendered markup carries no indeterminate attribute, because HTML has none',
  )

  const { target, flushSync } = await mountControlFixture(
    `<Field inline>
    {#snippet children()}
      <Checkbox id="notify-all" name="notify" value="all" />
      <Label for="notify-all">All topics</Label>
    {/snippet}
  </Field>`,
  )

  const control = target.querySelector('input.rs-checkbox')
  assert.equal(control.indeterminate, false, 'precondition: a fresh checkbox is not indeterminate')

  control.indeterminate = true
  flushSync()
  assert.equal(control.indeterminate, true, 'script alone sets the state')
  assert.ok(control.matches(':indeterminate'), 'the native pseudo-class follows the property')
})

test('RadioGroup exports from the barrel and as a subpath, with its prop types', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')
  const source = loadComponentSource('RadioGroup')

  assert.equal(
    pkg.exports['./components/RadioGroup'],
    './src/components/RadioGroup.svelte',
    'packages/svelte must export ./components/RadioGroup',
  )
  assert.match(
    barrel,
    /export \{ default as RadioGroup \} from '\.\/components\/RadioGroup\.svelte'/,
    'the barrel must export the RadioGroup value',
  )
  assert.match(
    barrel,
    /export type \* from '\.\/components\/RadioGroup\.svelte'/,
    'the barrel must re-export the RadioGroup props type',
  )
  assert.match(source, /export type RadioGroupProps =/, 'the props union is exported')
  assert.doesNotMatch(
    source,
    /export type \{ RadioValue \}/,
    'RadioGroup must not re-export RadioValue, so the barrel has one unambiguous source for it',
  )
  assert.match(
    source,
    /import type \{ RadioValue \} from '\.\/Radio\.svelte'/,
    'RadioGroup still imports RadioValue for its own props',
  )
})

test('RadioGroup is a fieldset: it names the group with a legend and owns no div of its own', async () => {
  const RadioGroup = await loadComponent('RadioGroup')
  const markup = renderMarkup(RadioGroup, { id: 'delivery-group', class: 'consumer' })
  const tag = openingTag(markup, 'fieldset')

  assert.ok(markup.includes('<fieldset'), 'a group is a fieldset, so its legend names it')
  assert.deepEqual(classList(markup, 'fieldset'), ['rs-fieldset', 'consumer'])
  assert.match(tag, /id="delivery-group"/, 'consumer attributes land on the fieldset')
  assert.doesNotMatch(markup, /<div/, 'the group adds no wrapper of its own')
})

test('RadioGroup marks every radio invalid from its own aria-invalid, and a radio may opt out', async () => {
  const { target } = await mountControlFixture(
    `<RadioGroup aria-invalid="true" aria-describedby="contact-error">
    {#snippet legend()}Contact method{/snippet}
    <Radio value="email" aria-label="Email" />
    <Radio value="phone" aria-label="Phone" aria-invalid="false" />
  </RadioGroup>`,
  )

  const [email, phone] = target.querySelectorAll('input')
  assert.equal(email.getAttribute('aria-invalid'), 'true', 'the group error reaches the radio')
  assert.ok(email.classList.contains('rs-radio--invalid'), 'and paints it as an error')
  assert.equal(
    phone.getAttribute('aria-invalid'),
    'false',
    'a radio that says it is valid keeps its own attribute',
  )
  assert.ok(!phone.classList.contains('rs-radio--invalid'), 'so it paints no error')
  assert.equal(
    target.querySelector('fieldset').getAttribute('aria-describedby'),
    'contact-error',
    'the fieldset is what the group message describes',
  )
})

test('RadioGroup derives its error from aria-invalid alone, like every reviewed control', async () => {
  const source = loadComponentSource('RadioGroup')

  assert.doesNotMatch(
    source,
    /invalid\??:\s*boolean/,
    'RadioGroup takes no invalid prop; the fieldset attribute is the one source of truth',
  )

  const { target } = await mountControlFixture(
    `<RadioGroup invalid>
    {#snippet legend()}Not an error{/snippet}
    <Radio value="email" aria-label="Email" />
  </RadioGroup>
  <RadioGroup aria-invalid="false">
    {#snippet legend()}Explicitly valid{/snippet}
    <Radio value="email" aria-label="Email" />
  </RadioGroup>`,
  )

  const [ignoredProp, explicitFalse] = target.querySelectorAll('input')
  assert.equal(
    ignoredProp.getAttribute('aria-invalid'),
    null,
    'a bespoke invalid prop is not a prop, so it cannot announce or paint an error',
  )
  assert.ok(!ignoredProp.classList.contains('rs-radio--invalid'))
  assert.equal(
    explicitFalse.getAttribute('aria-invalid'),
    null,
    "aria-invalid='false' is not an error, so the radio is left without one",
  )
  assert.ok(!explicitFalse.classList.contains('rs-radio--invalid'))
})

test('RadioGroup generates one shared name so arrows move between the radios', async () => {
  const { target } = await mountControlFixture(
    `<RadioGroup>
    {#snippet legend()}Delivery{/snippet}
    <Radio value="standard" aria-label="Standard" />
    <Radio value="express" aria-label="Express" />
  </RadioGroup>
  <RadioGroup>
    {#snippet legend()}Wrapping{/snippet}
    <Radio value="none" aria-label="None" />
    <Radio value="paper" aria-label="Paper" />
  </RadioGroup>`,
  )

  const names = [...target.querySelectorAll('input')].map((input) => input.name)
  assert.ok(names.every(Boolean), 'every radio in a group is named')
  assert.equal(names[0], names[1], 'radios in the same group share one name')
  assert.equal(names[2], names[3], 'the second group shares its own name')
  assert.notEqual(names[0], names[2], 'two groups never share a name, or they would merge')
})

test('RadioGroup respects an explicit name, and a radio may override it', async () => {
  const { target } = await mountControlFixture(
    `<RadioGroup name="delivery">
    {#snippet legend()}Delivery{/snippet}
    <Radio value="standard" aria-label="Standard" />
    <Radio value="express" name="delivery-override" aria-label="Express" />
  </RadioGroup>`,
  )

  const [standard, express] = target.querySelectorAll('input')
  assert.equal(standard.name, 'delivery', 'the consumer name wins over the generated one')
  assert.equal(express.name, 'delivery-override', "a radio's own name wins over the group's")
})

test('bind:group selects one value and writes it back, so siblings uncheck', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Radio value="standard" bind:group={selected} aria-label="Standard" />
    <Radio value="express" bind:group={selected} aria-label="Express" />
    <Radio value="collect" bind:group={selected} aria-label="Collect" />`,
    `let selected = $state('standard')
    export const read = () => selected`,
  )

  const radios = [...target.querySelectorAll('input')]
  assert.deepEqual(
    radios.map((radio) => radio.checked),
    [true, false, false],
    'the bound value decides which radio is checked',
  )

  radios[1].click()
  flushSync()
  assert.equal(instance.read(), 'express', 'checking a radio writes its value to the binding')
  assert.deepEqual(
    radios.map((radio) => radio.checked),
    [false, true, false],
    'and the previous radio unchecks, because the set holds one value',
  )

  radios[2].click()
  flushSync()
  assert.equal(instance.read(), 'collect')
  assert.deepEqual(
    radios.map((radio) => radio.checked),
    [false, false, true],
  )
})

test('a bound group that starts unset still selects, and the binding drives it both ways', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Radio value="email" bind:group={choice} aria-label="Email" />
    <Radio value="phone" bind:group={choice} aria-label="Phone" />`,
    `let choice = $state(undefined)
    export const read = () => choice
    export const write = (next) => { choice = next }`,
  )

  const radios = [...target.querySelectorAll('input')]
  assert.deepEqual(
    radios.map((radio) => radio.checked),
    [false, false],
    'an empty group selects nothing, rather than treating undefined as a value',
  )

  radios[0].click()
  flushSync()
  assert.equal(instance.read(), 'email', 'the first choice is written to the binding')

  instance.write('phone')
  flushSync()
  assert.deepEqual(
    radios.map((radio) => radio.checked),
    [false, true],
    'changing the bound value moves the selection, without a DOM event',
  )
})

test('RadioGroup keeps one selection across its radios and reports it through bind:group', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<RadioGroup bind:group={delivery}>
    {#snippet legend()}Delivery{/snippet}
    <Radio value="standard" aria-label="Standard" />
    <Radio value="express" aria-label="Express" />
  </RadioGroup>`,
    `let delivery = $state('standard')
    export const read = () => delivery
    export const write = (next) => { delivery = next }`,
  )

  const [standard, express] = target.querySelectorAll('input')
  assert.deepEqual([standard.checked, express.checked], [true, false])

  express.click()
  flushSync()
  assert.equal(instance.read(), 'express', 'the group owns the value, so a radio writes to it')

  standard.click()
  flushSync()
  assert.equal(instance.read(), 'standard', 'checking the other radio replaces the selection')
  assert.deepEqual([standard.checked, express.checked], [true, false])
})

test('a disabled RadioGroup disables every radio it contains, so none of them can be chosen', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<RadioGroup bind:group={wrapping} disabled>
    {#snippet legend()}Gift wrapping{/snippet}
    <Radio value="none" aria-label="No wrapping" />
    <Radio value="paper" aria-label="Recycled paper" />
  </RadioGroup>`,
    `let wrapping = $state('none')
    export const read = () => wrapping`,
  )

  const fieldset = target.querySelector('fieldset')
  assert.ok(fieldset.hasAttribute('disabled'), 'the group carries the native attribute')
  const [none, paper] = target.querySelectorAll('input')
  assert.equal(none.checked, true, 'the bound value still paints the current choice')
  // jsdom does not reflect an inherited `disabled` onto `.disabled`, so `:disabled` is the check
  // that matches what a browser reports.
  assert.ok(
    none.matches(':disabled') && paper.matches(':disabled'),
    'the fieldset disables the radios inside it',
  )

  paper.click()
  flushSync()
  assert.equal(paper.checked, false, 'a disabled radio cannot be ticked')
  assert.equal(instance.read(), 'none', 'and nothing is written to the binding')
})

test('two RadioGroups on one page keep their selections apart', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<RadioGroup bind:group={delivery}>
    {#snippet legend()}Delivery{/snippet}
    <Radio value="standard" aria-label="Standard" />
    <Radio value="express" aria-label="Express" />
  </RadioGroup>
  <RadioGroup bind:group={wrapping}>
    {#snippet legend()}Wrapping{/snippet}
    <Radio value="none" aria-label="None" />
    <Radio value="paper" aria-label="Paper" />
  </RadioGroup>`,
    `let delivery = $state('standard')
    let wrapping = $state('none')
    export const read = () => [delivery, wrapping]`,
  )

  const [standard, express, none, paper] = target.querySelectorAll('input')
  assert.deepEqual(
    [standard.checked, express.checked, none.checked, paper.checked],
    [true, false, true, false],
  )

  express.click()
  flushSync()
  paper.click()
  flushSync()
  assert.deepEqual(instance.read(), ['express', 'paper'], 'each group writes only its own binding')
  assert.deepEqual(
    [standard.checked, express.checked, none.checked, paper.checked],
    [false, true, false, true],
  )
})

test('a disabled radio cannot be chosen, and the selection it does not have stays put', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Radio value="standard" bind:group={delivery} aria-label="Standard" />
    <Radio value="express" bind:group={delivery} aria-label="Express" disabled />`,
    `let delivery = $state('standard')
    export const read = () => delivery`,
  )

  const [standard, express] = target.querySelectorAll('input')
  assert.equal(express.disabled, true, 'the component passes disabled to the native control')

  express.click()
  flushSync()
  assert.equal(instance.read(), 'standard', 'a disabled radio writes nothing to the binding')
  assert.equal(express.checked, false, 'and it never paints itself as checked')
  assert.equal(standard.checked, true, 'the current selection is untouched')
})

test('Checkbox bind:checked round-trips, including a checkbox controlled after mount', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Checkbox bind:checked={agreed} aria-label="Agree" />`,
    `let agreed = $state(false)
    export const read = () => agreed
    export const write = (next) => { agreed = next }`,
  )

  const checkbox = target.querySelector('input.rs-checkbox')
  assert.equal(checkbox.checked, false, 'precondition: an unchecked box')

  checkbox.click()
  flushSync()
  assert.equal(instance.read(), true, 'clicking writes the DOM state back to the binding')

  instance.write(false)
  flushSync()
  assert.equal(checkbox.checked, false, 'the prop drives the DOM state too')

  instance.write(true)
  flushSync()
  assert.equal(checkbox.checked, true)
})

test('a lone Radio with no value keeps the native checked state and binds it', async () => {
  const { target } = await mountControlFixture(
    `<Radio name="standalone" checked aria-label="Standalone" />
    <Radio name="standalone" aria-label="Other" />`,
  )

  const [checked, unchecked] = target.querySelectorAll('input')
  assert.equal(checked.checked, true, 'a static checked radio is checked, as the Astro original is')
  assert.equal(unchecked.checked, false)
  assert.equal(checked.getAttribute('value'), null, 'no value attribute is invented for it')
})

test('bind:group collects the ticked checkbox values and unchecking removes one', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Checkbox value="builds" bind:group={topics} aria-label="Failed builds" />
    <Checkbox value="deployments" bind:group={topics} aria-label="Deployments" />
    <Checkbox value="security" bind:group={topics} aria-label="Security alerts" />`,
    `let topics = $state(['builds'])
    export const read = () => topics`,
  )

  const [builds, deployments, security] = target.querySelectorAll('input')
  assert.deepEqual(
    [builds.checked, deployments.checked, security.checked],
    [true, false, false],
    'the bound values decide which boxes are ticked',
  )

  deployments.click()
  flushSync()
  assert.deepEqual(
    instance.read(),
    ['builds', 'deployments'],
    'ticking adds the value to the array',
  )
  assert.equal(deployments.checked, true)

  builds.click()
  flushSync()
  assert.deepEqual(
    instance.read(),
    ['deployments'],
    'unticking removes only that value, leaving the rest in the array',
  )
  assert.equal(builds.checked, false)
  assert.equal(security.checked, false, 'a box that was never ticked is untouched')
})

test('a bound checkbox group ignores the disabled boxes it cannot change', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<Checkbox value="builds" bind:group={topics} aria-label="Failed builds" />
    <Checkbox value="security" bind:group={topics} aria-label="Security" checked disabled />`,
    `let topics = $state(['security'])
    export const read = () => topics`,
  )

  const [builds, security] = target.querySelectorAll('input')
  security.click()
  flushSync()
  assert.deepEqual(
    instance.read(),
    ['security'],
    'a disabled box cannot remove its own value, because the browser suppresses the event',
  )
  assert.equal(security.checked, true)

  builds.click()
  flushSync()
  assert.deepEqual(instance.read(), ['security', 'builds'], 'the enabled box still joins the set')
})
/**
 * Builds a genuine FileList for a file input. jsdom exposes the interface but has no constructor
 * and no `DataTransfer`, so the wrapper the platform would hand to `change` is built from jsdom's
 * own implementation, the same way the browser produces it from a picker.
 */
const jsdomFileList = (window, names) => {
  const jsdomRoot = dirname(require.resolve('jsdom/package.json'))
  const fileListInterface = require(join(jsdomRoot, 'lib', 'generated', 'idl', 'FileList.js'))
  const idlUtils = require(join(jsdomRoot, 'lib', 'generated', 'idl', 'utils.js'))

  const impl = fileListInterface.createImpl(window, [], {})
  for (const name of names) impl.push(new window.File([`contents of ${name}`], name))

  return impl[idlUtils.wrapperSymbol]
}

test('FileInput and RangeInput are exported from the barrel, as subpaths, like the Astro package', () => {
  const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
  const basePkg = JSON.parse(
    readFileSync(join(repoRoot, 'packages', 'base', 'package.json'), 'utf8'),
  )
  const barrel = readFileSync(join(packageRoot, 'src', 'index.ts'), 'utf8')

  for (const name of ['FileInput', 'RangeInput']) {
    assert.equal(
      pkg.exports[`./components/${name}`],
      `./src/components/${name}.svelte`,
      `packages/svelte must export ./components/${name}`,
    )
    assert.equal(
      basePkg.exports?.[`./components/${name}`],
      `./src/components/${name}.astro`,
      `${name} is a port, so the Svelte subpath mirrors the Astro entry`,
    )
    assert.match(
      barrel,
      new RegExp(`export \\{ default as ${name} \\} from '\\./components/${name}\\.svelte'`),
      `the barrel must export the ${name} value`,
    )
    assert.match(
      barrel,
      new RegExp(`export type \\* from '\\./components/${name}\\.svelte'`),
      `the barrel must re-export the ${name} props type`,
    )
  }
})

test('FileInput is one native file input carrying .rs-file-input, never a wrapper', async () => {
  const FileInput = await loadComponent('FileInput')

  const markup = visible(renderMarkup(FileInput, { id: 'notes', name: 'notes', multiple: true }))
  assert.ok(markup.startsWith('<input'), 'the control is the root, so it owns class and aria-*')
  assert.match(openingTag(markup, 'input'), /type="file"/, 'the native type is the behaviour')
  assert.match(openingTag(markup, 'input'), /multiple/, 'multiple is a native attribute')
  assert.deepEqual(classList(markup, 'input'), ['rs-file-input'])
  assert.doesNotMatch(markup, /<label|<span|<div/, 'no wrapper: the input is the whole block')
})

test('FileInput spreads accept, multiple and class, and derives --invalid from aria-invalid', async () => {
  const FileInput = await loadComponent('FileInput')

  const plain = visible(renderMarkup(FileInput, { accept: 'application/pdf', multiple: true }))
  assert.match(openingTag(plain, 'input'), /accept="application\/pdf"/, 'accept is a passthrough')
  assert.doesNotMatch(plain, /--invalid/, 'a valid input carries no modifier')

  const invalid = visible(renderMarkup(FileInput, { 'aria-invalid': 'true', class: 'consumer' }))
  assert.deepEqual(
    classList(invalid, 'input'),
    ['rs-file-input', 'rs-file-input--invalid', 'consumer'],
    'the error modifier is derived from the control attribute and joins the consumer class',
  )
})

test('RangeInput is one native range input carrying .rs-range-input with min, max and step', async () => {
  const RangeInput = await loadComponent('RangeInput')

  const markup = visible(
    renderMarkup(RangeInput, { id: 'workers', name: 'workers', min: 1, max: 8, step: 1 }),
  )
  assert.ok(markup.startsWith('<input'), 'the control is the root')
  assert.match(openingTag(markup, 'input'), /type="range"/)
  assert.match(openingTag(markup, 'input'), /min="1"/)
  assert.match(openingTag(markup, 'input'), /max="8"/)
  assert.match(openingTag(markup, 'input'), /step="1"/)
  assert.deepEqual(classList(markup, 'input'), ['rs-range-input'])

  const invalid = visible(renderMarkup(RangeInput, { 'aria-invalid': 'true', class: 'consumer' }))
  assert.deepEqual(
    classList(invalid, 'input'),
    ['rs-range-input', 'rs-range-input--invalid', 'consumer'],
    'the error modifier is derived from the control attribute, like every other control',
  )
})

test('neither component lets a consumer override the native type through attrs', () => {
  for (const [name, type] of [
    ['FileInput', 'file'],
    ['RangeInput', 'range'],
  ]) {
    const source = loadComponentSource(name)
    assert.match(
      source,
      /Omit<HTMLInputAttributes, 'type'/,
      `${name} must omit type so a consumer cannot turn the control into another input`,
    )
    assert.match(source, new RegExp(`type="${type}"`), `${name} fixes the native type itself`)
  }
})

test('the FileInput and RangeInput style blocks compile to the Astro rule block', async () => {
  for (const [name, block] of [
    ['FileInput', 'rs-file-input'],
    ['RangeInput', 'rs-range-input'],
  ]) {
    const css = await compileStyleBlock(styleBlockOf(name))

    for (const selector of [`.${block}`, `.${block}--invalid`]) {
      assert.ok(css.includes(selector), `compiled ${name} CSS must contain ${selector}`)
    }

    assert.match(css, /opacity:\s*0\.55/, 'a disabled control dims as a whole')
    assert.match(css, /cursor:\s*not-allowed/, 'and says so with the cursor')
    assert.ok(
      !/pointer-events/.test(css),
      'the native disabled attribute blocks the control, not CSS',
    )
    assert.ok(!/transition/.test(css), 'a form control changes state instantly')
    assert.deepEqual(
      [...styleBlockOf(name).matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(([hex]) => hex),
      [],
      `${name} names tokens only, never a hex literal`,
    )
  }

  const fileInput = await compileStyleBlock(styleBlockOf('FileInput'))
  assert.match(
    fileInput,
    /::file-selector-button/,
    'the browse button is the input part, so it is styled here rather than rendered',
  )
  assert.match(
    fileInput,
    /border:\s*1px solid ButtonBorder/,
    'forced colours give the borderless pill a system edge',
  )
  assert.match(
    fileInput,
    /border-radius:\s*var\(--rs-file-input-button-border-radius,\s*var\(--rs-radius-pill,/,
    'the browse button reads the pill radius through its own hook',
  )

  const rangeInput = await compileStyleBlock(styleBlockOf('RangeInput'))
  for (const part of [
    '::-webkit-slider-runnable-track',
    '::-webkit-slider-thumb',
    '::-moz-range-track',
    '::-moz-range-thumb',
  ]) {
    assert.ok(rangeInput.includes(part), `the slider parts are styled: ${part}`)
  }
  assert.match(
    rangeInput,
    /block-size:\s*calc\(var\(--rs-range-input-thumb-size,\s*24px\)/,
    'the box is thumb plus the inside gap, so the focus ring clears the thumb',
  )
  assert.ok(
    !/inline-size:\s*100%/.test(rangeInput),
    'the range never sets its own width; the placer decides',
  )
})

test('FileInput binds files, so the consumer lists the chosen names and clears them', async () => {
  const { window, target, instance, flushSync } = await mountControlFixture(
    `<FileInput accept="application/pdf" multiple bind:files={files} />`,
    `let files = $state<FileList | null>(null)
  export const names = () => (files ? [...files].map((file) => file.name) : [])
  export const clear = () => {
    files = null
  }`,
  )

  const input = target.querySelector('input[type="file"]')
  assert.deepEqual(instance.names(), [], 'nothing is chosen on mount')

  input.files = jsdomFileList(window, ['release-notes.pdf', 'checksums.pdf'])
  input.dispatchEvent(new window.Event('change', { bubbles: true }))
  flushSync()

  assert.deepEqual(
    instance.names(),
    ['release-notes.pdf', 'checksums.pdf'],
    'each chosen name reaches the bound state, so the consumer can render the list',
  )

  instance.clear()
  flushSync()

  assert.deepEqual(instance.names(), [], 'clearing the state empties the selection')
  assert.equal(input.files.length, 0, 'and the platform FileList is emptied with it')
  assert.equal(
    input.value,
    '',
    'the displayed filename text is cleared too, which a null files assignment would leave behind',
  )
})

test('FileInput keeps the platform text when a selection is replaced without being cleared', async () => {
  const { window, target, instance, flushSync } = await mountControlFixture(
    `<FileInput multiple bind:files={files} />`,
    `let files = $state<FileList | null>(null)
  export const names = () => (files ? [...files].map((file) => file.name) : [])`,
  )

  const input = target.querySelector('input[type="file"]')

  input.files = jsdomFileList(window, ['build.log'])
  input.dispatchEvent(new window.Event('change', { bubbles: true }))
  flushSync()
  assert.deepEqual(instance.names(), ['build.log'])

  input.files = jsdomFileList(window, ['build.log', 'trace.log'])
  input.dispatchEvent(new window.Event('change', { bubbles: true }))
  flushSync()
  assert.deepEqual(
    instance.names(),
    ['build.log', 'trace.log'],
    'a second pick replaces the selection instead of appending to it',
  )
  assert.notEqual(input.value, '', 'the platform still prints the first file name')
})

test('a FileInput error comes from aria-invalid and a disabled one keeps its text', async () => {
  const { window, target, flushSync } = await mountControlFixture(
    `<Field label="Signing certificate" error="Add a .pem certificate to sign the build.">
    {#snippet children(control)}
      <FileInput {...control} accept=".pem" />
    {/snippet}
  </Field>
  <FileInput id="artifact" name="artifact" aria-label="Build artifact" disabled />`,
  )

  const [certificate, artifact] = target.querySelectorAll('input[type="file"]')

  assert.equal(certificate.getAttribute('aria-invalid'), 'true')
  assert.equal(
    certificate.getAttribute('aria-describedby'),
    target.querySelector('.rs-field__error').id,
    'the error text is linked to the control',
  )
  assert.ok(
    certificate.classList.contains('rs-file-input--invalid'),
    'the error modifier follows the attribute Field set',
  )

  assert.equal(artifact.disabled, true, 'disabled is the native attribute')
  assert.equal(
    target.querySelector('label[for="artifact"]'),
    null,
    'precondition: this example is labelled by aria-label, not a Label element',
  )

  window.document.body.focus()
  artifact.focus()
  assert.notEqual(
    window.document.activeElement,
    artifact,
    'a disabled control takes no focus, so the picker cannot be opened from the keyboard',
  )
  assert.equal(flushSync(), undefined, 'the fixture flushed without an error')
})

test('RangeInput writes its value into the control and reads the platform-accepted value back', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<RangeInput min={1} max={8} name="workers" bind:value={workers} />`,
    `let workers = $state<number | undefined>(undefined)
  export const read = () => workers
  export const write = (next: number) => {
    workers = next
  }`,
  )

  const input = target.querySelector('input[type="range"]')
  assert.ok(!Number.isNaN(input.valueAsNumber), 'precondition: a fresh slider shows a number')

  instance.write(3)
  flushSync()
  assert.equal(input.value, '3', 'a state write reaches the control')
  assert.equal(instance.read(), 3)

  // The platform clamps out-of-range writes, so the thumb and the state must not disagree.
  instance.write(20)
  flushSync()
  assert.equal(input.value, '8', 'the platform clamps to max')
  assert.equal(instance.read(), 8, 'the bound state adopts the clamped number, not 20')

  instance.write(-4)
  flushSync()
  assert.equal(instance.read(), 1, 'and the minimum clamps the other way')
})

test('a user drag updates the bound value, and the value an output renders tracks it', async () => {
  const { window, target, instance, flushSync } = await mountControlFixture(
    `<RangeInput min={0} max={100} step={25} bind:value={rollout} />
  <output data-echo>{rollout}</output>`,
    `let rollout = $state(25)
  export const read = () => rollout`,
  )

  const input = target.querySelector('input[type="range"]')
  assert.equal(target.querySelector('[data-echo]').textContent, '25', 'the output starts at 25')

  input.value = '75'
  input.dispatchEvent(new window.Event('input', { bubbles: true }))
  flushSync()

  assert.equal(instance.read(), 75, 'dragging updates the bound state')
  assert.equal(
    target.querySelector('[data-echo]').textContent,
    '75',
    'so an output the consumer writes from it tracks the value',
  )
})

test('RangeInput adopts the platform default when no value is given, and snaps a step on write', async () => {
  const { target, instance, flushSync } = await mountControlFixture(
    `<RangeInput min={0} max={100} step={25} bind:value={rollout} />`,
    `let rollout = $state<number | undefined>(undefined)
  export const read = () => rollout`,
  )

  const input = target.querySelector('input[type="range"]')
  assert.equal(instance.read(), 50, 'an unset value adopts the number the slider shows')
  assert.equal(input.value, '50')

  input.value = '30'
  input.dispatchEvent(new window.Event('input', { bubbles: true }))
  flushSync()
  assert.equal(
    instance.read(),
    Number(input.value),
    'the state follows whatever the platform accepted for the step',
  )
})

test('a disabled RangeInput keeps its value and cannot be moved by the user', async () => {
  const { window, target, instance, flushSync } = await mountControlFixture(
    `<RangeInput min={7} max={90} name="retention" bind:value={retention} disabled
      aria-label="Log retention in days" />`,
    `let retention = $state(30)
  export const read = () => retention`,
  )

  const input = target.querySelector('input[type="range"]')
  assert.equal(input.disabled, true, 'disabled is the native attribute')
  assert.equal(input.value, '30', 'the value still renders, so the field is readable')

  window.document.body.focus()
  input.focus()
  assert.notEqual(window.document.activeElement, input, 'a disabled slider takes no focus')

  flushSync()
  assert.equal(instance.read(), 30, 'mounting does not disturb the value')
})
