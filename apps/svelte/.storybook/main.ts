import type { StorybookConfig } from '@storybook/svelte-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.*'],
  addons: ['@storybook/addon-a11y'],
  staticDirs: [{ from: '../src/stories/assets', to: '/story-assets' }],
  framework: {
    name: '@storybook/svelte-vite',
    options: {},
  },
}

export default config
