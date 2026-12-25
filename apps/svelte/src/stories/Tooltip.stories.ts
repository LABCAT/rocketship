import type { Meta, StoryObj } from '@storybook/svelte'
import TooltipDefault from './components/TooltipDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Tooltip',
  component: TooltipDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof TooltipDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
