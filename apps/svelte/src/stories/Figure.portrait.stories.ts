import type { Meta, StoryObj } from '@storybook/svelte'
import FigurePortrait from './components/FigurePortrait.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Figure',
  component: FigurePortrait,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof FigurePortrait>

export default meta
type Story = StoryObj<typeof meta>

export const Portrait: Story = {}
