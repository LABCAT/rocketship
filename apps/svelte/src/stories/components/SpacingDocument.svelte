<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'

  const spaces = [
    { name: '1', value: '4px' },
    { name: '2', value: '8px' },
    { name: '3', value: '12px' },
    { name: '4', value: '16px' },
    { name: '5', value: '20px' },
    { name: '6', value: '24px' },
    { name: '7', value: '32px' },
    { name: '8', value: '40px' },
  ]

  const overrideExample = `:root {
  --rs-space-4: 18px;
}`

  const consumeExample = `.rs-card__body {
  padding: var(--rs-space-4);
}`

  const instanceOverrideExample = `/* your-theme.scss */
:root {
  --rs-card-body-padding: var(--rs-space-6);
}`
</script>

<Container padded>
  <Typography as="article">
    <h1>Spacing</h1>
    <p id="spacing-override-label">
      Spacing is a set of <code>--rs-space-*</code> variables on <code>:root</code>, from 4px to
      40px. Every gap and padding in the library uses them, so changing one changes every component
      that uses it:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="spacing-override-label"><code>{overrideExample}</code></pre>
    <p id="spacing-consume-label">Components use the variable, never a pixel value:</p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="spacing-consume-label"><code>{consumeExample}</code></pre>
    <p id="spacing-hook-label">
      To change just one component, set one of its CSS hooks instead. Each component’s page lists
      its hooks:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="spacing-hook-label"><code>{instanceOverrideExample}</code></pre>
  </Typography>
</Container>

<Container>
  <Typography as="article">
    <h2>Scale</h2>
    <p>Each bar is exactly as wide as its value.</p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={2}>
    {#each spaces as space (space.name)}
      <Card as="li">
        <div
          style={`width: var(--rs-space-${space.name}); background: var(--rs-color-accent); border-radius: var(--rs-radius-sm); height: var(--rs-space-3); margin-block-end: var(--rs-space-2);`}
          aria-hidden="true"
        ></div>
        <h3 class="rs-card__title">Space {space.name}</h3>
        <p class="rs-card__description">{space.value}</p>
        {#snippet meta()}<Typography><code>--rs-space-{space.name}</code></Typography>{/snippet}
      </Card>
    {/each}
  </Grid>
</Container>
