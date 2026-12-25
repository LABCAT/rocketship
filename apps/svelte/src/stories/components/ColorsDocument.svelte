<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'

  const lightDarkExample = `:root {
  --rs-color-surface: light-dark(#ffffff, #101833);
}`

  const consumeExample = `.rs-card {
  background: var(--rs-color-surface);
}`
</script>

<Container padded>
  <Typography as="article">
    <h1>Colors</h1>
    <p>
      Every colour is a <code>--rs-color-*</code> variable on <code>:root</code>. Change one and
      every component that uses it changes too.
    </p>
    <p id="colors-light-dark-label">
      Each one holds a light and a dark value, and the browser picks the one that matches the user’s
      light or dark setting:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="colors-light-dark-label"><code>{lightDarkExample}</code></pre>
    <p id="colors-consume-label">Components only ever use the variable:</p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="colors-consume-label"><code>{consumeExample}</code></pre>
  </Typography>
</Container>

<Container>
  <Typography as="article">
    <h2>Backgrounds and borders</h2>
    <p>
      Background colours for the page and cards, plus the lines around them. Input borders are
      darker than the other lines, so people can see where to type.
    </p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-bg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Background</h3>
      <p class="rs-card__description">The page itself</p>
      {#snippet meta()}<Typography><code>--rs-color-bg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-surface);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Surface</h3>
      <p class="rs-card__description">Cards and panels</p>
      {#snippet meta()}<Typography><code>--rs-color-surface</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-surface-elevated);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Elevated surface</h3>
      <p class="rs-card__description">Popovers and other raised panels</p>
      {#snippet meta()}<Typography><code>--rs-color-surface-elevated</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-border);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Border</h3>
      <p class="rs-card__description">Dividers and card edges</p>
      {#snippet meta()}<Typography><code>--rs-color-border</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-border-control);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Control border</h3>
      <p class="rs-card__description">Input edges</p>
      {#snippet meta()}<Typography><code>--rs-color-border-control</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-backdrop);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Backdrop</h3>
      <p class="rs-card__description">Dims the page behind a dialog</p>
      {#snippet meta()}<Typography><code>--rs-color-backdrop</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h2>Text</h2>
    <p>Colours for text: a strong one for reading, and a softer one for labels and captions.</p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-fg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Foreground</h3>
      <p class="rs-card__description">Body text</p>
      {#snippet meta()}<Typography><code>--rs-color-fg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-muted);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Muted</h3>
      <p class="rs-card__description">Labels and captions</p>
      {#snippet meta()}<Typography><code>--rs-color-muted</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h2>Interactive</h2>
    <p>
      Colours for buttons, links and the focus outline. The accent is your main brand colour, used
      for primary buttons. Accent contrast is the text on top of it, like a primary button’s label.
    </p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-accent);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Accent</h3>
      <p class="rs-card__description">Primary actions</p>
      {#snippet meta()}<Typography><code>--rs-color-accent</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-accent-contrast);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Accent contrast</h3>
      <p class="rs-card__description">Text on an accent background</p>
      {#snippet meta()}<Typography><code>--rs-color-accent-contrast</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-accent-text);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Accent text</h3>
      <p class="rs-card__description">Accent-coloured text on the page</p>
      {#snippet meta()}<Typography><code>--rs-color-accent-text</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-accent-hover);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Accent hover</h3>
      <p class="rs-card__description">Accent when hovered</p>
      {#snippet meta()}<Typography><code>--rs-color-accent-hover</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-secondary);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Secondary</h3>
      <p class="rs-card__description">Highlights and decoration</p>
      {#snippet meta()}<Typography><code>--rs-color-secondary</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-secondary-contrast);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Secondary contrast</h3>
      <p class="rs-card__description">Text on a secondary background</p>
      {#snippet meta()}<Typography><code>--rs-color-secondary-contrast</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-link);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Link</h3>
      <p class="rs-card__description">Unvisited links</p>
      {#snippet meta()}<Typography><code>--rs-color-link</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-link-hover);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Link hover</h3>
      <p class="rs-card__description">Links when hovered</p>
      {#snippet meta()}<Typography><code>--rs-color-link-hover</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-link-visited);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Link visited</h3>
      <p class="rs-card__description">Visited links</p>
      {#snippet meta()}<Typography><code>--rs-color-link-visited</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-focus-ring);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Focus ring</h3>
      <p class="rs-card__description">The outline on whatever has keyboard focus</p>
      {#snippet meta()}<Typography><code>--rs-color-focus-ring</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h2>Status</h2>
    <p>
      Colours for messages, like an alert saying something worked or went wrong. There are four
      kinds: info, success, warning and danger.
    </p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-accent);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Info accent</h3>
      <p class="rs-card__description">General information</p>
      {#snippet meta()}<Typography><code>--rs-color-accent</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-success-accent);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Success accent</h3>
      <p class="rs-card__description">Something worked</p>
      {#snippet meta()}<Typography><code>--rs-color-success-accent</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-warning-accent);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Warning accent</h3>
      <p class="rs-card__description">Something to watch out for</p>
      {#snippet meta()}<Typography><code>--rs-color-warning-accent</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-danger-accent);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Danger accent</h3>
      <p class="rs-card__description">Something went wrong</p>
      {#snippet meta()}<Typography><code>--rs-color-danger-accent</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h3>Success</h3>
    <p>
      The colours that make up a success message: a pale background and border, and a darker text
      colour that’s easy to read on them.
    </p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-success-bg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Success background</h3>
      <p class="rs-card__description">Message background</p>
      {#snippet meta()}<Typography><code>--rs-color-success-bg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-success-border);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Success border</h3>
      <p class="rs-card__description">Message border</p>
      {#snippet meta()}<Typography><code>--rs-color-success-border</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-success-fg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Success foreground</h3>
      <p class="rs-card__description">Text in the message</p>
      {#snippet meta()}<Typography><code>--rs-color-success-fg</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h3>Warning</h3>
    <p>The same set for warning messages.</p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-warning-bg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Warning background</h3>
      <p class="rs-card__description">Message background</p>
      {#snippet meta()}<Typography><code>--rs-color-warning-bg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-warning-border);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Warning border</h3>
      <p class="rs-card__description">Message border</p>
      {#snippet meta()}<Typography><code>--rs-color-warning-border</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-warning-fg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Warning foreground</h3>
      <p class="rs-card__description">Text in the message</p>
      {#snippet meta()}<Typography><code>--rs-color-warning-fg</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>

<Container>
  <Typography as="article">
    <h3>Danger</h3>
    <p>
      The same set for error messages, plus Danger text for red text straight on the page, like a
      form error.
    </p>
  </Typography>
</Container>
<Container padded>
  <Grid as="ul" columns={3}>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-danger-bg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Danger background</h3>
      <p class="rs-card__description">Message background</p>
      {#snippet meta()}<Typography><code>--rs-color-danger-bg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-danger-border);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Danger border</h3>
      <p class="rs-card__description">Message border</p>
      {#snippet meta()}<Typography><code>--rs-color-danger-border</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-danger-fg);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Danger foreground</h3>
      <p class="rs-card__description">Text in the message</p>
      {#snippet meta()}<Typography><code>--rs-color-danger-fg</code></Typography>{/snippet}
    </Card>
    <Card as="li" style="--rs-card-media-bg: var(--rs-color-danger-text);">
      {#snippet media()}<div class="rs-card__media"></div>{/snippet}
      <h3 class="rs-card__title">Danger text</h3>
      <p class="rs-card__description">Error text on the page</p>
      {#snippet meta()}<Typography><code>--rs-color-danger-text</code></Typography>{/snippet}
    </Card>
  </Grid>
</Container>
