<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import logoSource from '../assets/logo.svg?raw'

  // Inline so the wordmark's currentColor follows light and dark mode; sized up for the page heading.
  const logo = logoSource.replace(/width="[^"]+" height="32"/, 'width="414" height="64"')

  const installCode = `pnpm add @labcat2020/rocketship-svelte @labcat2020/rocketship
pnpm add -D sass`

  const svelteConfigCode = `import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default { preprocess: vitePreprocess() }`

  const svelteKitConfigCode = `import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default { plugins: [sveltekit({ preprocess: vitePreprocess() })] }`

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
      aria-labelledby="install-heading"><code>{installCode}</code></pre>
    <p>The components are written in SCSS, so your app needs <code>sass</code>.</p>

    <h2 id="usage-heading">Usage</h2>
    <p id="svelte-config-label">
      Turn on the SCSS preprocessor in <code>svelte.config.js</code>, because the components carry
      SCSS style blocks:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="svelte-config-label"><code>{svelteConfigCode}</code></pre>
    <p id="sveltekit-config-label">
      SvelteKit 3 does not allow a <code>svelte.config.js</code> file. Set the preprocessor in
      <code>vite.config.js</code> instead, next to any options you already pass to
      <code>sveltekit()</code>. Then import the styles in your root <code>+layout.svelte</code>.
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre
      tabindex="0"
      role="region"
      aria-labelledby="sveltekit-config-label"><code>{svelteKitConfigCode}</code></pre>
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
