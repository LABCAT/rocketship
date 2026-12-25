import type { Meta, StoryObj } from '@storybook/svelte'
import RadioDefault from './components/RadioDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Radio',
  component: RadioDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof RadioDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
