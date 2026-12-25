<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Textarea from '@labcat2020/rocketship-svelte/components/Textarea'

  let notes = $state('')
  let summary = $state('')
  let log = $state('')
</script>

<Container size="content" padded>
  <Stack gap="large">
    <p>Fields marked * are required.</p>

    <Field>
      <Label for="textarea-notes">Release notes</Label>
      <Textarea
        id="textarea-notes"
        rows="3"
        placeholder="What changed in this release?"
        aria-describedby="textarea-notes-hint"
        bind:value={notes}
      />
      <p class="rs-field__hint" id="textarea-notes-hint">Markdown is supported.</p>
    </Field>

    <Field>
      <Label for="textarea-summary" required>Incident summary</Label>
      <Textarea
        id="textarea-summary"
        rows="2"
        placeholder="Describe the impact"
        required
        aria-describedby="textarea-summary-hint"
        bind:value={summary}
      />
      <p class="rs-field__hint" id="textarea-summary-hint">
        One or two sentences for the status page.
      </p>
    </Field>

    <Field>
      <Label for="textarea-log">Deployment log excerpt</Label>
      <Textarea
        id="textarea-log"
        rows="4"
        placeholder="Paste the tail of the failing step"
        bind:value={log}
      />
    </Field>
  </Stack>
</Container>
