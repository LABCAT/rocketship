<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import TooltipDefaultExample from './TooltipDefaultExample.svelte'
  import exampleSource from './TooltipDefaultExample.svelte?raw'

  const attributes = [
    { name: 'class', type: 'string', default: '—', description: 'Added to the <span>.' },
  ]

  const classes = [
    {
      name: 'rs-tooltip__content',
      description:
        'The text. Add role="tooltip" and an id, then set aria-describedby on the element it describes to that id. If the tooltip is that element’s only name, use aria-labelledby instead.',
    },
  ]

  const hooks = [
    { name: '--rs-tooltip-max-inline-size', default: '280px' },
    { name: '--rs-tooltip-offset', default: '--rs-space-2' },
    { name: '--rs-tooltip-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-tooltip-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-tooltip-padding-block', default: '--rs-space-1' },
    { name: '--rs-tooltip-padding-inline', default: '--rs-space-2' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Tooltip</h1>
      <p>
        A tooltip is a short label that appears when someone hovers over or tabs to an element, like
        an icon button. Pressing the Escape key hides it. Tooltips only hold plain text. If you need
        a link or a button inside one, use the Popover component instead.
      </p>
    </Typography>

    <TooltipDefaultExample />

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
