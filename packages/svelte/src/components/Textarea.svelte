<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements'

  type Props = {
    class?: string
    value?: string
  } & Omit<HTMLTextareaAttributes, 'value' | 'children'>

  let { class: className = '', value = $bindable(), ...attrs }: Props = $props()

  const invalid = $derived(attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')
  const classes = $derived(
    ['rs-textarea', invalid ? 'rs-textarea--invalid' : undefined, className]
      .filter(Boolean)
      .join(' '),
  )
</script>

<textarea {...attrs} bind:value class={classes}></textarea>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    .rs-textarea {
      --rs-textarea-border-color: #{rs-token(color-border-control)};
      background: var(--rs-textarea-bg, #{rs-token(color-surface)});
      border: var(--rs-textarea-border-width, #{rs-token(border-width-sm)}) solid
        var(--rs-textarea-border-color);
      border-radius: var(--rs-textarea-border-radius, #{rs-token(radius-sm)});
      color: var(--rs-textarea-color, #{rs-token(color-fg)});
      font: inherit;
      line-height: #{rs-token(line-height-base)};
      margin: 0;
      padding-block: var(--rs-textarea-padding-block, #{rs-token(space-2)});
      padding-inline: var(--rs-textarea-padding-inline, #{rs-token(space-3)});
      resize: vertical;

      &::placeholder {
        color: #{rs-token(color-muted)};
      }

      &:focus-visible {
        outline: 2px solid #{rs-token(color-focus-ring)};
        outline-offset: 2px;
      }

      &:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }

      &--invalid {
        --rs-textarea-border-color: #{rs-token(color-danger-accent)};
      }
    }
  }
</style>
