import type { Meta, StoryObj } from '@storybook/svelte'
import LabelDefault from './components/LabelDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Label',
  component: LabelDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof LabelDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
