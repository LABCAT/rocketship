<script lang="ts">
  import Button from '@labcat2020/rocketship-svelte/components/Button'
  import Popover from '@labcat2020/rocketship-svelte/components/Popover'
</script>

<div>
  <Button variant="secondary" popovertarget="build-482">Build 482</Button>
  <Popover id="build-482">
    <h2 class="rs-popover__title">Build 482 passed</h2>
    <p class="rs-popover__description">Finished in 3 minutes on main. All 214 tests passed.</p>
  </Popover>
</div>
