import type { Meta, StoryObj } from '@storybook/svelte'
import BordersDocument from './components/BordersDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Foundations/BordersAndRadius',
  component: BordersDocument,
  parameters: {
    a11y: { disable: false },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof BordersDocument>

export default meta
type Story = StoryObj<typeof meta>

export const BordersAndRadius: Story = {}
