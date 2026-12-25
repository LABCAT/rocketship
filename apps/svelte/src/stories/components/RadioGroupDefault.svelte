<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import RadioGroupDefaultExample from './RadioGroupDefaultExample.svelte'
  import exampleSource from './RadioGroupDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'group',
      type: 'string | number',
      default: '—',
      description:
        'The chosen value. Bind it with bind:group, and each Radio inside needs only a value.',
    },
    {
      name: 'name',
      type: 'string',
      default: 'generated',
      description:
        'HTML attribute. The name every radio in the group shares. One is generated when you leave it out.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. Disables every radio in the group.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description:
        'HTML attribute. Marks every radio in the group invalid, so each shows a red border. A radio can still set its own.',
    },
    {
      name: 'aria-describedby',
      type: 'string',
      default: '—',
      description:
        'HTML attribute. The id of the group’s hint or error, so screen readers announce it on entering the group.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <fieldset>.' },
  ]

  const snippets = [
    { name: 'legend', description: 'The title. Shown first, as a <legend>.' },
    {
      name: 'children',
      description: 'The radios and any group hint or error, spaced evenly.',
    },
  ]

  const classes = [
    {
      name: 'rs-fieldset__hint',
      description: 'Help for the whole group. Set the group’s aria-describedby to its id.',
    },
    {
      name: 'rs-fieldset__error',
      description: 'An error for the whole group, connected the same way.',
    },
  ]

  const hooks = [
    { name: '--rs-fieldset-gap', default: '--rs-space-4' },
    { name: '--rs-fieldset-legend-color', default: '--rs-color-fg' },
    { name: '--rs-fieldset-legend-font-size', default: '--rs-font-size-lg' },
    { name: '--rs-fieldset-legend-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-fieldset-hint-color', default: '--rs-color-muted' },
    { name: '--rs-fieldset-error-color', default: '--rs-color-danger-text' },
    { name: '--rs-fieldset-error-font-weight', default: '--rs-font-weight-semibold' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Radio Group</h1>
      <p>
        A radio group lets people pick one option from a list, and keeps the chosen value for you.
        Bind the group with <code>bind:group</code>, and each <code>Radio</code> inside needs only a
        <code>value</code>. The group gives them a shared name, so the arrow keys move between the
        options.
      </p>
      <p>
        Use <code>RadioGroup</code> when you want the title, shared name, value and error state
        handled together. Use plain <code>Radio</code> with <code>bind:group</code> when the radios
        already sit in a <code>Fieldset</code> you control.
      </p>
      <p>
        RadioGroup renders a <code>Fieldset</code>, so its element classes and CSS hooks are the
        Fieldset’s.
      </p>
    </Typography>

    <RadioGroupDefaultExample />

    <Typography as="article">
      <h2 id="usage-heading">Usage</h2>
      <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre
        tabindex="0"
        role="region"
        aria-labelledby="usage-heading"><code>{exampleSource}</code></pre>
    </Typography>

    <Scroll tabindex="0" role="region" aria-labelledby="props-caption">
      <Table>
        {#snippet caption()}<span id="props-caption">Props and attributes</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Name</th>
            <th class="rs-table__column-header" scope="col">Type</th>
            <th class="rs-table__column-header" scope="col">Default</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each attributes as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell"><code>{row.type}</code></td>
              <td class="rs-table__cell">{row.default}</td>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="snippets-caption">
      <Table>
        {#snippet caption()}<span id="snippets-caption">Snippets</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Name</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each snippets as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="classes-caption">
      <Table>
        {#snippet caption()}<span id="classes-caption">Element classes</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Class</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each classes as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="hooks-caption">
      <Table>
        {#snippet caption()}<span id="hooks-caption">CSS hooks</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Property</th>
            <th class="rs-table__column-header" scope="col">Default</th>
          </tr>
        </thead>
        <tbody>
          {#each hooks as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell"><code>{row.default}</code></td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>
  </Stack>
</Container>
