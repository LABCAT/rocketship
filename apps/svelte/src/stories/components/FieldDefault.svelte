<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import FieldDefaultExample from './FieldDefaultExample.svelte'
  import exampleSource from './FieldDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'inline',
      type: 'boolean',
      default: 'false',
      description:
        'For the Checkbox and Radio components. Puts the control first, with its label, hint and error beside it.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const classes = [
    { name: 'rs-field__hint', description: 'Help text for the control.' },
    { name: 'rs-field__error', description: 'An error message for the control.' },
  ]

  const hooks = [
    { name: '--rs-field-gap', default: '--rs-space-2' },
    { name: '--rs-field-inline-gap', default: '--rs-space-2' },
    { name: '--rs-field-hint-color', default: '--rs-color-muted' },
    { name: '--rs-field-error-color', default: '--rs-color-danger-text' },
    { name: '--rs-field-error-font-weight', default: '--rs-font-weight-semibold' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Field</h1>
      <p>
        A field holds one form control with its label, hint and error message, and spaces them out.
        Link them up yourself: add <code>for</code> to the label, and <code>aria-describedby</code> to
        the control, set to the id of the hint or error.
      </p>
    </Typography>

    <FieldDefaultExample />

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
