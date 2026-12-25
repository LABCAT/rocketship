import type { Meta, StoryObj } from '@storybook/svelte'
import PopoverDefault from './components/PopoverDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Popover',
  component: PopoverDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof PopoverDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
