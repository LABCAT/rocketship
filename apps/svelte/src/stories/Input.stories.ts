import type { Meta, StoryObj } from '@storybook/svelte'
import InputDefault from './components/InputDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Input',
  component: InputDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof InputDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
