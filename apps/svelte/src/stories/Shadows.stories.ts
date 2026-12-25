import type { Meta, StoryObj } from '@storybook/svelte'
import ShadowsDocument from './components/ShadowsDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Foundations/Shadows',
  component: ShadowsDocument,
  parameters: {
    a11y: { disable: false },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ShadowsDocument>

export default meta
type Story = StoryObj<typeof meta>

export const Shadows: Story = {}
