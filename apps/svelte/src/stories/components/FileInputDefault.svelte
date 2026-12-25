<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import FileInputDefaultExample from './FileInputDefaultExample.svelte'
  import exampleSource from './FileInputDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'accept',
      type: 'string',
      default: '—',
      description: 'HTML attribute. Limits the files that can be chosen.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. Allows more than one file.',
    },
    {
      name: 'files',
      type: 'FileList | null',
      default: 'null',
      description:
        'The chosen files, as the platform’s FileList. Use bind:files to read the selection, and set it to null to clear it.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description: 'HTML attribute. Shows a red border.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <input>.' },
  ]

  const hooks = [
    { name: '--rs-file-input-bg', default: '--rs-color-surface' },
    { name: '--rs-file-input-color', default: '--rs-color-fg' },
    { name: '--rs-file-input-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-file-input-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-file-input-padding', default: '--rs-space-1' },
    { name: '--rs-file-input-gap', default: '--rs-space-3' },
    { name: '--rs-file-input-button-bg', default: '--rs-color-surface-elevated' },
    { name: '--rs-file-input-button-color', default: '--rs-color-fg' },
    { name: '--rs-file-input-button-border-radius', default: '--rs-radius-pill' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>File Input</h1>
      <p>
        A file input lets people pick files to upload. It’s the browser’s own control with a
        restyled button, so the button text comes from the browser, in the user’s language.
      </p>
    </Typography>

    <FileInputDefaultExample />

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
