import type { Meta, StoryObj } from '@storybook/html'
import InputDefault from './components/InputDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Input'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof InputDefault> = {
  title: 'Forms/Input',
  component: InputDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof InputDefault>

export const Default: Story = {}
