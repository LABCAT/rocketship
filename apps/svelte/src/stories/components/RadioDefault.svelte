<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import RadioDefaultExample from './RadioDefaultExample.svelte'
  import exampleSource from './RadioDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'name',
      type: 'string',
      default: '—',
      description: 'HTML attribute. Radios with the same name form one group.',
    },
    {
      name: 'value',
      type: 'string | number',
      default: '—',
      description: 'The value this radio stands for inside a bound group.',
    },
    {
      name: 'group',
      type: 'string | number',
      default: '—',
      description:
        'The chosen value of the set. Bind the same variable with bind:group on every radio in the set, and give each one a value.',
    },
    {
      name: 'checked',
      type: 'boolean',
      default: 'false',
      description:
        'Whether the radio is chosen, when it is not part of a bound group. Use bind:checked to keep a variable in step with it.',
    },
    {
      name: 'aria-invalid',
      type: "boolean | 'true'",
      default: 'false',
      description: 'HTML attribute. Shows a red border. Set it on every radio in the group.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the <input>.' },
  ]

  const hooks = [
    { name: '--rs-radio-size', default: '24px' },
    { name: '--rs-radio-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-radio-border-radius', default: '--rs-radius-pill' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Radio</h1>
      <p>
        Radios let people pick one option from a group. Put the group in a Fieldset, with the
        question as its title. Put each radio before its label, in a Field with the
        <code>inline</code> attribute.
      </p>
    </Typography>

    <RadioDefaultExample />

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
