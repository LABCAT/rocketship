<script lang="ts">
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Card>
      <Stack>
        <h2 class="rs-card__title">Mark the required fields</h2>
        <p class="rs-card__description">
          Use this when most fields are optional. Add a line at the top of the form that says what
          the * means.
        </p>
        <p>Fields marked * are required.</p>
        <Field>
          <Label for="label-required-email" required>Email address</Label>
          <Input id="label-required-email" type="email" autocomplete="email" required />
        </Field>
        <Field>
          <Label for="label-required-phone">Phone</Label>
          <Input id="label-required-phone" type="tel" autocomplete="tel" />
        </Field>
      </Stack>
    </Card>
    <Card>
      <Stack>
        <h2 class="rs-card__title">Mark the optional fields</h2>
        <p class="rs-card__description">
          Use this when most fields are required. Leave the required ones unmarked.
        </p>
        <Field>
          <Label for="label-optional-name">Full name</Label>
          <Input id="label-optional-name" autocomplete="name" required />
        </Field>
        <Field>
          <Label for="label-optional-phone"
            >Phone <span class="rs-label__optional">(optional)</span></Label
          >
          <Input id="label-optional-phone" type="tel" autocomplete="tel" />
        </Field>
      </Stack>
    </Card>
  </Stack>
</Container>
