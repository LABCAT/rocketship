<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import PopoverDefaultExample from './PopoverDefaultExample.svelte'
  import exampleSource from './PopoverDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'id',
      type: 'string',
      default: '—',
      description: 'HTML attribute. Set the button’s popovertarget to its id.',
    },
    {
      name: 'popover',
      type: "'auto' | 'manual' | 'hint'",
      default: "'auto'",
      description: 'HTML attribute. Set it to manual so only its button closes it.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <div>.' },
  ]

  const classes = [
    { name: 'rs-popover__title', description: 'The heading. Pick the level that fits your page.' },
    { name: 'rs-popover__description', description: 'Body text.' },
  ]

  const hooks = [
    { name: '--rs-popover-max-inline-size', default: '320px' },
    { name: '--rs-popover-offset', default: '--rs-space-2' },
    { name: '--rs-popover-bg', default: '--rs-color-surface-elevated' },
    { name: '--rs-popover-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-popover-border-color', default: '--rs-color-border' },
    { name: '--rs-popover-border-radius', default: '--rs-radius-md' },
    { name: '--rs-popover-shadow', default: '--rs-shadow-md' },
    { name: '--rs-popover-padding', default: '--rs-space-4' },
    { name: '--rs-popover-gap', default: '--rs-space-2' },
    { name: '--rs-popover-title-font-weight', default: '--rs-font-weight-semibold' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Popover</h1>
      <p>
        A popover is a small panel that opens over the page when someone presses its button. It
        closes when they press the Escape key or click anywhere else. It uses the HTML
        <code>popover</code> attribute, so there’s no script. In browsers that support it, the panel
        sits right under its button. In others, it shows in the middle of the screen.
      </p>
    </Typography>

    <PopoverDefaultExample />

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
