<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import ButtonDefaultExample from './ButtonDefaultExample.svelte'
  import exampleSource from './ButtonDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'ghost' | 'danger'",
      default: "'primary'",
      description:
        'Primary for the main action, secondary or ghost for the rest, and danger for an action that deletes something or can’t be undone.',
    },
    {
      name: 'size',
      type: "'small' | 'medium' | 'large'",
      default: "'medium'",
      description:
        'Medium is the same height as a text input. Small is shorter, and large has bigger text.',
    },
    {
      name: 'href',
      type: 'string',
      default: '—',
      description: 'Makes it a link that looks like a button. Without it, it’s a <button>.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Disables a button. On a link, it removes the href so the link can’t be used.',
    },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      default: "'button'",
      description: 'HTML attribute. Use submit for a form’s send button.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const hooks = [
    { name: '--rs-button-gap', default: '--rs-space-2' },
    { name: '--rs-button-border-radius', default: '--rs-radius-pill' },
    { name: '--rs-button-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-button-transition-duration', default: '--rs-transition-fast' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Button</h1>
      <p>
        Use a button for an action, like saving a form. Add <code>href</code> and it becomes a link that
        looks like a button. Use one primary button for the main action on a page, secondary or ghost
        buttons for the rest, and danger for an action that deletes something.
      </p>
    </Typography>

    <ButtonDefaultExample />

    <Typography as="article">
      <h2 id="usage-heading">Usage</h2>
      <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" role="region" aria-labelledby="usage-heading"><code>{exampleSource}</code
        ></pre>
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
              <td class="rs-table__cell">
                <code>{row.type}</code>
              </td>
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
              <td class="rs-table__cell">
                <code>{row.default}</code>
              </td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>
  </Stack>
</Container>
