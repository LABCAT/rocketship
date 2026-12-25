import type { Meta, StoryObj } from '@storybook/html'
import RangeInputDefault from './components/RangeInputDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/RangeInput'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof RangeInputDefault> = {
  title: 'Forms/Range Input',
  component: RangeInputDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof RangeInputDefault>

export const Default: Story = {}
