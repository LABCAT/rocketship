<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import ScrollDefaultExample from './ScrollDefaultExample.svelte'
  import exampleSource from './ScrollDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'vertical',
      type: 'boolean',
      default: 'false',
      description: 'Also scrolls up and down, once it reaches the height in its CSS hook.',
    },
    {
      name: 'tabindex',
      type: "'0'",
      default: '—',
      description: 'HTML attribute. Set it to 0 so keyboard users can tab to it and scroll.',
    },
    {
      name: 'role',
      type: "'region'",
      default: '—',
      description:
        'HTML attribute. Set it to region so screen readers list it as a section of the page.',
    },
    {
      name: 'aria-labelledby',
      type: 'string',
      default: '—',
      description:
        'HTML attribute. The id of a heading or the table’s caption, which names the region.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const hooks = [{ name: '--rs-scroll-max-block-size', default: '70dvh' }]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Scroll</h1>
      <p>
        The Scroll component lets wide content, like a big table, scroll sideways instead of
        stretching the page. Add <code>vertical</code> and it also scrolls up and down once it’s taller
        than 70% of the screen. Add <code>tabindex="0"</code> so keyboard users can tab to it and scroll
        with the arrow keys. Add an <code>aria-label</code> or <code>aria-labelledby</code> so screen
        readers can say what’s in it.
      </p>
    </Typography>

    <ScrollDefaultExample />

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
