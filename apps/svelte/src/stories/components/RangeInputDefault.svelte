<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import RangeInputDefaultExample from './RangeInputDefaultExample.svelte'
  import exampleSource from './RangeInputDefaultExample.svelte?raw'

  const attributes = [
    { name: 'min', type: 'number', default: '0', description: 'HTML attribute. The lowest value.' },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'HTML attribute. The highest value.',
    },
    {
      name: 'step',
      type: 'number',
      default: '1',
      description: 'HTML attribute. The gap between values.',
    },
    {
      name: 'value',
      type: 'number',
      default: '—',
      description:
        'The chosen number. Use bind:value to keep a variable in step with it.',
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
    { name: '--rs-range-input-thumb-size', default: '24px' },
    { name: '--rs-range-input-thumb-bg', default: '--rs-color-surface' },
    { name: '--rs-range-input-thumb-border-width', default: '--rs-border-width-md' },
    { name: '--rs-range-input-track-height', default: '4px' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Range Input</h1>
      <p>
        A range input lets people pick a number by dragging a handle along a track. It doesn’t show
        the number, so show it next to the slider yourself if people need to see it.
      </p>
    </Typography>

    <RangeInputDefaultExample />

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
