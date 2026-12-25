<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'

  const importCode = `<script lang="ts">
  import '@labcat2020/rocketship/styles'
<\/script>`

  const noThemeCode = `:root {
  color-scheme: light dark;
}`

  const tokensCode = `:root {
  --rs-color-accent: #2ec4b6;
  --rs-color-accent-hover: #5fd4c9;
  --rs-color-accent-text: light-dark(#0f7a70, #2ec4b6);
  --rs-radius-md: 4px;
}`

  const modeCode = `:root {
  color-scheme: dark;
}`

  const hookCode = `.rs-button {
  --rs-button-border-radius: var(--rs-radius-sm);
}`
</script>

<Container size="content" padded>
  <Typography as="article">
    <h1>Using themes</h1>
    <p>
      A theme is a set of CSS variables, called design tokens. They hold the colours, spacing,
      corners and shadows that every Rocketship component uses. Their names start with
      <code>--rs-</code>. Change a token in your own CSS and every component that uses it changes
      too.
    </p>

    <h2 id="import-heading">The default theme</h2>
    <p>
      It’s best to import the theme once, in your base layout, because then every page gets the same
      styles.
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="import-heading"><code>{importCode}</code></pre>
    <p>
      The theme sets every token, and each colour has a light value and a dark value. It also styles
      the page itself, which means the page background, the text colour and the font.
    </p>

    <h2 id="no-theme-heading">Without a theme</h2>
    <p>
      You can skip the theme. Leave out the import and the components look the same, because each
      component carries the default values itself. Dark mode then needs this rule in your own CSS:
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre
      tabindex="0"
      role="region"
      aria-labelledby="no-theme-heading"><code>{noThemeCode}</code></pre>
    <p>
      Rocketship doesn’t style the page without the theme. The page background, text colour and font
      are yours to set.
    </p>

    <h2 id="tokens-heading">Change the tokens</h2>
    <p>
      Set your values on <code>:root</code>, in CSS that loads after Rocketship’s styles. It has to
      load after because when two rules clash, the later one wins.
    </p>
    <p>
      Use <code>light-dark()</code> when a colour needs one value in light mode and another in dark mode.
      The Foundations pages list every token and what it’s for.
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="tokens-heading"><code>{tokensCode}</code></pre>
    <p>
      The accent is your main brand colour. It is set by three tokens: the colour, its hover colour,
      and a version for text on the page. Change all three together so they still match.
    </p>
    <p>
      Then check
      <code>--rs-color-accent-contrast</code>, which is the colour of text on top of the accent,
      such as the label on a primary button. It’s best to make sure that text is still easy to read,
      because a new accent can make the old text colour hard to see.
    </p>

    <h2 id="modes-heading">Light and dark</h2>
    <p>
      By default the page follows the light or dark setting of the person using it. To force one
      mode, set <code>color-scheme</code> on <code>:root</code> in your CSS.
    </p>
    <p>
      It only works on <code>:root</code>. Setting it on one section or in a style attribute won’t
      change that section’s colours.
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="modes-heading"><code>{modeCode}</code></pre>

    <h2 id="hooks-heading">Change one component</h2>
    <p>
      Each component page lists its CSS hooks. A hook is a variable that changes one part of that
      component. To change one component, set a hook on the component’s class.
    </p>
    <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" role="region" aria-labelledby="hooks-heading"><code>{hookCode}</code></pre>
  </Typography>
</Container>
