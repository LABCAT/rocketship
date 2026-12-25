import type { Meta, StoryObj } from '@storybook/svelte'
import AlertDefault from './components/AlertDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Alert',
  component: AlertDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof AlertDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
