import type { Meta, StoryObj } from '@storybook/svelte'
import TypographyDefault from './components/TypographyDefault.svelte'

const meta = {
  title: 'Base/Typography',
  component: TypographyDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof TypographyDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
