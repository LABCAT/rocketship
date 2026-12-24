import type { Meta, StoryObj } from '@storybook/html'
import LabelRequiredOptional from './components/LabelRequiredOptional.astro'
import '@labcat2020/rocketship/components/Card'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Input'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Stack'

const meta: Meta<typeof LabelRequiredOptional> = {
  title: 'Forms/Label',
  component: LabelRequiredOptional,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof LabelRequiredOptional>

export const RequiredAndOptional: Story = {
  name: 'Required and optional',
}
