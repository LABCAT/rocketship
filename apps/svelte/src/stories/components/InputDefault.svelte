<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import InputDefaultExample from './InputDefaultExample.svelte'
  import exampleSource from './InputDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'type',
      type: "'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel'",
      default: "'text'",
      description:
        'HTML attribute, limited to the text types. Other types have their own components.',
    },
    {
      name: 'value',
      type: 'string | number',
      default: '—',
      description: 'The field’s text. Use bind:value to keep a variable in step with it.',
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
    { name: '--rs-input-bg', default: '--rs-color-surface' },
    { name: '--rs-input-color', default: '--rs-color-fg' },
    { name: '--rs-input-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-input-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-input-padding-block', default: '--rs-space-2' },
    { name: '--rs-input-padding-inline', default: '--rs-space-3' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Input</h1>
      <p>
        An input is for one line of text, like a name or an email address. Put it in a Field with a
        Label. To show an error, add <code>aria-invalid="true"</code> and set <code
          >aria-describedby</code
        > to the error message’s id.
      </p>
    </Typography>

    <InputDefaultExample />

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
