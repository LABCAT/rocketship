<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import RangeInput from '@labcat2020/rocketship-svelte/components/RangeInput'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'

  let workers = $state(4)
  let rollout = $state(25)
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Field>
      <Label for="range-workers">Build workers</Label>
      <RangeInput
        id="range-workers"
        name="workers"
        min={1} max={8}
        aria-describedby="range-workers-hint"
        bind:value={workers}
      />
      <p class="rs-field__hint" id="range-workers-hint">
        <output for="range-workers">{workers}</output> workers run builds in parallel.
      </p>
    </Field>

    <Field>
      <Label for="range-rollout">Rollout percentage</Label>
      <RangeInput
        id="range-rollout"
        name="rollout"
        min={0}
        max={100}
        step={25}
        aria-invalid="true"
        aria-describedby="range-rollout-error"
        bind:value={rollout}
      />
      <p class="rs-field__error" id="range-rollout-error">
        Rollout cannot go below the 50% already released.
      </p>
    </Field>

    <Field>
      <Label for="range-retention">Log retention in days</Label>
      <RangeInput
        id="range-retention"
        name="retention"
        min={7}
        max={90}
        value={30}
        disabled
        aria-describedby="range-retention-hint"
      />
      <p class="rs-field__hint" id="range-retention-hint">Fixed by the workspace plan.</p>
    </Field>
  </Stack>
</Container>
