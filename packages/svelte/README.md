# @labcat2020/rocketship-svelte

A CSS-first component library for Svelte 5. For Astro, use [`@labcat2020/rocketship`](https://www.npmjs.com/package/@labcat2020/rocketship).

- Style almost everything with CSS variables, from the global design tokens down to each component
- Plain BEM classes for anything the variables don't cover
- Light and dark mode built in
- Design tokens in the [W3C standard format](https://www.designtokens.org/tr/2025.10/format/), so your Figma designs can use the same colours and spacing as the code

See all the components in [Storybook](https://rocketship3030.pages.dev).

Upgrading? Read the [changelog](./CHANGELOG.md).

## Install

```bash
pnpm add @labcat2020/rocketship-svelte @labcat2020/rocketship
pnpm add -D sass
```

The components are written in SCSS, so your app needs `sass`.

## Usage

Turn on the SCSS preprocessor in `svelte.config.js`, because the components carry SCSS style blocks:

```js
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default { preprocess: vitePreprocess() }
```

SvelteKit 3 does not allow a `svelte.config.js` file. Set the preprocessor in `vite.config.js` instead, next to any options you already pass to `sveltekit()`:

```js
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default { plugins: [sveltekit({ preprocess: vitePreprocess() })] }
```

In SvelteKit, import the styles in your root layout in place of `src/main.ts`:

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import '@labcat2020/rocketship/styles'

  let { children } = $props()
</script>

{@render children()}
```

Import the styles once in your app entry, then import the components you need:

```ts
// src/main.ts
import { mount } from 'svelte'
import '@labcat2020/rocketship/styles'
import App from './App.svelte'

mount(App, { target: document.getElementById('app')! })
```

```svelte
<!-- src/App.svelte -->
<script lang="ts">
  import Button from '@labcat2020/rocketship-svelte/components/Button'
</script>

<Button variant="primary">Click me</Button>
```

## Theming

Light and dark mode follow the user's OS setting. To change the theme, set `--rs-*` variables in your own CSS:

The four accent variables go together, so change all of them:

```css
:root {
  --rs-color-accent: #2ec4b6;
  --rs-color-accent-contrast: light-dark(#131a2f, #060b18); /* text on the accent */
  --rs-color-accent-hover: #5fd4c9;
  --rs-color-accent-text: light-dark(#0f7a70, #2ec4b6); /* accent used as text */
  color-scheme: dark; /* always use dark mode */
}
```
