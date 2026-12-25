<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import logoSource from '../assets/logo.svg?raw'

  // Inline so the wordmark's currentColor follows light and dark mode; sized up for the page heading.
  const logo = logoSource.replace(/width="[^"]+" height="32"/, 'width="414" height="64"')

  const usageCode = `<script lang="ts">
  import '@labcat2020/rocketship/styles'
  import Button from '@labcat2020/rocketship-svelte/components/Button'
<\/script>

<Button>Click me</Button>`
</script>

<Container size="content" padded>
  <Typography as="article">
    <h1>{@html logo}</h1>
    <p>
      A CSS-first component library for Svelte. For Astro, use
      <code>@labcat2020/rocketship</code>.
    </p>
    <ul>
      <li>
        Style almost everything with CSS variables, from the global design tokens down to each
        component
      </li>
      <li>Plain BEM classes for anything the variables don’t cover</li>
      <li>Light and dark mode built in</li>
      <li>
        Design tokens in the W3C standard format, so your Figma designs can use the same colours and
        spacing as the code
      </li>
    </ul>

    <h2 id="install-heading">Install</h2>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre
      tabindex="0"
      role="region"
      aria-labelledby="install-heading"><code>pnpm add @labcat2020/rocketship-svelte @labcat2020/rocketship</code></pre>

    <h2 id="usage-heading">Usage</h2>
    <p>Import the styles once in your base layout, then import the components you need:</p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="usage-heading"><code>{usageCode}</code></pre>
    <p>
      Each component’s page has its usage and API. Foundations lists the design tokens, and Using
      Themes shows how to change them.
    </p>
  </Typography>
</Container>
