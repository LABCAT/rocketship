# @labcat2020/rocketship-svelte

A CSS-first component library for Svelte 5. For Astro, use [`@labcat2020/rocketship`](https://www.npmjs.com/package/@labcat2020/rocketship).

- Style almost everything with CSS variables, from the global design tokens down to each component
- Plain BEM classes for anything the variables don't cover
- Light and dark mode built in
- Design tokens in the [W3C standard format](https://www.designtokens.org/tr/2025.10/format/), so your Figma designs can use the same colours and spacing as the code

See all the components in [Storybook](https://rocketship3030.pages.dev).

## Install

```bash
pnpm add @labcat2020/rocketship-svelte @labcat2020/rocketship
pnpm add -D sass svelte vite @sveltejs/vite-plugin-svelte
```

The components and styles are SCSS, so `sass` compiles them. The Svelte package shares its tokens and mixins with `@labcat2020/rocketship`.

## Usage

Turn on the SCSS preprocessor in `svelte.config.js`, because the components carry SCSS style blocks:

```js
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default { preprocess: vitePreprocess() }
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

Light and dark mode follow the OS setting. Import the default theme once (the styles import above), or leave it out and add `:root { color-scheme: light dark; }` to your own CSS. To change the theme, set `--rs-*` variables on `:root`:

```css
:root {
  --rs-color-accent: #e4572e; /* change any --rs-* variable */
  color-scheme: dark; /* always use dark mode */
}
```

To change one component, set one of its hooks on its class:

```css
.rs-button {
  --rs-button-border-radius: var(--rs-radius-sm);
}
```

More themes are planned.
