import type { Meta, StoryObj } from '@storybook/html'
import SelectDefault from './components/SelectDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Select'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof SelectDefault> = {
  title: 'Forms/Select',
  component: SelectDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof SelectDefault>

export const Default: Story = {}
