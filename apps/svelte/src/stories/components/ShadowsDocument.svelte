<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'

  const shadows = [
    { name: 'sm', title: 'Small', description: 'Inputs and cards', token: '--rs-shadow-sm' },
    {
      name: 'md',
      title: 'Medium',
      description: 'Dropdowns, popovers and raised cards',
      token: '--rs-shadow-md',
    },
    {
      name: 'lg',
      title: 'Large',
      description: 'Dialogs and other panels over the page',
      token: '--rs-shadow-lg',
    },
  ]

  const overrideExample = `:root {
  --rs-shadow-md: 0 4px 12px rgb(0 0 0 / 0.2);
}`

  const consumeExample = `.rs-card {
  box-shadow: var(--rs-shadow-md);
}`

  const instanceOverrideExample = `/* your-theme.scss */
:root {
  --rs-card-shadow: var(--rs-shadow-md);
}`
</script>

<Container padded>
  <Typography as="article">
    <h1>Shadows</h1>
    <p id="shadows-override-label">
      Shadows are <code>--rs-shadow-*</code> variables on <code>:root</code>, in three sizes, from a
      light shadow under an input to a deep one under a dialog:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="shadows-override-label"><code>{overrideExample}</code></pre>
    <p id="shadows-consume-label">Components use the variable, never a shadow value:</p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="shadows-consume-label"><code>{consumeExample}</code></pre>
    <p id="shadows-hook-label">
      To change just one component, set one of its CSS hooks instead. Each component’s page lists
      its hooks:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="shadows-hook-label"><code>{instanceOverrideExample}</code></pre>
  </Typography>
</Container>

<Container>
  <Typography as="article">
    <h2>Shadow scale</h2>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    {#each shadows as shadow (shadow.name)}
      <Card as="li" style={`--rs-card-shadow: var(--rs-shadow-${shadow.name});`}>
        <h3 class="rs-card__title">{shadow.title}</h3>
        <p class="rs-card__description">{shadow.description}</p>
        {#snippet meta()}<Typography><code>{shadow.token}</code></Typography>{/snippet}
      </Card>
    {/each}
  </Grid>
</Container>
