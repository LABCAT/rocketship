import type { Meta, StoryObj } from '@storybook/html'
import TextareaDefault from './components/TextareaDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Textarea'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof TextareaDefault> = {
  title: 'Forms/Textarea',
  component: TextareaDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof TextareaDefault>

export const Default: Story = {}
