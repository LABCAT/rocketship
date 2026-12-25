<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import DisclosureDefaultExample from './DisclosureDefaultExample.svelte'
  import exampleSource from './DisclosureDefaultExample.svelte?raw'

  const attributes = [
    { name: 'class', type: 'string', default: '—', description: 'Added to the <details>.' },
    {
      name: 'open',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. Starts it open.',
    },
    {
      name: 'name',
      type: 'string',
      default: '—',
      description: 'HTML attribute. Disclosures that share a name keep one open at a time.',
    },
  ]

  const snippets = [
    {
      name: 'summary',
      description:
        'The text you click, which stays visible. Shown as the <summary>. Use text or inline elements, not a heading.',
    },
    {
      name: 'children',
      description:
        'The content that shows when it’s open. Use <p class="rs-disclosure__description"> for body text.',
    },
  ]

  const hooks = [
    { name: '--rs-disclosure-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-disclosure-border-color', default: '--rs-color-border' },
    { name: '--rs-disclosure-border-radius', default: '--rs-radius-md' },
    { name: '--rs-disclosure-padding-block', default: '--rs-space-4' },
    { name: '--rs-disclosure-padding-inline', default: '--rs-space-4' },
    { name: '--rs-disclosure-gap', default: '--rs-space-2' },
    { name: '--rs-disclosure-summary-color', default: '--rs-color-fg' },
    { name: '--rs-disclosure-summary-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-disclosure-icon-color', default: '--rs-color-muted' },
    { name: '--rs-disclosure-color', default: '--rs-color-fg' },
    { name: '--rs-disclosure-transition-duration', default: '--rs-transition-medium' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Disclosure</h1>
      <p>
        A disclosure hides extra content until someone clicks to open it, like the answer to a
        question in an FAQ. It’s built on the browser’s own <code>&lt;details&gt;</code> element, so
        it works with a keyboard and screen readers without any JavaScript. For a group where opening
        one closes the others, see the Accordion page.
      </p>
    </Typography>

    <DisclosureDefaultExample />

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
