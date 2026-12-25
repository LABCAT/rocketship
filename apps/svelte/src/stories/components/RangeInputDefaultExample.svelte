<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import RangeInput from '@labcat2020/rocketship-svelte/components/RangeInput'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="large">
  <Field>
    <Label for="range-workers">Build workers</Label>
    <RangeInput
      id="range-workers"
      name="workers"
      min={1}
      max={8}
      value={4}
      aria-describedby="range-workers-hint"
    />
    <p class="rs-field__hint" id="range-workers-hint">Each worker runs one build at a time.</p>
  </Field>
  <Field>
    <Label for="range-rollout">Rollout percentage</Label>
    <RangeInput
      id="range-rollout"
      name="rollout"
      min={0}
      max={100}
      step={25}
      value={75}
      aria-invalid="true"
      aria-describedby="range-rollout-error"
    />
    <p class="rs-field__error" id="range-rollout-error">You need approval to go above 50%.</p>
  </Field>
  <Field>
    <Label for="range-retention">Log retention in days</Label>
    <RangeInput id="range-retention" name="retention" min={7} max={90} value={30} disabled />
  </Field>
</Stack>
