<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import DisclosureAccordionExample from './DisclosureAccordionExample.svelte'
  import exampleSource from './DisclosureAccordionExample.svelte?raw'
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Accordion</h1>
      <p>
        An accordion is a group of Disclosure components where only one is open at a time. Add the
        same <code>name</code> attribute to each one, and opening one closes the others. The browser
        does this, so there is no Accordion component and no script.
      </p>
      <p>Add a heading above the group to name it.</p>
    </Typography>

    <DisclosureAccordionExample />

    <Typography as="article">
      <h2 id="usage-heading">Usage</h2>
      <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre
        tabindex="0"
        role="region"
        aria-labelledby="usage-heading"><code>{exampleSource}</code></pre>
    </Typography>
  </Stack>
</Container>
