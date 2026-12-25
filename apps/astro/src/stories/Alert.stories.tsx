import type { Meta, StoryObj } from '@storybook/html'
import AlertDefault from './components/AlertDefault.astro'
import '@labcat2020/rocketship/components/Alert'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Scroll'
import '@labcat2020/rocketship/components/Stack'
import '@labcat2020/rocketship/components/Table'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof AlertDefault> = {
  title: 'Components/Alert',
  component: AlertDefault,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof AlertDefault>

export const Default: Story = {}
