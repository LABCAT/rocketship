import type { Meta, StoryObj } from '@storybook/svelte'
import FileInputDefault from './components/FileInputDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Forms/File Input',
  component: FileInputDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof FileInputDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
