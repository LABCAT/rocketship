<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import CheckboxDefaultExample from './CheckboxDefaultExample.svelte'
  import exampleSource from './CheckboxDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'checked',
      type: 'boolean',
      default: 'false',
      description: 'Whether the box is ticked. Use bind:checked to keep a variable in step with it.',
    },
    {
      name: 'value',
      type: 'string | number',
      default: '—',
      description: 'The value this box stands for inside a bound group.',
    },
    {
      name: 'group',
      type: '(string | number)[]',
      default: '—',
      description:
        'The ticked values of a set. Bind the same array with bind:group on every box in the set, and give each one a value.',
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
    { name: '--rs-checkbox-size', default: '24px' },
    { name: '--rs-checkbox-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-checkbox-border-radius', default: '--rs-radius-sm' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Checkbox</h1>
      <p>
        A checkbox turns one option on or off. Put it before its label, in a Field with the
        <code>inline</code> attribute, so the two line up. For a group of options, see the Set page.
      </p>
    </Typography>

    <CheckboxDefaultExample />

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
