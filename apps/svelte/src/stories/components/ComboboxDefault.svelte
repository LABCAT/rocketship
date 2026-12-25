<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import ComboboxDefaultExample from './ComboboxDefaultExample.svelte'
  import exampleSource from './ComboboxDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'options',
      type: 'ComboboxOption[]',
      default: '[]',
      description: 'The choices, each a value and a label, with an optional disabled.',
    },
    {
      name: 'value',
      type: 'string',
      default: '—',
      description: 'The chosen option’s value. Use bind:value to keep a variable in step with it.',
    },
    {
      name: 'emptyText',
      type: 'string',
      default: "'No matches'",
      description: 'Shown, and read aloud, when nothing matches.',
    },
    {
      name: 'resultsText',
      type: '(count: number) => string',
      default: "'1 result', '2 results'",
      description: 'What screen readers hear about the number of matches.',
    },
    {
      name: 'name',
      type: 'string',
      default: '—',
      description: 'HTML attribute. A form submits the chosen value, not the label, under it.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. The form cannot be submitted until an option is chosen.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'HTML attribute. The field cannot be used, and submits nothing.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description: 'HTML attribute. Shows a red border.',
    },
    {
      name: 'class',
      type: 'string',
      default: '—',
      description: 'Added to the text field, along with any other attribute you set.',
    },
  ]

  const hooks = [
    { name: '--rs-combobox-padding', default: '--rs-space-2' },
    { name: '--rs-combobox-max-block-size', default: 'min(300px, 40dvh)' },
    { name: '--rs-combobox-option-padding-block', default: '--rs-space-2' },
    { name: '--rs-combobox-option-padding-inline', default: '--rs-space-3' },
    { name: '--rs-combobox-option-border-radius', default: '--rs-radius-sm' },
    { name: '--rs-combobox-option-active-bg', default: '--rs-color-accent at 12%' },
    { name: '--rs-combobox-empty-color', default: '--rs-color-muted' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Combobox</h1>
      <p>
        A combobox is a text field that filters a list as you type, for picking one option from too
        many to scroll through. Put it in a Field with a Label.
      </p>
      <p>
        The up and down arrow keys move through the list, Enter picks an option and Escape closes the
        list. Matching ignores capitals, accents and the style of apostrophes. Only a listed option can be chosen: leave the
        field with anything else and the last choice comes back. Clearing the field clears the value.
      </p>
      <p>
        The field takes its look from Input, so the <code>--rs-input-*</code> hooks style it too.
      </p>
    </Typography>

    <ComboboxDefaultExample />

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
