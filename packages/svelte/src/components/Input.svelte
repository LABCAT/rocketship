<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'

  export type InputType = 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel'

  type Props = {
    type?: InputType
    class?: string
    value?: string | number
  } & Omit<HTMLInputAttributes, 'type' | 'value'>

  let { type = 'text', class: className = '', value = $bindable(), ...attrs }: Props = $props()

  const invalid = $derived(attrs['aria-invalid'] === true || attrs['aria-invalid'] === 'true')
  const classes = $derived(
    ['rs-input', invalid ? 'rs-input--invalid' : undefined, className].filter(Boolean).join(' '),
  )
</script>

<input {...attrs} {type} bind:value class={classes} />

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    .rs-input {
      --rs-input-border-color: #{rs-token(color-border-control)};
      background: var(--rs-input-bg, #{rs-token(color-surface)});
      border: var(--rs-input-border-width, #{rs-token(border-width-sm)}) solid
        var(--rs-input-border-color);
      border-radius: var(--rs-input-border-radius, #{rs-token(radius-sm)});
      color: var(--rs-input-color, #{rs-token(color-fg)});
      font: inherit;
      line-height: #{rs-token(line-height-base)};
      margin: 0;
      padding-block: var(--rs-input-padding-block, #{rs-token(space-2)});
      padding-inline: var(--rs-input-padding-inline, #{rs-token(space-3)});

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
        --rs-input-border-color: #{rs-token(color-danger-accent)};
      }
    }
  }
</style>
