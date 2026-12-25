import type { Meta, StoryObj } from '@storybook/svelte'
import FieldDefault from './components/FieldDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Field',
  component: FieldDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof FieldDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
