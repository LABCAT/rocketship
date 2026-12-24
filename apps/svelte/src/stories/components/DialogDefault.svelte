<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import DialogDefaultExample from './DialogDefaultExample.svelte'
  import exampleSource from './DialogDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'role',
      type: "'alertdialog'",
      default: '—',
      description:
        'Set it to alertdialog for a confirmation, like “Delete this project?”. Leave it off for any other dialog.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <dialog>.' },
  ]

  const classes = [
    {
      name: 'rs-dialog__title',
      description: 'The heading. Set the dialog’s aria-labelledby to its id.',
    },
    {
      name: 'rs-dialog__description',
      description: 'Body text. Set the dialog’s aria-describedby to its id.',
    },
    {
      name: 'rs-dialog__actions',
      description: 'A row of buttons aligned to the end, usually on the <form method="dialog">.',
    },
    {
      name: 'rs-dialog__close',
      description:
        'An empty <button> that shows an X in the corner. Add an aria-label, command="close" and commandfor.',
    },
  ]

  const hooks = [
    { name: '--rs-dialog-inline-size', default: '560px' },
    { name: '--rs-dialog-bg', default: '--rs-color-surface' },
    { name: '--rs-dialog-backdrop', default: '--rs-color-backdrop' },
    { name: '--rs-dialog-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-dialog-border-color', default: '--rs-color-border' },
    { name: '--rs-dialog-border-radius', default: '--rs-radius-md' },
    { name: '--rs-dialog-padding', default: '--rs-space-6' },
    { name: '--rs-dialog-gap', default: '--rs-space-4' },
    { name: '--rs-dialog-title-font-size', default: '--rs-font-size-lg' },
    { name: '--rs-dialog-title-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-dialog-close-color', default: '--rs-color-muted' },
    { name: '--rs-dialog-actions-gap', default: '--rs-space-3' },
    { name: '--rs-dialog-transition-duration', default: '--rs-transition-fast' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Dialog</h1>
      <p>
        A dialog is a panel that opens over the page and blocks the rest of it until it’s closed.
        It’s built on the browser’s own <code>&lt;dialog&gt;</code> element, so focus moves into it and
        pressing Escape closes it, without you writing any JavaScript.
      </p>
      <p>
        To open the dialog from a button, add <code>command="show-modal"</code> and
        <code>commandfor="your-dialog-id"</code> to that button. To close it, put its buttons inside a
        <code>&lt;form method="dialog"&gt;</code>. Clicking any of them closes the dialog.
      </p>
      <p>
        It’s best to put the Cancel button first, because the browser focuses the first button when
        the dialog opens. That way, if someone presses Enter on a “Delete this project?” dialog
        without reading it, they cancel instead of deleting.
      </p>
    </Typography>

    <DialogDefaultExample />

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
