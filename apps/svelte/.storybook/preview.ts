import '@labcat2020/rocketship/styles'
import { globalTypes, initialGlobals, decorators } from './addons/prefers-color-scheme/preview.ts'

export default {
  globalTypes,
  initialGlobals,
  decorators,
  parameters: {
    layout: 'fullscreen',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}
