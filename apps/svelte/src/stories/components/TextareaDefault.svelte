<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import TextareaDefaultExample from './TextareaDefaultExample.svelte'
  import exampleSource from './TextareaDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'rows',
      type: 'number',
      default: '2',
      description: 'HTML attribute. The starting height in lines.',
    },
    {
      name: 'value',
      type: 'string',
      default: '—',
      description: 'The text in the box. Use bind:value to keep a variable in step with it.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description: 'HTML attribute. Shows a red border.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <textarea>.' },
  ]

  const hooks = [
    { name: '--rs-textarea-bg', default: '--rs-color-surface' },
    { name: '--rs-textarea-color', default: '--rs-color-fg' },
    { name: '--rs-textarea-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-textarea-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-textarea-padding-block', default: '--rs-space-2' },
    { name: '--rs-textarea-padding-inline', default: '--rs-space-3' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Textarea</h1>
      <p>
        A textarea is for text that runs over several lines, like a message. People can drag its
        corner to make it taller. Set <code>value</code> to give it a starting value. Put it in a Field
        with a Label.
      </p>
    </Typography>

    <TextareaDefaultExample />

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
