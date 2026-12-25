import type { Meta, StoryObj } from '@storybook/svelte'
import LabelRequiredOptional from './components/LabelRequiredOptional.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Label',
  component: LabelRequiredOptional,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof LabelRequiredOptional>

export default meta
type Story = StoryObj<typeof meta>

export const RequiredAndOptional: Story = {
  name: 'Required and optional',
}
