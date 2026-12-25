import type { Meta, StoryObj } from '@storybook/svelte'
import FigureDefault from './components/FigureDefault.svelte'

import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Figure',
  component: FigureDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof FigureDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
