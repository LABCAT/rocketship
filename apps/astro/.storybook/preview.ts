import '@labcat2020/rocketship/styles'
import { globalTypes, initialGlobals, decorators } from './addons/prefers-color-scheme/preview.ts'

export default {
  globalTypes,
  initialGlobals,
  decorators,
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    options: {
      storySort: {
        method: 'configure',
        includeNames: true,
        order: [
          'Introduction',
          'Foundations',
          ['Colors', 'Spacing', 'BordersAndRadius', 'Shadows'],
          'Base',
          [
            'Container',
            ['Default', 'Sizes'],
            'Grid',
            ['Default', 'Three Columns', 'Four Columns'],
            'Stack',
            ['Default', 'Gaps'],
            'Scroll',
            ['Default', 'Vertical'],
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
