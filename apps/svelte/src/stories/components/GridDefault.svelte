<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import GridDefaultExample from './GridDefaultExample.svelte'
  import exampleSource from './GridDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'columns',
      type: '2 | 3 | 4',
      default: '2',
      description:
        'How many columns the grid has from 700px wide. Below that, it has two from 500px and one on smaller screens.',
    },
    {
      name: 'as',
      type: "'div' | 'ul' | 'ol'",
      default: "'div'",
      description: 'The root element. Use ul or ol for a list, and make each child an <li>.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const hooks = [{ name: '--rs-grid-gap', default: '--rs-space-4' }]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Grid</h1>
      <p>
        A grid lays out cards or other content in equal columns: one on small screens, two from
        500px wide, and three or four from 700px. It goes by the width of its container, not the
        screen, so put it inside the Container component. Without one, it stays at one column.
      </p>
    </Typography>

    <GridDefaultExample />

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
