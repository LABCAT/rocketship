<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Fieldset from '@labcat2020/rocketship-svelte/components/Fieldset'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="xlarge">
  <Fieldset>
    {#snippet legend()}Billing address{/snippet}
    <Field>
      <Label for="billing-name">Name</Label>
      <Input id="billing-name" name="billing-name" autocomplete="name" />
    </Field>
    <Field>
      <Label for="billing-street">Street address</Label>
      <Input id="billing-street" name="billing-street" autocomplete="street-address" />
    </Field>
  </Fieldset>
  <Fieldset disabled>
    {#snippet legend()}Shipping address{/snippet}
    <Field>
      <Label for="shipping-name">Name</Label>
      <Input id="shipping-name" name="shipping-name" />
    </Field>
    <Field>
      <Label for="shipping-street">Street address</Label>
      <Input id="shipping-street" name="shipping-street" />
    </Field>
  </Fieldset>
</Stack>
