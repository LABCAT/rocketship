import type { Meta, StoryObj } from '@storybook/svelte'
import TypographyProse from './components/TypographyProse.svelte'

const meta = {
  title: 'Base/Typography',
  component: TypographyProse,
  parameters: {
    a11y: { disable: false },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof TypographyProse>

export default meta
type Story = StoryObj<typeof meta>

export const Prose: Story = {}
