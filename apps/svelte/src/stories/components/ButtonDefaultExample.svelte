<script lang="ts">
  import Button from '@labcat2020/rocketship-svelte/components/Button'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="small">
  <div>
    <Button>Deploy</Button>
    <Button variant="secondary">Preview</Button>
    <Button variant="ghost">Cancel</Button>
    <Button variant="danger">Delete deploy</Button>
  </div>
  <div>
    <Button href="https://docs.astro.build/en/guides/deploy/">Read the deploy guide</Button>
    <Button disabled>Deploying</Button>
    <Button href="/deploys/483/log" disabled>View the deploy log</Button>
  </div>
</Stack>
