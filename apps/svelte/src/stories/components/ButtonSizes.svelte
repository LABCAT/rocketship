<script lang="ts">
  import Button from '@labcat2020/rocketship-svelte/components/Button'
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'

  const sizes = [
    {
      size: 'small' as const,
      title: 'Small',
      description: '32px tall. For tight spaces, like a table row or a toolbar.',
    },
    {
      size: 'medium' as const,
      title: 'Medium (default)',
      description: 'The same height as a text input, so a button lines up next to one in a form.',
    },
    {
      size: 'large' as const,
      title: 'Large',
      description: '48px tall, with bigger text. For the main action on a page, like signing up.',
    },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    {#each sizes as item (item.size)}
      <Card>
        <h2 class="rs-card__title">{item.title}</h2>
        <p class="rs-card__description">{item.description}</p>
        <div>
          <Button size={item.size}>Save</Button>
          <Button size={item.size} variant="secondary">Preview</Button>
          <Button size={item.size} variant="ghost">Cancel</Button>
          <Button size={item.size} variant="danger">Delete</Button>
        </div>
      </Card>
    {/each}
  </Stack>
</Container>
