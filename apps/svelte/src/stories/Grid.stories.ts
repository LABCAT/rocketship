import type { Meta, StoryObj } from '@storybook/svelte'
import GridDefault from './components/GridDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Base/Grid',
  component: GridDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof GridDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
