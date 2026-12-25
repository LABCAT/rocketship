import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'
import { compile, preprocess } from 'svelte/compiler'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import axe from 'axe-core'

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const repoRoot = dirname(dirname(packageRoot))
const componentsDir = join(packageRoot, 'src', 'components')
const storiesDir = join(repoRoot, 'apps', 'svelte', 'src', 'stories', 'components')
const storyAssetsDir = join(repoRoot, 'apps', 'svelte', 'src', 'stories', 'assets')

const require = createRequire(import.meta.url)
const sveltePkgPath = require.resolve('svelte/package.json')
const sveltePkg = require(sveltePkgPath)
const clientEntry = pathToFileURL(join(dirname(sveltePkgPath), sveltePkg.exports['.'].browser)).href

// jsdom globals must exist before the Svelte client runtime is imported.
const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true })
const window = dom.window
globalThis.window = window
globalThis.document = window.document
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true })
for (const key of Object.getOwnPropertyNames(window)) {
  if (
    !/^(HTML|SVG|DOM|Element|Node|Text|Comment|DocumentFragment|Event|MouseEvent|KeyboardEvent|CSS)/.test(
      key,
    )
  )
    continue
  if (typeof globalThis[key] === 'undefined' && typeof window[key] === 'function')
    globalThis[key] = window[key]
}
globalThis.requestAnimationFrame = window.requestAnimationFrame
globalThis.cancelAnimationFrame = window.cancelAnimationFrame
globalThis.getComputedStyle = window.getComputedStyle
// `bind:value` on a `<select>` observes its options with a MutationObserver, which is not part of
// the HTML/SVG/Event group copied above.
globalThis.MutationObserver = window.MutationObserver

const { mount, flushSync } = await import(clientEntry)

const cache = join(packageRoot, 'node_modules', '.cache', 'rocketship-svelte-a11y-tests')

/**
 * Compiles a `.svelte` source to the client cache. Package subpath imports of the
 * components are rewritten to relative paths first, so the shared rewrite below turns
 * them into the compiled siblings in the same directory.
 */
const compileToCache = async (name, source) => {
  // Docs pages import their example's source with Vite's `?raw`, which Node cannot load, so
  // the text is inlined as the string Vite would hand over.
  const inlined = source
    .replace(
      /import (\w+) from '\.\/([A-Za-z0-9_]+\.svelte)\?raw'/g,
      (_, binding, file) =>
        `const ${binding} = ${JSON.stringify(readFileSync(join(storiesDir, file), 'utf8')).replace(/<\//g, '<\\/')}`,
    )
    .replace(
      /import (\w+) from '\.\.\/assets\/([A-Za-z0-9_.-]+)\?raw'/g,
      (_, binding, file) =>
        `const ${binding} = ${JSON.stringify(readFileSync(join(storyAssetsDir, file), 'utf8')).replace(/<\//g, '<\\/')}`,
    )
  const normalised = inlined.replace(
    /@labcat2020\/rocketship-svelte\/components\/([A-Za-z0-9_]+)/g,
    './$1.svelte',
  )
  const { code } = await preprocess(normalised, vitePreprocess(), { filename: `${name}.svelte` })
  const { js } = compile(code, { generate: 'client', filename: `${name}.svelte` })
  const rewritten = js.code
    .replace(
      /(['"])\.\/([A-Za-z0-9_.]+)\.svelte\1/g,
      (_, q, base) => `${q}./${base}.compiled.mjs${q}`,
    )
    .replace(/(['"])svelte\1/g, (_, q) => `${q}${clientEntry}${q}`)
  mkdirSync(cache, { recursive: true })
  const file = join(cache, `${name}.compiled.mjs`)
  writeFileSync(file, rewritten)
  return file
}

const storyFixtures = [
  { label: 'CardDefault', file: 'CardDefault.svelte' },
  { label: 'DisclosureDefault', file: 'DisclosureDefault.svelte' },
  { label: 'DisclosureAccordion', file: 'DisclosureAccordion.svelte' },
  { label: 'FieldDefault', file: 'FieldDefault.svelte' },
  { label: 'FieldsetDefault', file: 'FieldsetDefault.svelte' },
  { label: 'LabelDefault', file: 'LabelDefault.svelte' },
  { label: 'LabelRequiredOptional', file: 'LabelRequiredOptional.svelte' },
  { label: 'FigureDefault', file: 'FigureDefault.svelte' },
  { label: 'FigureDefaultExample', file: 'FigureDefaultExample.svelte' },
  { label: 'FigurePortrait', file: 'FigurePortrait.svelte' },
  { label: 'InputDefaultExample', file: 'InputDefaultExample.svelte' },
  { label: 'InputDefault', file: 'InputDefault.svelte' },
  { label: 'TextareaDefaultExample', file: 'TextareaDefaultExample.svelte' },
  { label: 'TextareaDefault', file: 'TextareaDefault.svelte' },
  { label: 'SelectDefaultExample', file: 'SelectDefaultExample.svelte' },
  { label: 'SelectDefault', file: 'SelectDefault.svelte' },
  { label: 'ComboboxDefaultExample', file: 'ComboboxDefaultExample.svelte' },
  { label: 'ComboboxDefault', file: 'ComboboxDefault.svelte' },
  { label: 'CheckboxDefaultExample', file: 'CheckboxDefaultExample.svelte' },
  { label: 'CheckboxDefault', file: 'CheckboxDefault.svelte' },
  { label: 'CheckboxSet', file: 'CheckboxSet.svelte' },
  { label: 'RadioDefaultExample', file: 'RadioDefaultExample.svelte' },
  { label: 'RadioDefault', file: 'RadioDefault.svelte' },
  { label: 'RadioGroupDefaultExample', file: 'RadioGroupDefaultExample.svelte' },
  { label: 'RadioGroupDefault', file: 'RadioGroupDefault.svelte' },
  { label: 'FileInputDefaultExample', file: 'FileInputDefaultExample.svelte' },
  { label: 'FileInputDefault', file: 'FileInputDefault.svelte' },
  { label: 'RangeInputDefaultExample', file: 'RangeInputDefaultExample.svelte' },
  { label: 'RangeInputDefault', file: 'RangeInputDefault.svelte' },
  { label: 'AlertDefaultExample', file: 'AlertDefaultExample.svelte' },
  { label: 'AlertDefault', file: 'AlertDefault.svelte' },
  { label: 'StackDefaultExample', file: 'StackDefaultExample.svelte' },
  { label: 'StackDefault', file: 'StackDefault.svelte' },
  { label: 'StackGaps', file: 'StackGaps.svelte' },
  { label: 'ContainerDefault', file: 'ContainerDefault.svelte' },
  { label: 'ContainerSizes', file: 'ContainerSizes.svelte' },
  { label: 'ButtonDefault', file: 'ButtonDefault.svelte' },
  { label: 'ButtonDefaultExample', file: 'ButtonDefaultExample.svelte' },
  { label: 'ButtonSizes', file: 'ButtonSizes.svelte' },
  { label: 'TableDefault', file: 'TableDefault.svelte' },
  { label: 'TableStriped', file: 'TableStriped.svelte' },
  { label: 'ScrollDefault', file: 'ScrollDefault.svelte' },
  { label: 'ScrollVertical', file: 'ScrollVertical.svelte' },
  { label: 'PopoverDefault', file: 'PopoverDefault.svelte' },
  { label: 'TooltipDefault', file: 'TooltipDefault.svelte' },
  { label: 'TooltipDefaultExample', file: 'TooltipDefaultExample.svelte' },
  { label: 'GridDefault', file: 'GridDefault.svelte' },
  { label: 'GridThree', file: 'GridThree.svelte' },
  { label: 'GridFour', file: 'GridFour.svelte' },
  { label: 'DialogDefault', file: 'DialogDefault.svelte' },
  { label: 'DialogDefaultExample', file: 'DialogDefaultExample.svelte' },
  { label: 'MenuDefault', file: 'MenuDefault.svelte' },
  { label: 'MenuDefaultExample', file: 'MenuDefaultExample.svelte' },
  { label: 'TypographyDefault', file: 'TypographyDefault.svelte' },
  { label: 'TypographyProse', file: 'TypographyProse.svelte' },
  { label: 'IntroductionDocument', file: 'IntroductionDocument.svelte' },
  { label: 'ColorsDocument', file: 'ColorsDocument.svelte' },
  { label: 'SpacingDocument', file: 'SpacingDocument.svelte' },
  { label: 'BordersDocument', file: 'BordersDocument.svelte' },
  { label: 'ShadowsDocument', file: 'ShadowsDocument.svelte' },
  { label: 'ThemesDocument', file: 'ThemesDocument.svelte' },
]

const runAxe = (target) =>
  axe.run(target, {
    rules: {
      // jsdom has no layout engine, so contrast cannot be computed here. The Storybook
      // a11y addon covers colour contrast in a real browser.
      'color-contrast': { enabled: false },
    },
  })

// Negative control: without this, a broken harness would silently report "no violations".
test('the axe harness reports real violations', async () => {
  const target = window.document.createElement('div')
  target.innerHTML = '<img src="avatar.png"><button></button>'
  window.document.body.innerHTML = ''
  window.document.body.appendChild(target)

  const results = await runAxe(target)
  const ids = results.violations.map((violation) => violation.id)
  assert.ok(ids.includes('image-alt'), `expected image-alt, got ${ids.join(', ') || 'none'}`)
  assert.ok(ids.includes('button-name'), `expected button-name, got ${ids.join(', ') || 'none'}`)
})

test('the story examples render without axe violations', async () => {
  // The Card docs page renders its example, so the example is linked like a component.
  await compileToCache(
    'CardDefaultExample',
    readFileSync(join(storiesDir, 'CardDefaultExample.svelte'), 'utf8'),
  )

  // Components must be on disk before the stories that import them are linked.
  for (const name of [
    'Alert',
    'Button',
    'Card',
    'Checkbox',
    'Combobox',
    'Container',
    'Dialog',
    'Disclosure',
    'Field',
    'Fieldset',
    'Figure',
    'FileInput',
    'Grid',
    'Input',
    'Label',
    'Menu',
    'Popover',
    'Tooltip',
    'Radio',
    'RadioGroup',
    'RangeInput',
    'Scroll',
    'Select',
    'Stack',
    'Table',
    'Textarea',
    'Typography',
  ]) {
    await compileToCache(name, readFileSync(join(componentsDir, `${name}.svelte`), 'utf8'))
  }
  // Docs pages render their example, so the examples are linked the same way.
  for (const name of [
    'ButtonDefaultExample',
    'DisclosureAccordionExample',
    'DisclosureDefaultExample',
    'ScrollDefaultExample',
    'TableDefaultExample',
    'PopoverDefaultExample',
    'TooltipDefaultExample',
    'GridDefaultExample',
    'FigureDefaultExample',
    'DialogDefaultExample',
    'MenuDefaultExample',
    'TypographyDefaultExample',
    'FieldDefaultExample',
    'LabelDefaultExample',
    'InputDefaultExample',
    'TextareaDefaultExample',
    'AlertDefaultExample',
    'StackDefaultExample',
    'FieldsetDefaultExample',
    'SelectDefaultExample',
    'CheckboxDefaultExample',
    'ComboboxDefaultExample',
    'RadioDefaultExample',
    'RadioGroupDefaultExample',
    'FileInputDefaultExample',
    'RangeInputDefaultExample',
  ]) {
    await compileToCache(name, readFileSync(join(storiesDir, `${name}.svelte`), 'utf8'))
  }

  const failures = []
  for (const { label, file } of storyFixtures) {
    const source = readFileSync(join(storiesDir, file), 'utf8')
    const compiled = await compileToCache(`${label}-${randomUUID()}`, source)
    const Story = (await import(pathToFileURL(compiled).href)).default

    const target = window.document.createElement('div')
    window.document.body.innerHTML = ''
    window.document.body.appendChild(target)
    mount(Story, { target })
    flushSync()

    const results = await runAxe(target)
    for (const violation of results.violations) {
      failures.push(
        `${label}: ${violation.id} (${violation.nodes.length} node(s)) — ${violation.help}`,
      )
    }
  }

  assert.deepEqual(failures, [], 'every story fixture must pass axe')
})
