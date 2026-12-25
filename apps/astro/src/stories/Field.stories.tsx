import type { Meta, StoryObj } from '@storybook/html'
import FieldDefault from './components/FieldDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Input'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Select'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Textarea'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof FieldDefault> = {
  title: 'Forms/Field',
  component: FieldDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof FieldDefault>

export const Default: Story = {}
