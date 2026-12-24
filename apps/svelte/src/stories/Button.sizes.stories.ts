import type { Meta, StoryObj } from '@storybook/svelte'
import ButtonSizes from './components/ButtonSizes.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Base/Button',
  component: ButtonSizes,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ButtonSizes>

export default meta
type Story = StoryObj<typeof meta>

export const Sizes: Story = {}
