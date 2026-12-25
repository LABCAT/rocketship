<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  export type ContainerSize = 'default' | 'full' | 'wide' | 'content'
  export type ContainerTag = 'div' | 'section' | 'main' | 'article' | 'header' | 'footer' | 'nav'

  type Props = {
    as?: ContainerTag
    size?: ContainerSize
    padded?: boolean
    flush?: boolean
    class?: string
    children?: Snippet
  } & HTMLAttributes<HTMLElement>

  let {
    as = 'div',
    size = 'default',
    padded = false,
    flush = false,
    class: className = '',
    children,
    ...attrs
  }: Props = $props()

  const classes = $derived(
    [
      'rs-container',
      size !== 'default' ? `rs-container--${size}` : undefined,
      padded ? 'rs-container--padded' : undefined,
      flush ? 'rs-container--flush' : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' '),
  )
</script>

<svelte:element this={as} {...attrs} class={classes}>
  {@render children?.()}
</svelte:element>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    .rs-container {
      --rs-container-width: #{rs-token(container-width-default)};
      --rs-container-inset-inline: #{rs-token(container-gutter)};
      --rs-container-gutter-left: max(env(safe-area-inset-left), var(--rs-container-inset-inline));
      --rs-container-gutter-right: max(env(safe-area-inset-right), var(--rs-container-inset-inline));
      --rs-container-gutters: calc(
        var(--rs-container-gutter-left) + var(--rs-container-gutter-right)
      );
      --rs-container-inset-block: 0px;
      --rs-container-gutter-top: max(
        env(safe-area-inset-top),
        var(--rs-container-padding-block-start, var(--rs-container-inset-block))
      );
      --rs-container-gutter-bottom: max(
        env(safe-area-inset-bottom),
        var(--rs-container-padding-block-end, var(--rs-container-inset-block))
      );
      box-sizing: border-box;
      container-type: inline-size;
      margin-inline: auto;
      max-inline-size: calc(var(--rs-container-width) + var(--rs-container-gutters));
      padding-block: var(--rs-container-gutter-top) var(--rs-container-gutter-bottom);
      padding-inline: var(--rs-container-gutter-left) var(--rs-container-gutter-right);
      inline-size: 100%;

      &--content {
        --rs-container-width: #{rs-token(container-width-content-sm)};

        @include media-breakpoint-up(lg) {
          --rs-container-width: #{rs-token(container-width-content-lg)};
        }
      }

      &--wide {
        --rs-container-width: #{rs-token(container-width-wide)};
      }

      &--full {
        --rs-container-width: 100%;
      }

      &--padded {
        --rs-container-inset-block: #{rs-token(container-padding-block)};
      }

      &--flush {
        --rs-container-inset-inline: 0px;
      }
    }
  }
</style>
