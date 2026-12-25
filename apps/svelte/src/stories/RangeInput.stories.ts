import type { Meta, StoryObj } from '@storybook/svelte'
import RangeInputDefault from './components/RangeInputDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Range Input',
  component: RangeInputDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof RangeInputDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
