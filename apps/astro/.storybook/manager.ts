import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'

// Keep Storybook's default of following the OS colour scheme.
const base = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

// An <img> can't inherit the theme's text colour, so pick the logo file that matches the theme.
const brandTitle = `<img src="/story-assets/logo-${base}.svg" alt="Rocketship" width="207" height="32" style="display:block;height:32px;width:auto" />`

addons.setConfig({
  theme: create({
    base,
    brandTitle,
    brandUrl: '/',
    brandTarget: '_self',
  }),
})
