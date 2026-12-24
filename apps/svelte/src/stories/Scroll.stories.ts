import type { Meta, StoryObj } from '@storybook/svelte'
import ScrollDefault from './components/ScrollDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Base/Scroll',
  component: ScrollDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ScrollDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
