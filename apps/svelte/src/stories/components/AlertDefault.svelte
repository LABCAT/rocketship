<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import AlertDefaultExample from './AlertDefaultExample.svelte'
  import exampleSource from './AlertDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'variant',
      type: "'info' | 'success' | 'warning' | 'error'",
      default: "'info'",
      description: 'How it looks. It doesn’t change what screen readers announce.',
    },
    {
      name: 'role',
      type: "'alert' | 'status' | 'note'",
      default: '—',
      description:
        'HTML attribute. Use alert for an error that appears on the page, and status for a message like “Saved”.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <div>.' },
  ]

  const classes = [
    { name: 'rs-alert__title', description: 'The heading. Pick the level that fits your page.' },
    { name: 'rs-alert__description', description: 'Body text.' },
  ]

  const hooks = [
    { name: '--rs-alert-gap', default: '--rs-space-2' },
    { name: '--rs-alert-padding-block', default: '--rs-space-4' },
    { name: '--rs-alert-padding-inline', default: '--rs-space-5' },
    { name: '--rs-alert-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-alert-accent-width', default: '--rs-border-width-lg' },
    { name: '--rs-alert-border-radius', default: '--rs-radius-md' },
    { name: '--rs-alert-title-font-weight', default: '--rs-font-weight-semibold' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Alert</h1>
      <p>
        An alert is a short message that stands out on the page, like a success note or a warning.
        Screen readers don’t notice an alert that’s added after the page loads. Add a role so they
        read it out: <code>role="status"</code> for a message like “Saved”, or
        <code>role="alert"</code> for an error.
      </p>
    </Typography>

    <AlertDefaultExample />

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
