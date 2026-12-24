<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Textarea from '@labcat2020/rocketship-svelte/components/Textarea'
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Field>
      <Label for="textarea-state-postmortem">Postmortem notes</Label>
      <Textarea
        id="textarea-state-postmortem"
        rows="3"
        value="Too short"
        aria-invalid="true"
        aria-describedby="textarea-state-postmortem-error"
      />
      <p class="rs-field__error" id="textarea-state-postmortem-error">
        Add at least ten characters so the summary is useful.
      </p>
    </Field>

    <Field>
      <Label for="textarea-state-transcript">Frozen transcript</Label>
      <Textarea
        id="textarea-state-transcript"
        rows="2"
        value="2026-04-02T09:14Z deploy rolled back by the on-call engineer."
        disabled
        aria-describedby="textarea-state-transcript-hint"
      />
      <p class="rs-field__hint" id="textarea-state-transcript-hint">
        Imported from the incident archive.
      </p>
    </Field>

    <Textarea invalid aria-label="Rollback command" value="kubectl rollout undo deployment/api" />
  </Stack>
</Container>
