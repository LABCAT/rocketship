import type { Meta, StoryObj } from '@storybook/svelte'
import RadioGroupDefault from './components/RadioGroupDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Radio Group',
  component: RadioGroupDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof RadioGroupDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
