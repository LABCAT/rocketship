<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Textarea from '@labcat2020/rocketship-svelte/components/Textarea'
</script>

<Stack gap="large">
  <Field>
    <Label for="textarea-default">Message</Label>
    <Textarea id="textarea-default" rows="4" placeholder="How can we help?" />
  </Field>
  <Field>
    <Label for="textarea-invalid">Description</Label>
    <Textarea
      id="textarea-invalid"
      rows="4"
      value="Too short"
      aria-invalid="true"
      aria-describedby="textarea-invalid-error"
    />
    <p class="rs-field__error" id="textarea-invalid-error">
      Write at least 20 characters so reviewers have context.
    </p>
  </Field>
  <Field>
    <Label for="textarea-disabled">Previous notes</Label>
    <Textarea id="textarea-disabled" rows="3" value="Imported from the old system." disabled />
  </Field>
</Stack>
