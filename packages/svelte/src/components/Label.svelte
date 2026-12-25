<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLLabelAttributes } from 'svelte/elements'

  type Props = {
    required?: boolean
    class?: string
    children?: Snippet
  } & HTMLLabelAttributes

  let { required = false, class: className = '', children, ...attrs }: Props = $props()

  const classes = $derived(['rs-label', className].filter(Boolean).join(' '))
</script>

<label {...attrs} class={classes}>
  {@render children?.()}{#if required}<span class="rs-label__required" aria-hidden="true">*</span>{/if}
</label>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    .rs-label {
      color: var(--rs-label-color, #{rs-token(color-fg)});
      font-size: inherit;
      font-weight: var(--rs-label-font-weight, #{rs-token(font-weight-medium)});
      line-height: #{rs-token(line-height-tight)};
      margin: 0;
      padding-block-start: var(--rs-label-offset, 0);

      &__required {
        color: var(--rs-label-required-color, #{rs-token(color-danger-text)});
        margin-inline-start: #{rs-token(space-1)};
      }

      &__optional {
        color: var(--rs-label-optional-color, #{rs-token(color-muted)});
        font-weight: #{rs-token(font-weight-regular)};
      }
    }
  }
</style>
