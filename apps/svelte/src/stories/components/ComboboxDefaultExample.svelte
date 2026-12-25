<script lang="ts">
  import Combobox from '@labcat2020/rocketship-svelte/components/Combobox'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'

  const countries = [
    { value: 'ar', label: 'Argentina' },
    { value: 'au', label: 'Australia' },
    { value: 'br', label: 'Brazil' },
    { value: 'ca', label: 'Canada' },
    { value: 'cl', label: 'Chile' },
    { value: 'ci', label: 'Côte d’Ivoire' },
    { value: 'fr', label: 'France' },
    { value: 'de', label: 'Germany' },
    { value: 'in', label: 'India' },
    { value: 'jp', label: 'Japan' },
    { value: 'ke', label: 'Kenya' },
    { value: 'mx', label: 'Mexico' },
    { value: 'nz', label: 'New Zealand' },
    { value: 'no', label: 'Norway' },
    { value: 'pe', label: 'Peru' },
    { value: 'za', label: 'South Africa' },
    { value: 'gb', label: 'United Kingdom' },
    { value: 'us', label: 'United States', disabled: true },
  ]

  let country = $state('')
</script>

<Stack gap="large">
  <Field>
    <Label for="combobox-default">Country</Label>
    <Combobox
      id="combobox-default"
      name="country"
      options={countries}
      bind:value={country}
      placeholder="Start typing"
      aria-describedby="combobox-default-hint"
    />
    <p class="rs-field__hint" id="combobox-default-hint">Where your servers should run.</p>
  </Field>
  <Field>
    <Label for="combobox-invalid">Billing country</Label>
    <Combobox
      id="combobox-invalid"
      options={countries}
      aria-invalid="true"
      aria-describedby="combobox-invalid-error"
    />
    <p class="rs-field__error" id="combobox-invalid-error">Choose a country from the list.</p>
  </Field>
  <Field>
    <Label for="combobox-disabled">Home country</Label>
    <Combobox id="combobox-disabled" options={countries} value="nz" disabled />
  </Field>
</Stack>
