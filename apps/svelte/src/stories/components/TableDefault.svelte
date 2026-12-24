<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import TableDefaultExample from './TableDefaultExample.svelte'
  import exampleSource from './TableDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'striped',
      type: 'boolean',
      default: 'false',
      description: 'Shades every other body row.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <table>.' },
  ]

  const snippets = [
    { name: 'caption', description: 'The table’s title. Shown first, as a <caption>.' },
    { name: 'children', description: 'The <thead>, <tbody> and <tfoot>.' },
  ]

  const classes = [
    { name: 'rs-table__column-header', description: 'A column’s <th>.' },
    {
      name: 'rs-table__column-header--numeric',
      description:
        'A <th> over a column of numbers, right-aligned (left-aligned in right-to-left languages).',
    },
    { name: 'rs-table__row-header', description: 'A row’s <th>.' },
    { name: 'rs-table__cell', description: 'A <td>.' },
    {
      name: 'rs-table__cell--numeric',
      description:
        'A <td> holding a number, right-aligned (left-aligned in right-to-left languages), so the digits line up.',
    },
    { name: 'rs-table__body-row', description: 'A <tr> in the <tbody>.' },
    { name: 'rs-table__foot-row', description: 'A <tr> in the <tfoot>: bold, with a line above.' },
  ]

  const hooks = [
    { name: '--rs-table-bg', default: '--rs-color-surface' },
    { name: '--rs-table-color', default: '--rs-color-fg' },
    { name: '--rs-table-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-table-border-color', default: '--rs-color-border' },
    { name: '--rs-table-border-radius', default: '--rs-radius-md' },
    { name: '--rs-table-caption-color', default: '--rs-color-fg' },
    { name: '--rs-table-caption-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-table-head-bg', default: '--rs-color-surface-elevated' },
    { name: '--rs-table-header-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-table-cell-padding-block', default: '--rs-space-2' },
    { name: '--rs-table-cell-padding-inline', default: '--rs-space-3' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Table</h1>
      <p>
        Use a table for data in rows and columns. The Table component adds the <code
          >&lt;table&gt;</code
        > and its caption. Put your rows and cells inside it as normal HTML, and style them with the classes
        in the Element classes table. A wide table won’t scroll by itself, so wrap it in the Scroll component,
        which lets it scroll sideways instead of stretching the page.
      </p>
    </Typography>

    <TableDefaultExample />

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
