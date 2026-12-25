import type { Meta, StoryObj } from '@storybook/svelte'
import SelectDefault from './components/SelectDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Select',
  component: SelectDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof SelectDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
