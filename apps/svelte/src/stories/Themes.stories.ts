import type { Meta, StoryObj } from '@storybook/svelte'
import ThemesDocument from './components/ThemesDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Themes/Using Themes',
  component: ThemesDocument,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ThemesDocument>

export default meta
type Story = StoryObj<typeof meta>

export const UsingThemes: Story = {}
