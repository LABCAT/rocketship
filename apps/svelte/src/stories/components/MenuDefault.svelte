<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import MenuDefaultExample from './MenuDefaultExample.svelte'
  import exampleSource from './MenuDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'button',
      type: 'MenuButtonProps',
      default: '{}',
      description:
        'Attributes for the button that opens the menu, such as variant, size, disabled, aria-label and onclick.',
    },
    {
      name: 'id',
      type: 'string',
      default: 'generated',
      description: 'HTML attribute. The id of the menu panel.',
    },
    {
      name: 'aria-label',
      type: 'string',
      default: '—',
      description: 'HTML attribute. Names the menu. Without it, the menu takes the button’s name.',
    },
    {
      name: 'class',
      type: 'string',
      default: '—',
      description: 'Added to the menu panel, along with any other attribute you set.',
    },
  ]

  const snippets = [
    {
      name: 'trigger',
      description: 'What the button shows. For an icon, give the button an aria-label.',
    },
    { name: 'children', description: 'The menu items.' },
  ]

  const classes = [
    {
      name: 'rs-menu__item',
      description:
        'A link or a button in the menu. Add role="menuitem" and tabindex="-1" to it, and type="button" to a button.',
    },
  ]

  const hooks = [
    { name: '--rs-menu-min-inline-size', default: '200px' },
    { name: '--rs-menu-padding', default: '--rs-space-2' },
    { name: '--rs-menu-gap', default: '--rs-space-1' },
    { name: '--rs-menu-item-padding-block', default: '--rs-space-2' },
    { name: '--rs-menu-item-padding-inline', default: '--rs-space-3' },
    { name: '--rs-menu-item-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-menu-item-hover-bg', default: '--rs-color-accent at 12%' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Menu</h1>
      <p>
        A menu is a button that opens a short list of links and actions. Choosing one closes the
        menu, and so does pressing Escape or clicking anywhere else.
      </p>
      <p>
        When the menu opens, focus moves to its first item. The up and down arrow keys move between
        items, Home and End jump to the first and last, and Tab leaves the menu and closes it. On a
        closed menu’s button, the down arrow opens it on the first item and the up arrow on the last.
      </p>
    </Typography>

    <MenuDefaultExample />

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
