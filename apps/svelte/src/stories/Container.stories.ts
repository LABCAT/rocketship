import type { Meta, StoryObj } from '@storybook/svelte'
import ContainerDefault from './components/ContainerDefault.svelte'

const meta = {
  title: 'Base/Container',
  component: ContainerDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ContainerDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
