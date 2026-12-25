import type { Meta, StoryObj } from '@storybook/svelte'
import ColorsDocument from './components/ColorsDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Foundations/Colors',
  component: ColorsDocument,
  parameters: {
    a11y: { disable: false },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ColorsDocument>

export default meta
type Story = StoryObj<typeof meta>

export const Colors: Story = {}
