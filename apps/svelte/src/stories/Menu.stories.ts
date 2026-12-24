import type { Meta, StoryObj } from '@storybook/svelte'
import MenuDefault from './components/MenuDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Menu',
  component: MenuDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof MenuDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
