import type { Meta, StoryObj } from '@storybook/html'
import ThemesDocument from './components/ThemesDocument.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof ThemesDocument> = {
  title: 'Themes/Using Themes',
  component: ThemesDocument,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof ThemesDocument>

export const UsingThemes: Story = {}
