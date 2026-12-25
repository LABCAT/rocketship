<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Field>
      <Label for="input-small">Small</Label>
      <Input id="input-small" size="sm" value="acme-rockets" aria-describedby="input-small-hint" />
      <p class="rs-field__hint" id="input-small-hint">Fits dense toolbars and inline table filters.</p>
    </Field>
    <Field>
      <Label for="input-medium">Medium</Label>
      <Input id="input-medium" size="md" value="acme-rockets" aria-describedby="input-medium-hint" />
      <p class="rs-field__hint" id="input-medium-hint">The default size for stacked forms.</p>
    </Field>
    <Field>
      <Label for="input-large">Large</Label>
      <Input id="input-large" size="lg" value="acme-rockets" aria-describedby="input-large-hint" />
      <p class="rs-field__hint" id="input-large-hint">Comfortable on touch screens and hero forms.</p>
    </Field>
  </Stack>
</Container>
