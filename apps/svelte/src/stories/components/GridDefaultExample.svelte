<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
</script>

<Grid>
  <Card>
    <h2 class="rs-card__title">Production</h2>
    <p class="rs-card__description">Build 482 went live 12 minutes ago.</p>
  </Card>
  <Card>
    <h2 class="rs-card__title">Staging</h2>
    <p class="rs-card__description">Build 483 is waiting for review.</p>
  </Card>
  <Card>
    <h2 class="rs-card__title">Preview</h2>
    <p class="rs-card__description">Three branches have live previews.</p>
  </Card>
  <Card>
    <h2 class="rs-card__title">Development</h2>
    <p class="rs-card__description">Builds run on every push to main.</p>
  </Card>
</Grid>
