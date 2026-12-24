<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Textarea from '@labcat2020/rocketship-svelte/components/Textarea'
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Field>
      <Label for="textarea-small">Small</Label>
      <Textarea id="textarea-small" size="sm" value="Rotate the signing key on the next deploy." aria-describedby="textarea-small-hint" />
      <p class="rs-field__hint" id="textarea-small-hint">A short note beside a single control.</p>
    </Field>
    <Field>
      <Label for="textarea-medium">Medium</Label>
      <Textarea id="textarea-medium" size="md" value="Rotate the signing key on the next deploy." aria-describedby="textarea-medium-hint" />
      <p class="rs-field__hint" id="textarea-medium-hint">The default size for stacked forms.</p>
    </Field>
    <Field>
      <Label for="textarea-large">Large</Label>
      <Textarea id="textarea-large" size="lg" value="Rotate the signing key on the next deploy." aria-describedby="textarea-large-hint" />
      <p class="rs-field__hint" id="textarea-large-hint">Room for long-form review notes.</p>
    </Field>
  </Stack>
</Container>
