import type { Meta, StoryObj } from '@storybook/svelte'
import ContainerSizes from './components/ContainerSizes.svelte'

const meta = {
  title: 'Base/Container',
  component: ContainerSizes,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ContainerSizes>

export default meta
type Story = StoryObj<typeof meta>

export const Sizes: Story = {}
