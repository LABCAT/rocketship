<script lang="ts">
  import Disclosure from '@labcat2020/rocketship-svelte/components/Disclosure'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="small">
  <Disclosure name="plans" open>
    {#snippet summary()}Which plan fits a small team?{/snippet}
    <p class="rs-disclosure__description">
      Starter covers five seats and one production environment. It includes the full deployment
      history and ninety days of build logs.
    </p>
  </Disclosure>
  <Disclosure name="plans">
    {#snippet summary()}Can I change plans later?{/snippet}
    <p class="rs-disclosure__description">
      Yes. Upgrades apply immediately and downgrades apply at the end of the current billing cycle.
    </p>
  </Disclosure>
  <Disclosure name="plans">
    {#snippet summary()}Do you offer annual billing?{/snippet}
    <p class="rs-disclosure__description">
      Annual billing takes two months off the list price. Contact support to switch an existing
      workspace.
    </p>
  </Disclosure>
</Stack>
