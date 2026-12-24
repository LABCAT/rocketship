import type { Meta, StoryObj } from '@storybook/svelte'
import ButtonDefault from './components/ButtonDefault.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Base/Button',
  component: ButtonDefault,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof ButtonDefault>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
