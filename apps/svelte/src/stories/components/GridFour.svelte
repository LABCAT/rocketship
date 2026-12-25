<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
</script>

<Container padded>
  <Grid columns={4}>
    <Card>
      <h2 class="rs-card__title">Four columns</h2>
      <p class="rs-card__description">Each card gets a quarter of the row.</p>
    </Card>
    <Card>
      <h2 class="rs-card__title">Four columns</h2>
      <p class="rs-card__description">Each card gets a quarter of the row.</p>
    </Card>
    <Card>
      <h2 class="rs-card__title">Four columns</h2>
      <p class="rs-card__description">Each card gets a quarter of the row.</p>
    </Card>
    <Card>
      <h2 class="rs-card__title">Four columns</h2>
      <p class="rs-card__description">Each card gets a quarter of the row.</p>
    </Card>
  </Grid>
</Container>
