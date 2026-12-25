import type { Meta, StoryObj } from '@storybook/svelte'
import ComboboxDefault from './components/ComboboxDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Combobox',
  component: ComboboxDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ComboboxDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
