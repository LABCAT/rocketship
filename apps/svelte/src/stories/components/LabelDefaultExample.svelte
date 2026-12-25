<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
</script>

<Field>
  <Label for="label-name">Full name</Label>
  <Input id="label-name" autocomplete="name" />
</Field>
