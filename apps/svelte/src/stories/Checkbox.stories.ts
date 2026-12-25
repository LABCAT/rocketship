import type { Meta, StoryObj } from '@storybook/svelte'
import CheckboxDefault from './components/CheckboxDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Checkbox',
  component: CheckboxDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof CheckboxDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
