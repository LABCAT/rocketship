import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const repoRoot = dirname(dirname(appRoot))
const storiesDir = join(appRoot, 'src', 'stories')
const read = (path) => readFileSync(path, 'utf8')
const readJson = (path) => JSON.parse(read(path))

const sveltePkg = readJson(join(appRoot, 'package.json'))
const rootPkg = readJson(join(repoRoot, 'package.json'))
const astroPkg = readJson(join(repoRoot, 'apps', 'astro', 'package.json'))
const mainTs = read(join(appRoot, '.storybook', 'main.ts'))

const sveltePreview = read(join(appRoot, '.storybook', 'preview.ts'))
const astroPreview = read(join(repoRoot, 'apps', 'astro', '.storybook', 'preview.ts'))

/** Reads a preview file's `storySort.order` literal as a JavaScript value. */
const readSortOrder = (source) => {
  const marker = 'order: '
  const start = source.indexOf(marker)
  assert.notEqual(start, -1, 'the host must declare a storySort order')

  let depth = 0
  let end = start + marker.length
  for (let i = end; i < source.length; i += 1) {
    if (source[i] === '[') depth += 1
    if (source[i] !== ']') continue
    depth -= 1
    if (depth === 0) {
      end = i + 1
      break
    }
  }

  return JSON.parse(
    source
      .slice(start + marker.length, end)
      .replace(/\s*\/\/[^\n]*/g, '')
      .replace(/,(\s*\])/g, '$1')
      .replace(/'/g, '"'),
  )
}

test('apps/svelte is a private Storybook 10 host package', () => {
  assert.equal(sveltePkg.name, '@rocketship/svelte-storybook')
  assert.equal(sveltePkg.private, true)

  const dev = { ...sveltePkg.devDependencies }
  assert.match(dev.storybook, /^(\^|~)?10\./, 'Storybook 10 is required')
  assert.ok(dev['@storybook/svelte-vite'], '@storybook/svelte-vite is required')
  assert.ok(dev['@storybook/addon-a11y'], 'the a11y addon is required')
  assert.ok(dev.sass, 'sass is required')
  assert.ok(dev.vite, 'vite is required')
  assert.ok(
    sveltePkg.dependencies['@labcat2020/rocketship-svelte'],
    'the host depends on the Svelte library',
  )
})

test('the Svelte host uses the svelte-vite framework, a11y addon, and stories glob', () => {
  assert.match(mainTs, /@storybook\/svelte-vite/, 'framework must be @storybook/svelte-vite')
  assert.match(mainTs, /'@storybook\/addon-a11y'/, 'the a11y addon must be registered')
  assert.match(
    mainTs,
    /'\.\.\/src\/\*\*\/\*\.stories\.\*'/,
    'stories glob must be ../src/**/*.stories.*',
  )
})

test('root scripts run the Svelte host on port 6007', () => {
  assert.equal(
    rootPkg.scripts['storybook:svelte'],
    'pnpm --filter @rocketship/svelte-storybook storybook',
  )
  assert.equal(
    rootPkg.scripts['build:storybook:svelte'],
    'pnpm --filter @rocketship/svelte-storybook build-storybook',
  )

  assert.match(sveltePkg.scripts.dev, /-p 6007\b/, 'dev must use port 6007')
  assert.match(sveltePkg.scripts['build-storybook'], /storybook build/)
})

test('every story enables a11y and renders a component from the stories folder', () => {
  const files = readdirSync(storiesDir).filter((name) => /\.stories\.ts$/.test(name))
  assert.ok(files.length > 0, 'the host must have stories')

  for (const file of files) {
    const story = read(join(storiesDir, file))
    assert.match(story, /from '\.\/components\//, `${file} must import a local component`)
    assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y checks`)
  }
})

test('no two story files claim the same title and story name', () => {
  const files = readdirSync(storiesDir).filter((name) => /\.stories\.ts$/.test(name))
  const owners = new Map()

  for (const file of files) {
    const source = read(join(storiesDir, file))
    const title = source.match(/title:\s*'([^']+)'/)?.[1]
    if (!title) continue
    for (const [, name] of source.matchAll(/export const (\w+):/g)) {
      const key = `${title}::${name}`
      const files = owners.get(key) ?? []
      files.push(file)
      owners.set(key, files)
    }
  }

  for (const [key, files] of owners) {
    const [title, name] = key.split('::')
    assert.equal(
      files.length,
      1,
      `Storybook derives story ids from the title and export name, so "${title}" / "${name}" must be declared once; found in ${files.join(', ')}`,
    )
  }
})

test('the Table stories mirror the Astro files: one aspect each, a11y enabled', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Table.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Table.stories.ts', 'Table.striped.stories.ts'])

  for (const [file, exportName, component] of [
    ['Table.stories.ts', 'Default', 'TableDefault'],
    ['Table.striped.stories.ts', 'Striped', 'TableStriped'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Components\/Table'/, `${file} keeps the Components/Table title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(
      source,
      new RegExp(`import ${component} from '\\./components/${component}\\.svelte'`),
      `${file} must render ${component}`,
    )
    assert.match(
      source,
      new RegExp(`export const ${exportName}: Story =`),
      `${file} must export the ${exportName} story`,
    )
    assert.equal(
      (source.match(/export const /g) ?? []).length,
      1,
      `${file} shows one aspect, so it exports one story`,
    )
  }

  for (const removed of ['Compact', 'Hover', 'Combined', 'Overflow']) {
    assert.ok(
      !files.some((file) => file.includes(removed)),
      `${removed} has no Astro story, so it has no Svelte story`,
    )
  }
})

const storyComponent = (name) => read(join(storiesDir, 'components', `${name}.svelte`))

test('the Table examples use the reviewed classes, without the removed props', () => {
  for (const [name, striped] of [
    ['TableDefaultExample', false],
    ['TableStriped', true],
  ]) {
    const source = storyComponent(name)
    assert.match(source, /\{#snippet caption\(\)\}/, `${name} names the table with the snippet`)
    assert.equal(
      /<Table striped>/.test(source),
      striped,
      `${name} must ${striped ? '' : 'not '}set the striped prop`,
    )
    assert.match(source, /class="rs-table__column-header/, `${name} writes the header class`)
    assert.match(source, /rs-table__column-header--numeric/, `${name} marks numeric headers`)
    assert.match(source, /class="rs-table__row-header"/, `${name} writes the row-header class`)
    assert.match(source, /rs-table__cell--numeric/, `${name} marks numeric cells`)
    assert.match(source, /class="rs-table__body-row"/, `${name} writes the body-row class`)
    assert.doesNotMatch(source, /rs-table-holder/, 'the reviewed Table renders no holder')
    assert.doesNotMatch(source, /\bcompact\b|\bhover\b/, 'compact and hover are not props')
  }

  const example = storyComponent('TableDefaultExample')
  assert.match(example, /rs-table__foot-row/, 'the default example shows a totals row')
  assert.match(example, /<th class="rs-table__row-header" scope="row">Total<\/th>/)

  const striped = storyComponent('TableStriped')
  assert.match(striped, /<Container size="content" padded>/, 'Striped sits in one Container')
  assert.match(striped, /<Stack>/, 'Striped is spaced by Stack')
  assert.ok((striped.match(/class="rs-table__body-row"/g) ?? []).length >= 3)
})

test('the Scroll stories share the Base/Scroll title, Default first and then Vertical', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Scroll.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Scroll.stories.ts', 'Scroll.vertical.stories.ts'])

  for (const [file, exportName, component] of [
    ['Scroll.stories.ts', 'Default', 'ScrollDefault'],
    ['Scroll.vertical.stories.ts', 'Vertical', 'ScrollVertical'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Scroll'/, `${file} keeps the Base/Scroll title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(
      source,
      new RegExp(`import ${component} from '\\./components/${component}\\.svelte'`),
    )
    assert.match(source, new RegExp(`export const ${exportName}: Story =`))
    assert.equal((source.match(/export const /g) ?? []).length, 1, `${file} exports one story`)
  }
})

test('every Scroll example makes and names its region, as the a11y rules require', () => {
  for (const [name, id] of [
    ['ScrollDefaultExample', 'deployments-caption'],
    ['ScrollVertical', 'scroll-vertical-heading'],
  ]) {
    const source = storyComponent(name)
    assert.match(source, /<Scroll\b[^>]*tabindex="0"[^>]*role="region"/, `${name} is focusable`)
    assert.ok(source.includes(`aria-labelledby="${id}"`), `${name} names the region`)
    assert.ok(source.includes(`id="${id}"`), `${name} writes the element the region points at`)
  }

  const sideways = storyComponent('ScrollDefaultExample')
  assert.match(sideways, /<Table>/, 'the example scrolls a table it does not modify')
  assert.doesNotMatch(sideways, /\bvertical\b/, 'the default example is not vertical')

  const vertical = storyComponent('ScrollVertical')
  assert.match(vertical, /<Container size="content" padded>/)
  assert.match(vertical, /<Scroll vertical\b/, 'the vertical story sets the vertical prop')
})

test('the Scroll and Table docs pages show the example, its source and the API tables', () => {
  for (const [name, captions] of [
    ['ScrollDefault', ['props-caption', 'hooks-caption']],
    ['TableDefault', ['props-caption', 'snippets-caption', 'classes-caption', 'hooks-caption']],
  ]) {
    const page = storyComponent(name)
    const example = `${name}Example`
    assert.equal((page.match(/<Container\b/g) ?? []).length, 1, `${name} has one Container`)
    assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
    assert.ok(page.includes(`import ${example} from './${example}.svelte'`))
    assert.ok(page.includes(`import exampleSource from './${example}.svelte?raw'`))
    assert.ok(page.includes(`<${example} />`), `${name} renders the live example`)
    assert.match(page, /<h2 id="usage-heading">Usage<\/h2>/)
    assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
    for (const id of captions) {
      assert.match(
        page,
        new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`),
        `${name}: the ${id} table scrolls in a named region`,
      )
      assert.ok(page.includes(`<span id="${id}">`), `${name}: ${id} is the table's caption`)
    }
    assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)|\bslot\b/i, `${name} is Svelte API only`)
  }
})

test('the Disclosure stories mirror the Astro files: Default, then the Accordion aspect', () => {
  const files = readdirSync(storiesDir).filter((name) =>
    /^(Disclosure|Accordion).*\.stories\.ts$/.test(name),
  )
  assert.deepEqual(files.sort(), ['Disclosure.accordion.stories.ts', 'Disclosure.stories.ts'])

  for (const [file, exportName, component] of [
    ['Disclosure.stories.ts', 'Default', 'DisclosureDefault'],
    ['Disclosure.accordion.stories.ts', 'Accordion', 'DisclosureAccordion'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Components\/Disclosure'/)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.ok(source.includes(`import ${component} from './components/${component}.svelte'`))
    assert.deepEqual(
      [...source.matchAll(/export const (\w+)/g)].map((match) => match[1]),
      [exportName],
    )

    const page = storyComponent(component)
    assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
    assert.ok(page.includes(`import exampleSource from './${component}Example.svelte?raw'`))
    assert.ok(page.includes(`<${component}Example />`), `${component} renders the live example`)
    assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  }

  const page = storyComponent('DisclosureDefault')
  for (const id of ['props-caption', 'snippets-caption', 'hooks-caption']) {
    assert.match(page, new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }

  const accordion = storyComponent('DisclosureAccordionExample')
  assert.equal((accordion.match(/<Disclosure name="plans"/g) ?? []).length, 3)
})

test('the Figure stories are a Default docs page and a Portrait aspect', () => {
  const stories = readdirSync(storiesDir).filter((name) => /^Figure.*\.stories\.ts$/.test(name))
  assert.deepEqual(stories.sort(), ['Figure.portrait.stories.ts', 'Figure.stories.ts'])
  for (const [file, name] of [
    ['Figure.stories.ts', 'Default'],
    ['Figure.portrait.stories.ts', 'Portrait'],
  ]) {
    const story = read(join(storiesDir, file))
    assert.match(story, /title:\s*'Components\/Figure'/)
    assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.deepEqual(story.match(/export const \w+/g), [`export const ${name}`])
  }
  assert.deepEqual(
    readdirSync(join(storiesDir, 'components'))
      .filter((name) => name.startsWith('Figure'))
      .sort(),
    ['FigureDefault.svelte', 'FigureDefaultExample.svelte', 'FigurePortrait.svelte'],
  )

  const page = storyComponent('FigureDefault')
  assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
  assert.ok(page.includes("import FigureDefaultExample from './FigureDefaultExample.svelte'"))
  assert.ok(page.includes("import exampleSource from './FigureDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<FigureDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'snippets-caption', 'classes-caption', 'hooks-caption']) {
    assert.ok(
      page.includes(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`),
      `the ${id} table scrolls in a named region`,
    )
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }

  for (const name of ['FigureDefaultExample', 'FigurePortrait']) {
    const example = storyComponent(name)
    assert.match(example, /<img\s+class="rs-figure__media"/)
    assert.match(example, /\{#snippet caption\(\)\}[\s\S]*<cite>NASA/)
    const [, file] = example.match(/src="\/story-assets\/([^"]+)"/)
    assert.ok(existsSync(join(storiesDir, 'assets', file)), `${file} is served to the story`)
  }
  assert.match(mainTs, /staticDirs:.*'\.\.\/src\/stories\/assets'.*'\/story-assets'/)
})

test('the Astro host is left unchanged', () => {
  assert.equal(astroPkg.name, '@rocketship/frontend')
  assert.match(astroPkg.scripts.storybook, /6006\b/, 'the Astro host keeps port 6006')
  const astroMain = read(join(repoRoot, 'apps', 'astro', '.storybook', 'main.ts'))
  assert.match(astroMain, /@storybook-astro\/framework/, 'the Astro host keeps its framework')
})

test('the Card story is one Default docs page showing linked image cards in a list', () => {
  const stories = readdirSync(storiesDir).filter((name) => /^Card.*\.stories\.ts$/.test(name))
  assert.deepEqual(stories, ['Card.stories.ts'], 'Card has no second story')

  const story = read(join(storiesDir, 'Card.stories.ts'))
  assert.match(story, /title:\s*'Components\/Card'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Card story must enable a11y')
  assert.match(story, /export const Default: Story =/)

  const page = read(join(storiesDir, 'components', 'CardDefault.svelte'))
  assert.ok(page.includes("import CardDefaultExample from './CardDefaultExample.svelte'"))
  assert.ok(page.includes("import exampleSource from './CardDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<CardDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'snippets-caption', 'classes-caption', 'hooks-caption']) {
    assert.ok(
      page.includes(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`),
      `the ${id} table scrolls in a named region`,
    )
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }

  const example = read(join(storiesDir, 'components', 'CardDefaultExample.svelte'))
  assert.match(example, /<Grid as="ul">/)
  assert.equal((example.match(/<Card as="li">/g) ?? []).length, 2)
  assert.equal((example.match(/class="rs-card__link"/g) ?? []).length, 2, 'one link per card')
  for (const [, file] of example.matchAll(/src="\/story-assets\/([^"]+)"/g)) {
    assert.ok(existsSync(join(storiesDir, 'assets', file)), `${file} is served to the story`)
  }
  assert.match(mainTs, /staticDirs:.*'\.\.\/src\/stories\/assets'.*'\/story-assets'/)
})

test('the Checkbox and Radio stories mirror the Astro Default and Set stories', () => {
  const expected = {
    Checkbox: { files: ['Checkbox.set.stories.ts', 'Checkbox.stories.ts'], group: 'Forms' },
    Radio: { files: ['Radio.stories.ts'], group: 'Forms' },
    // RadioGroup is Svelte-only; its display name is spaced, like File Input.
    RadioGroup: { files: ['RadioGroup.stories.ts'], group: 'Forms', name: 'Radio Group' },
  }

  for (const [component, expectation] of Object.entries(expected)) {
    const files = readdirSync(storiesDir)
      .filter((name) => new RegExp(`^${component}[.a-z]*\\.stories\\.ts$`).test(name))
      .sort()
    assert.deepEqual(
      files,
      expectation.files,
      `${component} has the same stories as the Astro original`,
    )

    for (const file of files) {
      const story = read(join(storiesDir, file))
      assert.match(
        story,
        new RegExp(`title:\\s*'${expectation.group}/${expectation.name ?? component}'`),
        `${file} uses the expected title`,
      )
      assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    }
  }

  assert.match(
    read(join(storiesDir, 'Checkbox.stories.ts')),
    /export const Default: Story =/,
    'Checkbox exports Default, as the Astro story does',
  )
  assert.match(
    read(join(storiesDir, 'Checkbox.set.stories.ts')),
    /export const Set: Story =/,
    'Checkbox exports Set, the one place indeterminate is demonstrated',
  )
  assert.match(
    read(join(storiesDir, 'Radio.stories.ts')),
    /export const Default: Story =/,
    'Radio exports Default, as the Astro story does',
  )
  assert.match(
    read(join(storiesDir, 'RadioGroup.stories.ts')),
    /export const Default: Story =/,
    'RadioGroup exports Default, its docs page',
  )
})

test('the RadioGroup example groups fieldsets with one checked, one disabled and one in error', () => {
  const states = read(join(storiesDir, 'components', 'RadioGroupDefaultExample.svelte'))

  assert.match(
    states,
    /<Stack gap="xlarge">/,
    'consecutive groups go in an xlarge Stack, so groups sit further apart than their parts',
  )
  assert.ok(
    (states.match(/<RadioGroup\b/g) ?? []).length === 3,
    'the story shows three groups: enabled, disabled and in error',
  )
  assert.match(states, /<RadioGroup bind:group=\{delivery\}>/, 'the first group is bound')
  assert.match(
    states,
    /<RadioGroup bind:group=\{wrapping\} disabled>/,
    'the disabled group carries the binding and the native attribute',
  )
  assert.match(
    states,
    /<RadioGroup bind:group=\{contact\} aria-invalid="true" aria-describedby="group-contact-error">/,
    'the invalid group keeps its error on the fieldset and points at it',
  )
  assert.match(
    states,
    /let wrapping = \$state\('none'\)/,
    'the disabled group is bound too, so its radios read one value instead of stale locals',
  )
  assert.match(states, /class="rs-fieldset__error"/, "a group's error belongs to the fieldset")
  assert.match(states, /<Radio\b/, 'each option is a Radio, so the group supplies the name')
  assert.ok(
    !/\bname="(?:delivery|wrap|contact)"/.test(states),
    'the group names its radios, so the story never repeats a name',
  )
  assert.match(states, /<Label for="/, 'every radio has a Label pointing at it')
  const radios = states.match(/<Radio\b[^>]*>/g) ?? []
  assert.ok(radios.length > 0)
  for (const radio of radios) {
    assert.doesNotMatch(
      radio,
      /bind:group=/,
      'a radio inside a group only reports its value; the binding lives on the RadioGroup',
    )
  }
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'RadioGroupDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Checkbox example shows rows in an inline Field, with an error, a hint and a disabled pair', () => {
  const states = read(join(storiesDir, 'components', 'CheckboxDefaultExample.svelte'))

  assert.match(states, /<Stack gap="large">/, 'rows are spaced by Stack, never by Container')
  assert.match(states, /<Field inline>/, 'a choice row is an inline Field')
  assert.ok(
    !/<Field[^>]*label=/.test(states),
    'the Label is written by the consumer, so an inline row passes no label prop',
  )
  assert.match(states, /<Checkbox\b/, 'the story renders the reviewed Checkbox component')
  assert.match(states, /<Label for="/, 'every control has a Label pointing at it')
  assert.match(
    states,
    /Fields marked \* are required\./,
    'a story with a required asterisk explains it once',
  )
  assert.match(states, /\brequired\b/, 'the story shows a required state')
  assert.match(states, /checked/, 'the story shows a checked state')
  assert.match(states, /disabled/, 'the story shows a disabled state')
  assert.match(states, /aria-invalid="true"/, 'errors are announced from aria-invalid')
  assert.match(
    states,
    /class="rs-field__error"/,
    'an error row writes the Field error element itself',
  )
  assert.match(
    states,
    /class="rs-field__hint"/,
    'a row with a hint writes the Field hint element itself',
  )
  assert.doesNotMatch(
    states,
    /indeterminate/,
    'indeterminate belongs to the Set story, where the DOM property is set after mount',
  )
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'CheckboxDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Checkbox Set story sets indeterminate through the DOM property, never a prop', () => {
  const set = read(join(storiesDir, 'components', 'CheckboxSet.svelte'))

  assert.match(set, /<Container size="content" padded>/, 'the story sits in one content Container')
  assert.match(set, /<Fieldset>/, 'a set of related checkboxes is a fieldset')
  assert.match(set, /\{#snippet legend\(\)\}/, 'the legend comes from the legend snippet')
  assert.match(set, /<Stack gap="small">/, 'options sit closer together than the groups')
  assert.ok(
    (set.match(/<Field inline>/g) ?? []).length === 5,
    'every option is an inline Field row',
  )
  assert.match(set, /<Checkbox\b/, 'the story renders the reviewed Checkbox component')
  assert.match(set, /<Label for="/, 'every checkbox has a Label pointing at it')
  assert.match(set, /class="rs-field__hint"/, 'a row with a hint writes the Field hint element')

  assert.match(
    set,
    /document\.getElementById\('notify-all'\)/,
    'indeterminate is set on the element, the only way a native checkbox can express it',
  )
  assert.match(set, /\.indeterminate = true/, 'the story sets the DOM property')
  assert.match(
    set,
    /instanceof HTMLInputElement/,
    'the story narrows the element before setting the property',
  )
  assert.doesNotMatch(
    set,
    /indeterminate=|bind:this|indeterminate\?:/,
    'indeterminate is never a prop, an attribute or a component binding',
  )
  assert.match(set, /bind:group=\{topics\}/, 'the set story binds one array of ticked values')
  assert.match(
    set,
    /onMount\(/,
    'the story sets the property after mount, when the control is in the DOM',
  )
  assert.ok(
    !/<style[\s>]/.test(set) && !/class="(?!rs-)/.test(set),
    'CheckboxSet must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Radio example groups fieldsets with one checked, one disabled and one in error', () => {
  const states = read(join(storiesDir, 'components', 'RadioDefaultExample.svelte'))

  assert.match(
    states,
    /<Stack gap="xlarge">/,
    'consecutive fieldsets go in an xlarge Stack, so groups sit further apart than their parts',
  )
  assert.ok(
    (states.match(/<Fieldset\b/g) ?? []).length === 3,
    'the story shows three groups: enabled, disabled and in error',
  )
  assert.match(states, /\{#snippet legend\(\)\}/, 'the legend comes from the legend snippet')
  assert.match(states, /<Fieldset disabled>/, 'the disabled group carries the native attribute')
  assert.match(
    states,
    /class="rs-fieldset__error"/,
    "a group's error belongs to the fieldset, never to a Field",
  )
  assert.match(
    states,
    /<Fieldset aria-describedby="contact-error">/,
    'the fieldset points at its own error text',
  )
  assert.match(states, /<Stack gap="small">/, 'options sit closer together than the groups')
  assert.match(states, /<Field inline>/, 'each option is an inline Field row')
  assert.match(states, /<Radio\b/, 'the story renders the reviewed Radio component')
  assert.match(states, /<Label for="/, 'every radio has a Label pointing at it')
  assert.match(states, /\bchecked\b/, 'the first option is checked')
  assert.ok(
    (states.match(/aria-invalid="true"/g) ?? []).length === 3,
    'every radio in the invalid group announces the error',
  )
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'RadioDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Field title lives in exactly one story file', () => {
  const storiesDir = join(appRoot, 'src', 'stories')
  const files = readdirSync(storiesDir).filter((name) => /\.stories\.ts$/.test(name))

  const owners = files.filter((file) =>
    /title:\s*'Forms\/Field'/.test(read(join(storiesDir, file))),
  )
  assert.deepEqual(owners, ['Field.stories.ts'], 'Forms/Field must be declared once')
})

test('the Field and Label stories mirror the Astro files, one story each', () => {
  const files = readdirSync(storiesDir).filter((name) => /^(Field|Label)(\.[a-z]+)?\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), [
    'Field.stories.ts',
    'Label.markers.stories.ts',
    'Label.stories.ts',
  ])

  for (const [file, title, exportName, component] of [
    ['Field.stories.ts', 'Forms/Field', 'Default', 'FieldDefault'],
    ['Label.stories.ts', 'Forms/Label', 'Default', 'LabelDefault'],
    ['Label.markers.stories.ts', 'Forms/Label', 'RequiredAndOptional', 'LabelRequiredOptional'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, new RegExp(`title:\\s*'${title}'`), `${file} keeps the ${title} title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(source, new RegExp(`from '\\./components/${component}\\.svelte'`))
    assert.deepEqual(
      [...source.matchAll(/export const (\w+):/g)].map(([, name]) => name),
      [exportName],
      `${file} shows one aspect, so it exports one story`,
    )
  }

  assert.match(
    read(join(storiesDir, 'Label.markers.stories.ts')),
    /name: 'Required and optional'/,
  )
})

test('the Field and Label docs pages show the example, its source and the API tables', () => {
  for (const name of ['Field', 'Label']) {
    const page = storyComponent(`${name}Default`)
    assert.match(page, new RegExp(`<${name}DefaultExample />`))
    assert.match(page, new RegExp(`from './${name}DefaultExample\\.svelte\\?raw'`))
    for (const id of ['props-caption', 'classes-caption', 'hooks-caption']) {
      assert.match(
        page,
        new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`),
        `${name}Default scrolls the ${id} table in a named region`,
      )
    }
    assert.doesNotMatch(page, /<style[\s>]/)
  }
})

test('the Label marker story explains the asterisk and writes its own optional wording', () => {
  const story = storyComponent('LabelRequiredOptional')

  assert.match(story, /Fields marked \* are required\./)
  assert.match(story, /<Label for="label-required-email" required>/)
  assert.match(story, /<span class="rs-label__optional">\(optional\)<\/span>/)
})

test('the Input and Textarea stories are each one Default docs page over its example', () => {
  for (const component of ['Input', 'Textarea']) {
    const files = readdirSync(storiesDir).filter((name) =>
      new RegExp(`^${component}.*\\.stories\\.ts$`).test(name),
    )
    assert.deepEqual(files, [`${component}.stories.ts`])

    const source = read(join(storiesDir, `${component}.stories.ts`))
    assert.match(source, new RegExp(`title:\\s*'Forms/${component}'`))
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/)
    assert.deepEqual(source.match(/export const \w+: Story/g), ['export const Default: Story'])

    const page = storyComponent(`${component}Default`)
    const example = `${component}DefaultExample`
    assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
    assert.ok(page.includes(`import exampleSource from './${example}.svelte?raw'`))
    assert.ok(page.includes(`<${example} />`), 'the page renders the live example')
    assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
    for (const id of ['props-caption', 'hooks-caption']) {
      assert.ok(page.includes(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
      assert.ok(page.includes(`<span id="${id}">`))
    }
    assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)|\bslot\b/i)
  }
})

test('the Input and Textarea examples show the states together, each control labelled', () => {
  for (const component of ['Input', 'Textarea']) {
    const example = storyComponent(`${component}DefaultExample`)
    const controls = example.match(new RegExp(`<${component}\\b`, 'g'))
    assert.equal(controls?.length, 3, 'default, error and disabled')
    assert.equal(example.match(/<Field>/g)?.length, 3)
    assert.equal(example.match(/<Label for=/g)?.length, 3)
    assert.match(example, /aria-invalid="true"\s*aria-describedby="[\w-]+-error"/)
    assert.match(example, /<p class="rs-field__error" id="[\w-]+-error">/)
    assert.match(example, /\sdisabled\b/)
    assert.doesNotMatch(example, /(?<![-\w])(size=|invalid[\s=/>])/)
  }
})

test('the Alert, Stack, Fieldset, Select, Checkbox, Radio, Radio Group, File Input and Range Input pages are Default docs pages over their examples', () => {
  for (const [component, captions] of [
    ['Alert', ['props-caption', 'classes-caption', 'hooks-caption']],
    ['Stack', ['props-caption']],
    ['Fieldset', ['props-caption', 'snippets-caption', 'classes-caption', 'hooks-caption']],
    ['Select', ['props-caption', 'hooks-caption']],
    ['Checkbox', ['props-caption', 'hooks-caption']],
    ['Radio', ['props-caption', 'hooks-caption']],
    ['RadioGroup', ['props-caption', 'snippets-caption', 'classes-caption', 'hooks-caption']],
    ['FileInput', ['props-caption', 'hooks-caption']],
    ['RangeInput', ['props-caption', 'hooks-caption']],
  ]) {
    const files = readdirSync(storiesDir)
      .filter((name) => new RegExp(`^${component}[.a-z]*\\.stories\\.ts$`).test(name))
      .sort()
    assert.deepEqual(
      files,
      {
        Checkbox: ['Checkbox.set.stories.ts', 'Checkbox.stories.ts'],
        Stack: ['Stack.gaps.stories.ts', 'Stack.stories.ts'],
      }[component] ?? [`${component}.stories.ts`],
      `${component} has one Default story file, plus its aspect stories if any`,
    )

    const source = read(join(storiesDir, `${component}.stories.ts`))
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/)
    assert.deepEqual(
      source.match(/export const \w+: Story/g),
      ['export const Default: Story'],
      `${component}.stories.ts exports Default only`,
    )

    const page = storyComponent(`${component}Default`)
    const example = `${component}DefaultExample`
    assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
    assert.ok(page.includes(`import exampleSource from './${example}.svelte?raw'`))
    assert.ok(page.includes(`<${example} />`), 'the page renders the live example')
    assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
    for (const id of captions) {
      assert.ok(
        page.includes(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`),
        `${component}Default scrolls the ${id} table in a named region`,
      )
      assert.ok(page.includes(`<span id="${id}">`), `${component}Default names the ${id} table`)
    }
    assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)|\bslot\b/i)
  }
})

test('the Select story mirrors the Astro Default story with a11y enabled', () => {
  const selectStories = readdirSync(storiesDir).filter((name) =>
    /^Select.*\.stories\.ts$/.test(name),
  )
  assert.deepEqual(
    selectStories,
    ['Select.stories.ts'],
    'Select has one story file, as the Astro original does',
  )

  const story = read(join(storiesDir, 'Select.stories.ts'))
  assert.match(story, /title:\s*'Forms\/Select'/, 'the Svelte title matches the Astro title')
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Select story must enable a11y')
  assert.match(story, /export const Default: Story =/, 'the story exports Default, as Astro does')

  for (const missing of ['States', 'Sizes']) {
    assert.ok(
      !new RegExp(`export const ${missing}: Story =`).test(story),
      `Default is the only story, so ${missing} must not be a Select story`,
    )
  }
})

test('the Select example covers the required, error, disabled and list-box states', () => {
  const states = read(join(storiesDir, 'components', 'SelectDefaultExample.svelte'))

  assert.match(states, /<Field\b/, 'Select is composed with Field, which spaces its parts')
  assert.match(states, /<Stack\b/, 'the states are spaced by Stack, never by Container')
  assert.match(
    states,
    /Fields marked \* are required\./,
    'a story with a required asterisk explains it once',
  )
  assert.match(states, /required/, 'the story shows a required state')
  assert.match(states, /<optgroup\b/, 'the story shows grouping through the children snippet')
  assert.match(states, /class="rs-field__error"/, 'the error state writes the Field error element')
  assert.match(states, /aria-invalid="true"/, 'errors are announced from aria-invalid')
  assert.match(states, /disabled/, 'the story shows a disabled control')
  assert.match(states, /\bmultiple\b/, 'the story shows a multiple list box')
  assert.match(states, /size="4"/, 'the list box renders several rows, so it drops the chevron')
  assert.doesNotMatch(states, /placeholder=/, 'the reviewed component has no placeholder prop')
  assert.doesNotMatch(states, /invalid(?=[\s/>])/, 'the reviewed component has no invalid prop')
  assert.doesNotMatch(
    states,
    /\bsize="(sm|md|lg)"/,
    'the reviewed component has one size, so no size variant appears',
  )
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'SelectDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Fieldset story mirrors the Astro story: one Default example per decision 29', () => {
  const fieldsetStories = readdirSync(storiesDir).filter((name) =>
    /^Fieldset.*\.stories\.ts$/.test(name),
  )
  assert.deepEqual(
    fieldsetStories,
    ['Fieldset.stories.ts'],
    'all Fieldset examples belong in Fieldset.stories.ts',
  )

  const story = read(join(storiesDir, 'Fieldset.stories.ts'))
  assert.match(story, /title:\s*'Forms\/Fieldset'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Fieldset story must enable a11y')
  // Decision 29: disabled is a state, not an aspect, so it sits inside Default rather than in a
  // Disabled file. Asserting the absence keeps a second file from coming back.
  for (const name of ['Disabled', 'Legend']) {
    assert.doesNotMatch(
      story,
      new RegExp(`export const ${name}: Story`),
      `Fieldset has no ${name} story: the state sits inside Default`,
    )
  }
})

test('the Container stories mirror the Astro files: a docs page and one Sizes comparison', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Container.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Container.sizes.stories.ts', 'Container.stories.ts'])

  for (const [file, exportName] of [
    ['Container.stories.ts', 'Default'],
    ['Container.sizes.stories.ts', 'Sizes'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Container'/, `${file} keeps the Base/Container title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.deepEqual(
      [...source.matchAll(/export const (\w+)/g)].map((match) => match[1]),
      [exportName],
      `${file} shows one aspect`,
    )
  }

  const docs = read(join(storiesDir, 'components', 'ContainerDefault.svelte'))
  assert.match(docs, /<Container size="content" padded>/, 'the docs page is one content Container')
  assert.match(docs, /<h2 id="usage-heading">Usage<\/h2>/)
  for (const prop of ['size', 'padded', 'flush', 'as', 'class']) {
    assert.ok(docs.includes(`name: '${prop}'`), `the props table lists ${prop}`)
  }
  assert.equal(
    (docs.match(/<Scroll tabindex="0" role="region" aria-labelledby=/g) ?? []).length,
    2,
    'each API table scrolls inside a named region',
  )

  const sizes = read(join(storiesDir, 'components', 'ContainerSizes.svelte'))
  assert.equal((sizes.match(/<Container\b/g) ?? []).length, 4, 'four sibling Containers')
  assert.match(sizes, /<Container size="full" padded flush>/)
})

test('the Popover story is one Default docs page over a closed, script-free example', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Popover.*\.stories\.ts$/.test(name))
  assert.deepEqual(files, ['Popover.stories.ts'])

  const story = read(join(storiesDir, 'Popover.stories.ts'))
  assert.match(story, /title:\s*'Components\/Popover'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Popover story must enable a11y')
  assert.match(story, /export const Default: Story =/)
  assert.equal((story.match(/export const /g) ?? []).length, 1, 'one aspect, one story')

  const example = read(join(storiesDir, 'components', 'PopoverDefaultExample.svelte'))
  assert.match(example, /<Button variant="secondary" popovertarget="build-482">Build 482<\/Button>/)
  assert.match(example, /<Popover id="build-482">/, 'the trigger points at the popover')
  assert.match(example, /<h2 class="rs-popover__title">Build 482 passed<\/h2>/)
  assert.match(example, /<p class="rs-popover__description">/)
  assert.doesNotMatch(example, /\$state|\bon[a-z]+=|showPopover/, 'no script opens it')

  const page = read(join(storiesDir, 'components', 'PopoverDefault.svelte'))
  assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
  assert.ok(page.includes("import exampleSource from './PopoverDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<PopoverDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'classes-caption', 'hooks-caption']) {
    assert.match(page, new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }
})

test('the Grid stories are a Default docs page, then Three Columns and Four Columns', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Grid.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), [
    'Grid.four.stories.ts',
    'Grid.stories.ts',
    'Grid.three.stories.ts',
  ])

  for (const [file, story, component] of [
    ['Grid.stories.ts', 'Default', 'GridDefault'],
    ['Grid.three.stories.ts', 'ThreeColumns', 'GridThree'],
    ['Grid.four.stories.ts', 'FourColumns', 'GridFour'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Grid'/, `${file} keeps the Base/Grid title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(source, new RegExp(`export const ${story}: Story =`))
    assert.equal((source.match(/export const /g) ?? []).length, 1, 'one aspect, one story')
    assert.ok(source.includes(`component: ${component},`))
  }

  const page = storyComponent('GridDefault')
  assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
  assert.ok(page.includes("import exampleSource from './GridDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<GridDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'hooks-caption']) {
    assert.match(page, new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }

  for (const [name, columns] of [
    ['GridDefaultExample', undefined],
    ['GridThree', '3'],
    ['GridFour', '4'],
  ]) {
    const example = storyComponent(name)
    assert.match(example, columns ? new RegExp(`<Grid columns=\\{${columns}\\}>`) : /<Grid>/)
    assert.match(example, /<h2 class="rs-card__title">/, `${name} titles are headings`)
  }
})

test('the Tooltip story is one Default docs page over two described buttons', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Tooltip.*\.stories\.ts$/.test(name))
  assert.deepEqual(files, ['Tooltip.stories.ts'])

  const story = read(join(storiesDir, 'Tooltip.stories.ts'))
  assert.match(story, /title:\s*'Components\/Tooltip'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Tooltip story must enable a11y')
  assert.match(story, /export const Default: Story =/)
  assert.equal((story.match(/export const /g) ?? []).length, 1, 'one aspect, one story')

  const example = read(join(storiesDir, 'components', 'TooltipDefaultExample.svelte'))
  assert.match(example, /<Button aria-describedby="tooltip-deploy">Deploy<\/Button>/)
  assert.match(
    example,
    /<Button variant="secondary" aria-describedby="tooltip-rollback">Roll back<\/Button>/,
  )
  for (const id of ['tooltip-deploy', 'tooltip-rollback']) {
    assert.match(example, new RegExp(`class="rs-tooltip__content" role="tooltip" id="${id}"`))
  }
  assert.equal((example.match(/<Tooltip>/g) ?? []).length, 2, 'each button has its own tooltip')

  const page = read(join(storiesDir, 'components', 'TooltipDefault.svelte'))
  assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
  assert.ok(page.includes("import exampleSource from './TooltipDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<TooltipDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'classes-caption', 'hooks-caption']) {
    assert.match(page, new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }
})

test('the Dialog story is one Default docs page over a closed, script-free alert dialog', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Dialog.*\.stories\.ts$/.test(name))
  assert.deepEqual(files, ['Dialog.stories.ts'])

  const story = read(join(storiesDir, 'Dialog.stories.ts'))
  assert.match(story, /title:\s*'Components\/Dialog'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Dialog story must enable a11y')
  assert.match(story, /export const Default: Story =/)
  assert.equal((story.match(/export const /g) ?? []).length, 1, 'one aspect, one story')

  const example = read(join(storiesDir, 'components', 'DialogDefaultExample.svelte'))
  assert.match(example, /<Button command="show-modal" commandfor="delete-project">/)
  assert.match(example, /id="delete-project"\s+role="alertdialog"/)
  assert.match(example, /<form class="rs-dialog__actions" method="dialog">/)
  assert.match(example, /class="rs-dialog__close"[^>]*command="close"/)
  assert.match(example, /<h2 class="rs-dialog__title" id="delete-project-title">/)
  assert.doesNotMatch(example, /\$state|bind:|\bon[a-z]+=|showModal/, 'no script opens it')

  const page = read(join(storiesDir, 'components', 'DialogDefault.svelte'))
  assert.match(page, /<Container size="content" padded>\s*<Stack gap="large">/)
  assert.ok(page.includes("import exampleSource from './DialogDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<DialogDefaultExample />'), 'the page renders the live example')
  assert.match(page, /aria-labelledby="usage-heading"><code>\{exampleSource\}<\/code><\/pre>/)
  for (const id of ['props-caption', 'classes-caption', 'hooks-caption']) {
    assert.match(page, new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${id}">`))
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }
})

test('the Menu story is one Default docs page over links, actions and a named icon button', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Menu.*\.stories\.ts$/.test(name))
  assert.deepEqual(files, ['Menu.stories.ts'])

  const story = read(join(storiesDir, 'Menu.stories.ts'))
  assert.match(story, /title:\s*'Components\/Menu'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Menu story must enable a11y')
  assert.match(story, /export const Default/)

  const example = read(join(storiesDir, 'components', 'MenuDefaultExample.svelte'))
  for (const copy of ['My treehouses', 'Back to Metal Monkey home', 'Log out']) {
    assert.ok(example.includes(copy), `the example offers “${copy}”`)
  }
  assert.match(example, /'aria-label': 'Site menu'/, 'the hamburger button has a name')
  assert.match(example, /<a class="rs-menu__item" role="menuitem"/, 'link items')
  assert.match(example, /onclick=/, 'button items act')

  const page = read(join(storiesDir, 'components', 'MenuDefault.svelte'))
  assert.ok(page.includes("import exampleSource from './MenuDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<MenuDefaultExample />'), 'the page renders the live example')
  assert.match(page, /<h2 id="usage-heading">Usage<\/h2>/)

  const preview = read(join(appRoot, '.storybook', 'preview.ts'))
  assert.match(preview, /'Dialog',\s*'Menu',\s*'Popover',/, 'Menu follows Dialog in the sort order')
})

test('the Combobox story is one Default docs page over a filled, an invalid and a disabled field', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Combobox.*\.stories\.ts$/.test(name))
  assert.deepEqual(files, ['Combobox.stories.ts'])

  const story = read(join(storiesDir, 'Combobox.stories.ts'))
  assert.match(story, /title:\s*'Forms\/Combobox'/)
  assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, 'the Combobox story must enable a11y')
  assert.match(story, /export const Default/)

  const example = read(join(storiesDir, 'components', 'ComboboxDefaultExample.svelte'))
  for (const id of ['combobox-default', 'combobox-invalid', 'combobox-disabled']) {
    assert.ok(example.includes(`<Label for="${id}">`), `${id} is labelled`)
  }
  assert.match(example, /aria-invalid="true"\s+aria-describedby="combobox-invalid-error"/)

  const page = read(join(storiesDir, 'components', 'ComboboxDefault.svelte'))
  assert.ok(page.includes("import exampleSource from './ComboboxDefaultExample.svelte?raw'"))
  assert.ok(page.includes('<ComboboxDefaultExample />'), 'the page renders the live example')
  for (const id of ['props-caption', 'hooks-caption']) {
    assert.ok(page.includes(`<span id="${id}">`), `${id} is the table's caption`)
  }
})

test('the Alert and Stack stories mirror the Astro story structure', () => {
  const alert = read(join(storiesDir, 'components', 'AlertDefaultExample.svelte'))
  const stackDefault = read(join(storiesDir, 'components', 'StackDefaultExample.svelte'))
  const stackGaps = read(join(storiesDir, 'components', 'StackGaps.svelte'))

  assert.match(alert, /<Stack>/, 'alerts are stacked rather than spaced with nested Containers')
  assert.doesNotMatch(
    alert,
    /<Alert[^>]*title=/,
    'Alert takes no title prop; the story writes the heading itself',
  )
  for (const variant of ['info', 'success', 'warning', 'error']) {
    assert.ok(
      variant === 'info' ? /<Alert>/.test(alert) : alert.includes(`variant="${variant}"`),
      `the Alert story must show the ${variant} variant`,
    )
  }
  assert.ok(
    alert.includes('<h2 class="rs-alert__title">'),
    'the story writes a real heading on the consumer-owned title class',
  )
  assert.ok(
    alert.includes('<p class="rs-alert__description">'),
    'the story writes a block element on the consumer-owned description class',
  )

  assert.match(stackDefault, /<Stack>/, 'the default Stack story shows the default gap')

  assert.match(stackGaps, /<Container size="content" padded>/)
  assert.match(stackGaps, /<Stack gap="large">/, 'the gaps story separates the groups')
  for (const gap of ['small', 'medium', 'large', 'xlarge']) {
    assert.ok(stackGaps.includes(`'${gap}'`), `the gaps story must document the ${gap} gap`)
  }

  for (const [name, source] of [
    ['AlertDefaultExample', alert],
    ['StackDefaultExample', stackDefault],
    ['StackGaps', stackGaps],
  ]) {
    assert.ok(
      !/<style[\s>]/.test(source) && !/class="(?!rs-)/.test(source),
      `${name} must not carry story-only styles or non-Rocketship classes`,
    )
  }
})

test('the Fieldset example groups real controls, pairs a locked group with an enabled one, and uses the legend snippet', () => {
  const story = read(join(storiesDir, 'components', 'FieldsetDefaultExample.svelte'))

  assert.match(
    story,
    /<Stack gap="xlarge">/,
    'consecutive fieldsets go in an xlarge Stack, so groups sit further apart than their parts',
  )
  assert.match(story, /<Fieldset>/, 'the enabled group renders a plain Fieldset')
  assert.match(
    story,
    /\{#snippet legend\(\)\}/,
    'the legend comes from the legend snippet, mirroring the Astro named slot',
  )
  assert.match(story, /<Field\b/, 'the story groups Field controls')
  assert.match(story, /<Input\b/, 'the story renders real Input controls')

  assert.match(
    story,
    /<Fieldset disabled>/,
    'the disabled group carries the native attribute, with no per-control prop',
  )
  for (const country of ['billing', 'shipping']) {
    assert.ok(
      story.includes(`name="${country}-name"`),
      `the story must submit a ${country} name, so the disabled group can be seen to drop out`,
    )
  }
})

test('the form stories sit in the Forms/ group and nothing else does', () => {
  const expected = {
    'Field.stories.ts': 'Forms/Field',
    'Fieldset.stories.ts': 'Forms/Fieldset',
    'Label.stories.ts': 'Forms/Label',
    'Label.markers.stories.ts': 'Forms/Label',
    'Input.stories.ts': 'Forms/Input',
    'Combobox.stories.ts': 'Forms/Combobox',
    'Textarea.stories.ts': 'Forms/Textarea',
    'Select.stories.ts': 'Forms/Select',
    'Checkbox.stories.ts': 'Forms/Checkbox',
    'Checkbox.set.stories.ts': 'Forms/Checkbox',
    'Radio.stories.ts': 'Forms/Radio',
    'FileInput.stories.ts': 'Forms/File Input',
    'RangeInput.stories.ts': 'Forms/Range Input',
    'RadioGroup.stories.ts': 'Forms/Radio Group',
  }

  for (const [file, title] of Object.entries(expected)) {
    assert.match(
      read(join(storiesDir, file)),
      new RegExp(`title:\\s*'${title}'`),
      `${file} belongs in ${title}`,
    )
  }

  const forms = readdirSync(storiesDir)
    .filter((name) => /\.stories\.ts$/.test(name))
    .filter((name) => /title:\s*'Forms\//.test(read(join(storiesDir, name))))
    .sort()
  assert.deepEqual(forms, Object.keys(expected).sort(), 'Forms/ holds the form controls only')
})

test('the Introduction, Foundations and Themes stories mirror the Astro titles and export names', () => {
  const expected = [
    ['Introduction.stories.ts', 'Introduction', 'IntroductionDocument', 'Introduction'],
    ['Colors.stories.ts', 'Foundations/Colors', 'ColorsDocument', 'Colors'],
    ['Spacing.stories.ts', 'Foundations/Spacing', 'SpacingDocument', 'Spacing'],
    ['Borders.stories.ts', 'Foundations/BordersAndRadius', 'BordersDocument', 'BordersAndRadius'],
    ['Shadows.stories.ts', 'Foundations/Shadows', 'ShadowsDocument', 'Shadows'],
    ['Themes.stories.ts', 'Themes/Using Themes', 'ThemesDocument', 'UsingThemes'],
  ]

  for (const [file, title, component, exportName] of expected) {
    const story = read(join(storiesDir, file))
    assert.ok(story.includes(`title: '${title}'`), `${file} keeps the Astro title`)
    assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.ok(
      story.includes(`import ${component} from './components/${component}.svelte'`),
      `${file} renders ${component}`,
    )
    assert.deepEqual(
      [...story.matchAll(/export const (\w+): Story =/g)].map((match) => match[1]),
      [exportName],
      `${file} exports one story, named as the Astro file names it`,
    )
  }
})

test('the Foundations and Introduction pages are not rendered in a padded Stack like component docs', () => {
  const pages = [
    ['IntroductionDocument', /<Container size="content" padded>\s*<Typography as="article">/],
    ['ColorsDocument', /<Container padded>\s*<Typography as="article">/],
    ['SpacingDocument', /<Container padded>\s*<Typography as="article">/],
    ['BordersDocument', /<Container padded>\s*<Typography as="article">/],
    ['ShadowsDocument', /<Container padded>\s*<Typography as="article">/],
    ['ThemesDocument', /<Container size="content" padded>\s*<Typography as="article">/],
  ]
  for (const [file, pattern] of pages) {
    const page = storyComponent(file)
    assert.match(page, pattern, `${file} keeps the Astro page layout`)
    assert.doesNotMatch(page, /<Stack\b/, `${file} is not a component docs page, so no Stack`)
  }
})

test('the Colors page shows every token as a Card in a Grid, with no story-only styles', () => {
  const page = storyComponent('ColorsDocument')

  assert.match(page, /<Grid as="ul" columns=\{3\}>/)
  assert.equal((page.match(/<Grid as="ul"/g) ?? []).length, 7, 'seven token groups')
  assert.ok((page.match(/<Card as="li"/g) ?? []).length >= 30, 'every colour token has a card')
  assert.match(page, /style="--rs-card-media-bg: var\(--rs-color-bg\);"/)
  assert.match(page, /\{#snippet media\(\)\}<div class="rs-card__media"><\/div>\{\/snippet\}/)
  assert.match(
    page,
    /\{#snippet meta\(\)\}<Typography><code>--rs-color-bg<\/code><\/Typography>\{\/snippet\}/,
  )
  for (const heading of [
    'Colors',
    'Backgrounds and borders',
    'Text',
    'Interactive',
    'Status',
    'Success',
    'Warning',
    'Danger',
  ]) {
    assert.ok(page.includes(`>${heading}<`), `the page has the ${heading} heading`)
  }
  for (const label of ['colors-light-dark-label', 'colors-consume-label']) {
    assert.match(
      page,
      new RegExp(
        `<p id="${label}">[\\s\\S]*?<pre tabindex="0" role="region" aria-labelledby="${label}"><code>`,
      ),
      `the ${label} code block is a named focusable region`,
    )
  }
  assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)/, 'no story-only styles or classes')
})

test('the Spacing page shows the scale from the design tokens, two columns wide', () => {
  const page = storyComponent('SpacingDocument')

  for (const label of ['spacing-override-label', 'spacing-consume-label', 'spacing-hook-label']) {
    assert.match(
      page,
      new RegExp(
        `<p id="${label}">[\\s\\S]*?<pre tabindex="0" role="region" aria-labelledby="${label}"><code>`,
      ),
      `the ${label} code block is a named focusable region`,
    )
  }
  assert.match(page, /<Grid as="ul" columns=\{2\}>/)
  assert.equal((page.match(/<Card as="li">/g) ?? []).length, 1, 'one Card per space in the loop')
  assert.match(page, /\{#each spaces as space \(space\.name\)\}/)
  assert.match(
    page,
    /\{#snippet meta\(\)\}<Typography><code>--rs-space-\{space\.name\}<\/code><\/Typography>\{\/snippet\}/,
  )
  assert.match(page, /aria-hidden="true"/)
  assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)"/, 'no story-only styles or classes')
})

test('the Borders page lists the three widths and the three radii', () => {
  const page = storyComponent('BordersDocument')

  for (const label of ['Hairline', 'Emphasis', 'Heavy']) {
    assert.ok(page.includes(label), `the page shows ${label}`)
  }
  assert.match(page, /<h3 class="rs-card__title">Radius \{radius\.name\}<\/h3>/)
  for (const label of ['borders-override-label', 'borders-consume-label', 'borders-hook-label']) {
    assert.match(
      page,
      new RegExp(
        `<p id="${label}">[\\s\\S]*?<pre tabindex="0" role="region" aria-labelledby="${label}"><code>`,
      ),
      `the ${label} code block is a named focusable region`,
    )
  }
  assert.match(page, /<Grid as="ul" columns=\{3\}>/)
  assert.match(page, /\{#each widths as width \(width\.title\)\}/)
  assert.match(page, /\{#each radii as radius \(radius\.name\)\}/)
  assert.match(page, /aria-hidden="true"/)
  assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)"/, 'no story-only styles or classes')
})

test('the Shadows page lists the three shadows and sets the card shadow hook', () => {
  const page = storyComponent('ShadowsDocument')

  for (const shadow of [
    'Small',
    'Medium',
    'Large',
    '--rs-shadow-sm',
    '--rs-shadow-md',
    '--rs-shadow-lg',
  ]) {
    assert.ok(page.includes(shadow), `the page shows ${shadow}`)
  }
  for (const label of ['shadows-override-label', 'shadows-consume-label', 'shadows-hook-label']) {
    assert.match(
      page,
      new RegExp(
        `<p id="${label}">[\\s\\S]*?<pre tabindex="0" role="region" aria-labelledby="${label}"><code>`,
      ),
      `the ${label} code block is a named focusable region`,
    )
  }
  assert.match(
    page,
    /<Card as="li" style=\{`--rs-card-shadow: var\(--rs-shadow-\$\{shadow\.name\}\);`\}>/,
  )
  assert.match(page, /\{#each shadows as shadow \(shadow\.name\)\}/)
  assert.doesNotMatch(page, /<style[\s>]|class="(?!rs-)"/, 'no story-only styles or classes')
})

test('the Introduction page uses the Svelte package name, logo and a focusable code block', () => {
  const page = storyComponent('IntroductionDocument')
  const logo = read(join(storiesDir, 'assets', 'logo.svg'))

  assert.ok(logo.includes('aria-label="Rocketship"'), 'the shared logo asset is served to the page')
  assert.match(page, /import logoSource from '\.\.\/assets\/logo\.svg\?raw'/)
  assert.ok(
    page.includes(`logoSource.replace(/width="[^"]+" height="32"/, 'width="414" height="64"')`),
    'the logo is inlined at page-heading size',
  )
  assert.match(page, /<h1>\{@html logo\}<\/h1>/)
  assert.match(page, /@labcat2020\/rocketship-svelte/)
  assert.match(
    page,
    /const installCode = `pnpm add @labcat2020\/rocketship-svelte @labcat2020\/rocketship\npnpm add -D sass`/,
    'Install adds sass, as the README does',
  )
  assert.match(
    page,
    /The components are written in SCSS, so your app needs <code>sass<\/code>\./,
    'the page says why sass is needed',
  )
  assert.match(
    page,
    /<p id="svelte-config-label">[\s\S]*?Turn on the SCSS preprocessor in <code>svelte\.config\.js<\/code>[\s\S]*?<pre tabindex="0" role="region" aria-labelledby="svelte-config-label"><code>\{svelteConfigCode\}<\/code><\/pre>/,
    'the svelte.config.js code block is a named focusable region',
  )
  assert.match(
    page,
    /const svelteConfigCode = `import \{ vitePreprocess \} from '@sveltejs\/vite-plugin-svelte'\n\nexport default \{ preprocess: vitePreprocess\(\) \}`/,
    'the svelte.config.js snippet turns on vitePreprocess',
  )
  assert.match(
    page,
    /<pre\s+tabindex="0"\s+role="region"\s+aria-labelledby="install-heading"><code>\{installCode\}<\/code><\/pre>/,
  )
  assert.match(
    page,
    /<pre tabindex="0" role="region" aria-labelledby="usage-heading"><code>\{usageCode\}<\/code><\/pre>/,
  )
})

test('the Themes page lists the import, the token, mode and hook snippets with named regions', () => {
  const page = storyComponent('ThemesDocument')

  for (const id of [
    'import-heading',
    'no-theme-heading',
    'tokens-heading',
    'modes-heading',
    'hooks-heading',
  ]) {
    assert.match(
      page,
      new RegExp(`<pre\\s+tabindex="0"\\s+role="region"\\s+aria-labelledby="${id}"`),
      `the ${id} code block is a named region`,
    )
  }
  assert.match(page, /import '@labcat2020\/rocketship\/styles'/)
  assert.match(page, /color-scheme: light dark;/)
  assert.match(page, /--rs-color-accent: #2ec4b6;/)
  assert.match(page, /color-scheme: dark;/)
  assert.match(page, /--rs-button-border-radius: var\(--rs-radius-sm\);/)
})

/** The top-level group names of a sort order, without their nested lists. */
const groupNames = (order) => order.filter((entry) => typeof entry === 'string')

/** The component names listed under a group, without their nested story lists. */
const componentNames = (order, group) => {
  const next = order[order.indexOf(group) + 1]
  return Array.isArray(next) ? groupNames(next) : []
}

/** The entries of `list` that `other` also has, in the order `list` gives them. */
const shared = (list, other) => list.filter((entry) => other.includes(entry))

// The wrappers lead Forms/. Astro's own order for these three is not compared.
const wrappers = ['Label', 'Field', 'Fieldset']

test('the Svelte host sorts its groups and shared components as the Astro host does', () => {
  const svelte = readSortOrder(sveltePreview)
  const astro = readSortOrder(astroPreview)

  assert.deepEqual(groupNames(svelte), [
    'Introduction',
    'Foundations',
    'Base',
    'Forms',
    'Components',
  ])
  assert.deepEqual(
    shared(groupNames(svelte), groupNames(astro)),
    shared(groupNames(astro), groupNames(svelte)),
    'the groups sort in the Astro order (decisions 147, 149)',
  )

  for (const group of groupNames(svelte)) {
    const ours = componentNames(svelte, group).filter((name) => !wrappers.includes(name))
    const theirs = componentNames(astro, group)
    assert.deepEqual(
      shared(ours, theirs),
      shared(theirs, ours),
      `${group}/ components sort in the Astro order`,
    )
  }
})

test('the Svelte Forms/ order is the wrappers, then the controls with Radio Group after Radio', () => {
  assert.deepEqual(componentNames(readSortOrder(sveltePreview), 'Forms'), [
    ...wrappers,
    'Input',
    'Textarea',
    'Select',
    'Combobox',
    'Checkbox',
    'Radio',
    'Radio Group',
    'File Input',
    'Range Input',
  ])
})

test('the Stack stories share the Base/Stack title with one story per gap aspect', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Stack.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Stack.gaps.stories.ts', 'Stack.stories.ts'])

  for (const file of files) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Stack'/, `${file} keeps the Base/Stack title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
  }

  assert.match(
    read(join(storiesDir, 'Stack.stories.ts')),
    /export const Default: Story =/,
    'the single-example Stack story exports Default',
  )
  assert.match(
    read(join(storiesDir, 'Stack.gaps.stories.ts')),
    /export const Gaps: Story =/,
    'the comparison Stack story exports Gaps',
  )
})

test('the File Input and Range Input stories mirror the Astro Default stories', () => {
  for (const [component, file, fixture, title] of [
    ['FileInput', 'FileInput.stories.ts', 'FileInputDefault.svelte', 'Forms/File Input'],
    ['RangeInput', 'RangeInput.stories.ts', 'RangeInputDefault.svelte', 'Forms/Range Input'],
  ]) {
    const files = readdirSync(storiesDir).filter((name) =>
      new RegExp(`^${component}.*\\.stories\\.ts$`).test(name),
    )
    assert.deepEqual(files, [file], `${component} has one story file, as the Astro original does`)

    const story = read(join(storiesDir, file))
    assert.match(story, new RegExp(`title:\\s*'${title}'`), `${file} keeps the Astro title`)
    assert.match(story, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(story, /export const Default: Story =/, `${file} exports Default, as Astro does`)
    assert.match(
      story,
      new RegExp(`from '\\./components/${fixture}'`),
      `${file} renders the fixture in the stories folder`,
    )
  }
})

test('the File Input example shows a hint, an error and a disabled field', () => {
  const states = read(join(storiesDir, 'components', 'FileInputDefaultExample.svelte'))

  assert.match(states, /<Stack gap="large">/, 'consecutive Fields go in a large Stack')
  assert.match(
    states,
    /Fields marked \* are required\./,
    'a story with a required asterisk explains it once',
  )
  assert.ok(
    (states.match(/<Field\b/g) ?? []).length === 3,
    'the story shows three fields: hint, error and disabled',
  )
  assert.match(states, /<FileInput\b/, 'the story renders the reviewed FileInput component')
  assert.match(
    states,
    /accept="application\/pdf"\s+multiple/,
    'the hint explains the real restriction',
  )
  assert.match(
    states,
    /PDF only\. You can attach several files\./,
    'the hint states what the control allows',
  )
  assert.match(
    states,
    /aria-describedby="file-certificate-error"/,
    'the control points at its own error text',
  )
  assert.match(states, /Add a \.pem certificate/, 'the error shows a rule accept cannot express')
  assert.match(states, /\bdisabled\b/, 'the story shows a disabled field')
  assert.doesNotMatch(
    states,
    /<FileInput[^>]*\bvalue=/,
    'a file input has no value; the FileList is the value',
  )
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'FileInputDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Range Input example shows min/max, a step, an error and a disabled field', () => {
  const states = read(join(storiesDir, 'components', 'RangeInputDefaultExample.svelte'))

  assert.match(states, /<Stack gap="large">/, 'consecutive Fields go in a large Stack')
  assert.ok(
    (states.match(/<Field\b/g) ?? []).length === 3,
    'the story shows three fields: hint, error and disabled',
  )
  assert.match(states, /<RangeInput\b/, 'the story renders the reviewed RangeInput component')
  assert.match(states, /min=\{1\}\s+max=\{8\}/, 'the story binds the slider to a real range')
  assert.match(
    states,
    /step=\{25\}/,
    'the story shows a step, in place of ticks a styled range cannot draw',
  )
  assert.match(states, /\bvalue=\{4\}/, 'the story shows a starting value')
  assert.doesNotMatch(states, /<datalist\b/, 'a styled range draws no ticks, so no dead markup')
  assert.match(
    states,
    /You need approval to go above 50%/,
    'the error shows a rule min and max cannot encode',
  )
  assert.match(states, /\bdisabled\b/, 'the story shows a disabled field')
  assert.ok(
    !/<style[\s>]/.test(states) && !/class="(?!rs-)/.test(states),
    'RangeInputDefaultExample must not carry story-only styles or non-Rocketship classes',
  )
})

test('the Typography stories mirror the Astro files: the Default docs page and the Prose specimen', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Typography.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Typography.prose.stories.ts', 'Typography.stories.ts'])

  for (const [file, exportName, component] of [
    ['Typography.stories.ts', 'Default', 'TypographyDefault'],
    ['Typography.prose.stories.ts', 'Prose', 'TypographyProse'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Typography'/, `${file} keeps the Astro title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.match(source, new RegExp(`from '\\./components/${component}\\.svelte'`))
    assert.match(source, new RegExp(`export const ${exportName}: Story =`))
    assert.equal((source.match(/export const /g) ?? []).length, 1, `${file} exports one story`)
  }
})

test('the Typography docs page prints the source of the example it renders', () => {
  const page = read(join(storiesDir, 'components', 'TypographyDefault.svelte'))

  assert.match(page, /import TypographyDefaultExample from '\.\/TypographyDefaultExample\.svelte'/)
  assert.match(page, /from '\.\/TypographyDefaultExample\.svelte\?raw'/)
  assert.match(page, /<TypographyDefaultExample \/>/)
  assert.match(page, /role="region"\s+aria-labelledby="usage-heading"/)
  for (const caption of ['props-caption', 'hooks-caption']) {
    assert.match(
      page,
      new RegExp(`<Scroll tabindex="0" role="region" aria-labelledby="${caption}">`),
      'API tables overflow a phone, so each sits in a named Scroll',
    )
    assert.match(page, new RegExp(`<span id="${caption}">`))
  }
})

test('the Prose story makes its scrolling code block a focusable, named region', () => {
  const prose = read(join(storiesDir, 'components', 'TypographyProse.svelte'))

  assert.match(prose, /<pre tabindex="0" role="region" aria-labelledby="request-shape-label">/)
  assert.match(prose, /<p id="request-shape-label">/)
})

test('the Button stories mirror the Astro files: a Default docs page and a Sizes aspect', () => {
  const files = readdirSync(storiesDir).filter((name) => /^Button.*\.stories\.ts$/.test(name))
  assert.deepEqual(files.sort(), ['Button.sizes.stories.ts', 'Button.stories.ts'])

  for (const [file, exportName, component] of [
    ['Button.stories.ts', 'Default', 'ButtonDefault'],
    ['Button.sizes.stories.ts', 'Sizes', 'ButtonSizes'],
  ]) {
    const source = read(join(storiesDir, file))
    assert.match(source, /title:\s*'Base\/Button'/, `${file} keeps the Base/Button title`)
    assert.match(source, /a11y:\s*\{\s*disable:\s*false\s*\}/, `${file} must enable a11y`)
    assert.ok(
      source.includes(`import ${component} from './components/${component}.svelte'`),
      `${file} must render ${component}`,
    )
    assert.deepEqual(
      [...source.matchAll(/export const (\w+)/g)].map((match) => match[1]),
      [exportName],
      `${file} shows one aspect, so it exports ${exportName} only`,
    )
  }
})

test('the Button docs page shows its example, the example source and the API tables', () => {
  const page = read(join(storiesDir, 'components', 'ButtonDefault.svelte'))
  const example = read(join(storiesDir, 'components', 'ButtonDefaultExample.svelte'))

  assert.match(page, /<ButtonDefaultExample \/>/, 'the example renders live')
  assert.match(
    page,
    /import exampleSource from '\.\/ButtonDefaultExample\.svelte\?raw'/,
    'Usage shows the exact source that renders',
  )
  assert.equal((page.match(/<Scroll\b/g) ?? []).length, 2, 'each API table sits in a Scroll')
  for (const caption of ['props-caption', 'hooks-caption']) {
    assert.ok(page.includes(`aria-labelledby="${caption}"`), `${caption} names its region`)
    assert.ok(page.includes(`id="${caption}"`), `${caption} is written on the caption`)
  }

  assert.match(example, /variant="danger"/, 'the example shows the danger variant')
  assert.match(example, /<Button disabled>/, 'the example shows a disabled button')
  assert.match(example, /href="[^"]+" disabled/, 'the example shows a disabled link')
  assert.doesNotMatch(example, /\bas=/, 'href alone makes a link')
})

test('the Button Sizes story shows every variant at the three fixed sizes', () => {
  const sizes = read(join(storiesDir, 'components', 'ButtonSizes.svelte'))

  assert.match(sizes, /<Container size="content" padded>/, 'one content Container')
  for (const size of ['small', 'medium', 'large']) {
    assert.ok(sizes.includes(`size: '${size}' as const`), `the story shows ${size}`)
  }
  for (const variant of ['secondary', 'ghost', 'danger']) {
    assert.ok(sizes.includes(`variant="${variant}"`), `each size shows ${variant}`)
  }
})
