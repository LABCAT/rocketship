<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'

  let email = $state('')
  let password = $state('')
  let seats = $state('5')
  let query = $state('')
</script>

<Container size="content" padded>
  <Stack gap="large">
    <p>Fields marked * are required.</p>

    <Field>
      <Label for="input-email">Work email</Label>
      <Input
        id="input-email"
        type="email"
        autocomplete="email"
        aria-describedby="input-email-hint"
        bind:value={email}
      />
      <p class="rs-field__hint" id="input-email-hint">We send deployment alerts to this address.</p>
    </Field>

    <Field>
      <Label for="input-password" required>Password</Label>
      <Input
        id="input-password"
        type="password"
        autocomplete="new-password"
        required
        aria-describedby="input-password-hint"
        bind:value={password}
      />
      <p class="rs-field__hint" id="input-password-hint">At least twelve characters.</p>
    </Field>

    <Field>
      <Label for="input-seats">Seats</Label>
      <Input
        id="input-seats"
        type="number"
        min="1"
        max="500"
        aria-describedby="input-seats-hint"
        bind:value={seats}
      />
      <p class="rs-field__hint" id="input-seats-hint">Billed monthly, cancellable at any time.</p>
    </Field>

    <Field>
      <Label for="input-search">Search runs</Label>
      <Input
        id="input-search"
        type="search"
        placeholder="Search deployment history"
        aria-describedby="input-search-hint"
        bind:value={query}
      />
      <p class="rs-field__hint" id="input-search-hint">Filter by commit, branch, or author.</p>
    </Field>
  </Stack>
</Container>
