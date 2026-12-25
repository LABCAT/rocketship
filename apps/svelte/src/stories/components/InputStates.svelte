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
      <Label for="input-state-email">Support email</Label>
      <Input
        id="input-state-email"
        type="email"
        value="ops@acme"
        aria-invalid="true"
        aria-describedby="input-state-email-error"
      />
      <p class="rs-field__error" id="input-state-email-error">
        Enter a valid email address, for example ops@acme.example.
      </p>
    </Field>

    <Field>
      <Label for="input-state-region">Region</Label>
      <Input
        id="input-state-region"
        type="text"
        value="eu-central-1"
        disabled
        aria-describedby="input-state-region-hint"
      />
      <p class="rs-field__hint" id="input-state-region-hint">
        The region is fixed for this workspace.
      </p>
    </Field>

    <Input invalid aria-label="Webhook URL" value="https://acme.example/hooks" />
  </Stack>
</Container>
