import type { Meta, StoryObj } from '@storybook/html'
import RadioDefault from './components/RadioDefault.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Field'
import '@labcat2020/rocketship/components/Fieldset'
import '@labcat2020/rocketship/components/Label'
import '@labcat2020/rocketship/components/Radio'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof RadioDefault> = {
  title: 'Forms/Radio',
  component: RadioDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof RadioDefault>

export const Default: Story = {}
