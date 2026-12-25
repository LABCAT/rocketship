<script lang="ts">
  import Disclosure from '@labcat2020/rocketship-svelte/components/Disclosure'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="small">
  <Disclosure>
    {#snippet summary()}What is a deployment window?{/snippet}
    <p class="rs-disclosure__description">
      A deployment window is the range of time when changes are allowed to reach production.
    </p>
    <p class="rs-disclosure__description">
      Builds queued outside the window wait for the next one.
    </p>
  </Disclosure>
  <Disclosure open>
    {#snippet summary()}Where do I see build logs?{/snippet}
    <p class="rs-disclosure__description">
      Every build keeps its full log for ninety days. Open a build from the deployments list and
      select Logs to follow it live.
    </p>
  </Disclosure>
</Stack>
