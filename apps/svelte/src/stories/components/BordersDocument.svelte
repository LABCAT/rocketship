<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'

  const instanceOverrideExample = `/* your-theme.scss */
:root {
  --rs-card-border-radius: 0;
}`

  const radii = [
    { name: 'sm', value: '6px' },
    { name: 'md', value: '10px' },
    { name: 'pill', value: '999px' },
  ]

  const widths = [
    {
      name: '',
      title: 'Hairline',
      description: 'Cards and dividers',
      token: '--rs-border-width-sm',
    },
    {
      name: '-md',
      title: 'Emphasis',
      description: 'Outlined buttons and active states',
      token: '--rs-border-width-md',
    },
    {
      name: '-lg',
      title: 'Heavy',
      description: 'Callouts and strong emphasis',
      token: '--rs-border-width-lg',
    },
  ]

  const overrideExample = `:root {
  --rs-radius-md: 14px;
}`

  const consumeExample = `.rs-card {
  border-radius: var(--rs-radius-md);
}`
</script>

<Container padded>
  <Typography as="article">
    <h1>Borders &amp; Radius</h1>
    <p id="borders-override-label">
      Border thickness comes from the <code>--rs-border-*</code> variables, and rounded corners come
      from <code>--rs-radius-*</code>. Corners come in two sizes, small and medium, plus a pill
      shape with fully rounded ends. To make corners rounder everywhere, set a bigger value:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="borders-override-label"><code>{overrideExample}</code></pre>
    <p id="borders-consume-label">Components use the variable, never a pixel value:</p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="borders-consume-label"><code>{consumeExample}</code></pre>
    <p id="borders-hook-label">
      To change just one component, set one of its CSS hooks instead. Each component’s page lists
      its hooks:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="borders-hook-label"><code>{instanceOverrideExample}</code></pre>
  </Typography>
</Container>

<Container>
  <Typography as="article">
    <h2>Border width</h2>
    <p>Thin by default, and thicker for emphasis.</p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    {#each widths as width (width.title)}
      <Card as="li">
        <div
          style={`height: var(--rs-space-5); background: var(--rs-color-surface-elevated); border: var(--rs-border-width${width.name}) solid var(--rs-color-border);`}
          aria-hidden="true"
        ></div>
        <h3 class="rs-card__title">{width.title}</h3>
        <p class="rs-card__description">{width.description}</p>
        {#snippet meta()}<Typography><code>{width.token}</code></Typography>{/snippet}
      </Card>
    {/each}
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h2>Radius scale</h2>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    {#each radii as radius (radius.name)}
      <Card as="li">
        <div
          style={`width: var(--rs-space-7); height: var(--rs-space-7); background: var(--rs-color-accent); border-radius: var(--rs-radius-${radius.name});`}
          aria-hidden="true"
        ></div>
        <h3 class="rs-card__title">Radius {radius.name}</h3>
        <p class="rs-card__description">{radius.value}</p>
        {#snippet meta()}<Typography><code>--rs-radius-{radius.name}</code></Typography>{/snippet}
      </Card>
    {/each}
  </Grid>
</Container>
