<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Fieldset from '@labcat2020/rocketship-svelte/components/Fieldset'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'

  let billingName = $state('')
  let billingStreet = $state('')
</script>

<Container size="content" padded>
  <Stack gap="xlarge">
    <Fieldset>
      {#snippet legend()}Billing address{/snippet}
      <Field>
        <Label for="billing-name">Name</Label>
        <Input id="billing-name" name="billing-name" autocomplete="name" bind:value={billingName} />
      </Field>
      <Field>
        <Label for="billing-street">Street address</Label>
        <Input id="billing-street" name="billing-street" autocomplete="street-address" bind:value={billingStreet} />
      </Field>
    </Fieldset>
    <Fieldset disabled>
      {#snippet legend()}Shipping address{/snippet}
      <Field>
        <Label for="shipping-name">Name</Label>
        <Input id="shipping-name" name="shipping-name" value="Grace Hopper" />
      </Field>
      <Field>
        <Label for="shipping-street">Street address</Label>
        <Input id="shipping-street" name="shipping-street" value="1 Navy Yard" />
      </Field>
    </Fieldset>
  </Stack>
</Container>
