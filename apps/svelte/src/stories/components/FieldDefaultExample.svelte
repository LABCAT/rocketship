<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Select from '@labcat2020/rocketship-svelte/components/Select'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Textarea from '@labcat2020/rocketship-svelte/components/Textarea'
</script>

<Stack gap="large">
  <Field>
    <Label for="field-username">Username</Label>
    <Input id="field-username" aria-describedby="field-username-hint" />
    <p class="rs-field__hint" id="field-username-hint">Your handle is public.</p>
  </Field>
  <Field>
    <Label for="field-plan">Billing plan</Label>
    <Select id="field-plan">
      <option value="" disabled selected>Choose a plan</option>
      <option>Starter</option>
      <option>Pro</option>
      <option>Enterprise</option>
    </Select>
  </Field>
  <Field>
    <Label for="field-notes">Notes</Label>
    <Textarea id="field-notes" rows="3" aria-invalid="true" aria-describedby="field-notes-error" />
    <p class="rs-field__error" id="field-notes-error">Add a note of at least ten characters.</p>
  </Field>
</Stack>
