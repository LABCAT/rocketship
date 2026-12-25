import type { Meta, StoryObj } from '@storybook/svelte'
import SpacingDocument from './components/SpacingDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Foundations/Spacing',
  component: SpacingDocument,
  parameters: {
    a11y: { disable: false },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SpacingDocument>

export default meta
type Story = StoryObj<typeof meta>

export const Spacing: Story = {}
