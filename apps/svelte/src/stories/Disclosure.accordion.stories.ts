import type { Meta, StoryObj } from '@storybook/svelte'
import DisclosureAccordion from './components/DisclosureAccordion.svelte'
import '@labcat2020/rocketship/styles'

const meta = {
  title: 'Components/Disclosure',
  component: DisclosureAccordion,
  parameters: {
    a11y: { disable: false },
  },
} satisfies Meta<typeof DisclosureAccordion>

export default meta
type Story = StoryObj<typeof meta>

export const Accordion: Story = {}
