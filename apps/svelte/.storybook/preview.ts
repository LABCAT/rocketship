import '@labcat2020/rocketship/styles'
import { globalTypes, initialGlobals, decorators } from './addons/prefers-color-scheme/preview.ts'

export default {
  globalTypes,
  initialGlobals,
  decorators,
  parameters: {
    layout: 'fullscreen',
    // Copies the order of apps/astro/.storybook/preview.ts (decision 147), listing only the groups
    // this host has. Radio Group is Svelte-only and follows Radio. Names match display names.
    // The Svelte/GettingStarted docs group is unlisted, so it sorts last.
    options: {
      storySort: {
        method: 'configure',
        includeNames: true,
        order: [
          'Base',
          [
            'Container',
            ['Default', 'Sizes'],
            'Grid',
            ['Default', 'Three Columns', 'Four Columns'],
            'Stack',
            ['Default', 'Gaps'],
            'Typography',
            ['Default', 'Prose'],
            'Button',
            ['Default', 'Sizes'],
          ],
          'Forms',
          [
            'Label',
            ['Default', 'Required and optional'],
            'Field',
            'Fieldset',
            'Input',
            'Textarea',
            'Select',
            'Checkbox',
            ['Default', 'Set'],
            'Radio',
            'Radio Group',
            'File Input',
            'Range Input',
          ],
          'Components',
          [
            'Card',
            'Table',
            ['Default', 'Striped'],
            'Figure',
            ['Default', 'Portrait'],
            'Alert',
            'Disclosure',
            ['Default', 'Accordion'],
            'Dialog',
            'Menu',
            'Popover',
            'Tooltip',
          ],
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}
