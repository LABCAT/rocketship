import type { Meta, StoryObj } from '@storybook/svelte'
import IntroductionDocument from './components/IntroductionDocument.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Introduction',
  component: IntroductionDocument,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof IntroductionDocument>

export default meta
type Story = StoryObj<typeof meta>

export const Introduction: Story = {}
