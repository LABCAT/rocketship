import type { Meta, StoryObj } from '@storybook/html'
import IntroductionDocument from './components/IntroductionDocument.astro'
import '@labcat2020/rocketship/components/Container'
import '@labcat2020/rocketship/components/Typography'

const meta: Meta<typeof IntroductionDocument> = {
  title: 'Introduction',
  component: IntroductionDocument,
  parameters: {
    a11y: { disable: false },
  },
}

export default meta
type Story = StoryObj<typeof IntroductionDocument>

export const Introduction: Story = {}
