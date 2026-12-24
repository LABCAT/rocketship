import type { Meta, StoryObj } from '@storybook/svelte'
import DialogDefault from './components/DialogDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Dialog',
  component: DialogDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof DialogDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
