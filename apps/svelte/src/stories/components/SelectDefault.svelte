<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import SelectDefaultExample from './SelectDefaultExample.svelte'
  import exampleSource from './SelectDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. Shows a list box with no arrow.',
    },
    {
      name: 'size',
      type: 'number',
      default: '1',
      description: 'HTML attribute. Above 1, also shows a list box with no arrow.',
    },
    {
      name: 'value',
      type: 'string | string[]',
      default: '—',
      description:
        'The chosen value, or an array of values when multiple is set. Use bind:value to keep a variable in step with it.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description: 'HTML attribute. Shows a red border.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <select>.' },
  ]

  const hooks = [
    { name: '--rs-select-bg', default: '--rs-color-surface' },
    { name: '--rs-select-color', default: '--rs-color-fg' },
    { name: '--rs-select-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-select-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-select-padding-block', default: '--rs-space-2' },
    { name: '--rs-select-padding-inline', default: '--rs-space-3' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Select</h1>
      <p>
        A select is a dropdown for picking one option from a list. Rocketship styles the closed box.
        When it opens, the browser shows its own list of options. Put it in a Field with a Label.
      </p>
    </Typography>

    <SelectDefaultExample />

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
