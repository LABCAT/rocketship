<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Fieldset from '@labcat2020/rocketship-svelte/components/Fieldset'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Radio from '@labcat2020/rocketship-svelte/components/Radio'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="xlarge">
  <Fieldset>
    {#snippet legend()}Delivery{/snippet}
    <Stack gap="small">
      <Field inline>
        <Radio id="delivery-standard" name="delivery" value="standard" checked />
        <Label for="delivery-standard">Standard, 3 to 5 days</Label>
      </Field>
      <Field inline>
        <Radio id="delivery-express" name="delivery" value="express" />
        <Label for="delivery-express">Express, next day</Label>
      </Field>
      <Field inline>
        <Radio id="delivery-collect" name="delivery" value="collect" />
        <Label for="delivery-collect">Collect in store</Label>
      </Field>
    </Stack>
  </Fieldset>
  <Fieldset disabled>
    {#snippet legend()}Gift wrapping{/snippet}
    <Stack gap="small">
      <Field inline>
        <Radio id="wrap-none" name="wrap" value="none" checked />
        <Label for="wrap-none">No wrapping</Label>
      </Field>
      <Field inline>
        <Radio id="wrap-paper" name="wrap" value="paper" />
        <Label for="wrap-paper">Recycled paper</Label>
      </Field>
    </Stack>
  </Fieldset>
  <Fieldset aria-describedby="contact-error">
    {#snippet legend()}Contact method{/snippet}
    <p class="rs-fieldset__error" id="contact-error">Choose how we should contact you.</p>
    <Stack gap="small">
      <Field inline>
        <Radio id="contact-email" name="contact" value="email" aria-invalid="true" />
        <Label for="contact-email">Email</Label>
      </Field>
      <Field inline>
        <Radio id="contact-phone" name="contact" value="phone" aria-invalid="true" />
        <Label for="contact-phone">Phone</Label>
      </Field>
      <Field inline>
        <Radio id="contact-post" name="contact" value="post" aria-invalid="true" />
        <Label for="contact-post">Post</Label>
      </Field>
    </Stack>
  </Fieldset>
</Stack>
