<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
</script>

<Grid as="ul">
  <Card as="li">
    {#snippet media()}
      <img
        class="rs-card__media"
        src="/story-assets/artemis-ii-pad-sunset.webp"
        width="1200"
        height="795"
        alt="The SLS rocket on Launch Pad 39B, silhouetted against an orange sunset."
      />
    {/snippet}
    <h2 class="rs-card__title">
      <a class="rs-card__link" href="https://www.nasa.gov/mission/artemis-ii/">Artemis II</a>
    </h2>
    <p class="rs-card__description">
      On the pad ahead of the first crewed flight around the Moon since 1972.
    </p>
    {#snippet meta()}
      <time datetime="2026-03-30">30 March 2026</time>
    {/snippet}
  </Card>
  <Card as="li">
    {#snippet media()}
      <img
        class="rs-card__media"
        src="/story-assets/apollo-11-tower.webp"
        width="801"
        height="1200"
        alt="Looking down the Saturn V from the launch tower as it clears the pad."
      />
    {/snippet}
    <h2 class="rs-card__title">
      <a class="rs-card__link" href="https://www.nasa.gov/mission/apollo-11/">Apollo 11</a>
    </h2>
    <p class="rs-card__description">Clearing the tower on the way to the first Moon landing.</p>
    {#snippet meta()}
      <time datetime="1969-07-16">16 July 1969</time>
    {/snippet}
  </Card>
</Grid>
