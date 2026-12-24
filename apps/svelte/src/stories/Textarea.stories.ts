import type { Meta, StoryObj } from '@storybook/svelte'
import TextareaDefault from './components/TextareaDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/Textarea',
  component: TextareaDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof TextareaDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
