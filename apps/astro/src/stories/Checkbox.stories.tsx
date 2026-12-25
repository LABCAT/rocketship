import type { Meta, StoryObj } from '@storybook/html'
import CheckboxDefault from './components/CheckboxDefault.astro'
import '@labcat2020/rocketship/components/Checkbox'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof CheckboxDefault> = {
  title: 'Forms/Checkbox',
  component: CheckboxDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof CheckboxDefault>

export const Default: Story = {}
