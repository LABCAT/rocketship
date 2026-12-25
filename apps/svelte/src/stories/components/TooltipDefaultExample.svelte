<script lang="ts">
  import Button from '@labcat2020/rocketship-svelte/components/Button'
  import Tooltip from '@labcat2020/rocketship-svelte/components/Tooltip'
</script>

<div>
  <Tooltip>
    <Button aria-describedby="tooltip-deploy">Deploy</Button>
    <span class="rs-tooltip__content" role="tooltip" id="tooltip-deploy">
      Builds the main branch and publishes it to production.
    </span>
  </Tooltip>
  <Tooltip>
    <Button variant="secondary" aria-describedby="tooltip-rollback">Roll back</Button>
    <span class="rs-tooltip__content" role="tooltip" id="tooltip-rollback">
      Restores the previous release.
    </span>
  </Tooltip>
</div>
