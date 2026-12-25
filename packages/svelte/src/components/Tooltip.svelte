<script lang="ts" module>
  const BLOCK = 'rs-tooltip'
  const DISMISSED = 'rs-tooltip--dismissed'

  /** Lets a dismissed tooltip open again once the pointer and focus have both left it. */
  const release = (event: FocusEvent | PointerEvent, stillIn: ':hover' | ':focus-within') => {
    const block = (event.target as Element).closest?.(`.${DISMISSED}`)
    if (block && !block.contains(event.relatedTarget as Node | null) && !block.matches(stillIn)) {
      block.classList.remove(DISMISSED)
    }
  }

  /** Escape shuts every open tooltip, and keeps the key from also closing a surrounding dialog. */
  const dismiss = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    const open = document.querySelectorAll(`.${BLOCK}:not(.${DISMISSED}):is(:hover, :focus-within)`)
    if (!open.length) return
    event.preventDefault()
    open.forEach((block) => block.classList.add(DISMISSED))
  }

  /** Releases a dismissed tooltip the pointer has left, unless focus is still inside. */
  const onPointerOut = (event: PointerEvent) => release(event, ':focus-within')

  /** Releases a dismissed tooltip focus has left, unless the pointer is still over it. */
  const onFocusOut = (event: FocusEvent) => release(event, ':hover')

  /** Releases any dismissed tooltip the pointer has moved onto something outside it,
   *  unless focus is still inside that tooltip. */
  const onPointerOver = (event: PointerEvent) => {
    document.querySelectorAll(`.${DISMISSED}`).forEach((block) => {
      const target = event.target as Node | null
      if (block && !block.contains(target) && !block.matches(':focus-within')) {
        block.classList.remove(DISMISSED)
      }
    })
  }

  let mounted = 0

  /**
   * Attaches one set of `document` listeners for every tooltip on the page, and returns the
   * teardown that removes them when the last tooltip unmounts.
   */
  const register = () => {
    if (mounted++ === 0) {
      document.addEventListener('keydown', dismiss)
      document.addEventListener('pointerout', onPointerOut)
      document.addEventListener('focusout', onFocusOut)
      document.addEventListener('pointerover', onPointerOver)
    }
    return () => {
      if (--mounted > 0) return
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerout', onPointerOut)
      document.removeEventListener('focusout', onFocusOut)
      document.removeEventListener('pointerover', onPointerOver)
    }
  }
</script>

<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  export type TooltipProps = {
    class?: string
    children?: Snippet
  } & HTMLAttributes<HTMLSpanElement>

  let { class: className = '', children, ...attrs }: TooltipProps = $props()

  let root: HTMLSpanElement | undefined

  const classes = $derived([BLOCK, className].filter(Boolean).join(' '))

  /**
   * The listeners put the dismissed state on the element, and Svelte replaces the whole
   * attribute when `class` changes, so the state is carried over from the element.
   */
  const keepDismissed = (next: string) =>
    root?.classList.contains(DISMISSED) ? `${next} ${DISMISSED}` : next

  // Effects do not run during server rendering, so `document` is only touched in the browser.
  onMount(register)
</script>

<span bind:this={root} {...attrs} class={keepDismissed(classes)}>
  {@render children?.()}
</span>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
      /// The block wraps the trigger and the content. Hovering or focusing anything inside it,
      /// the content included, sets the open state the content queries. It is inline-block so
      /// its box hugs the trigger and can be the anchor; an inline box is only one text line
      /// tall. The anchor name is scoped to the block, so each content finds its own trigger.
      .rs-tooltip {
        --rs-tooltip-open: false;
        --rs-tooltip-bg: #{rs-token(color-surface)};
        --rs-tooltip-color: #{rs-token(color-fg)};
        --rs-tooltip-border-color: #{rs-token(color-border)};
        display: inline-block;
        anchor-name: --rs-tooltip;
        anchor-scope: --rs-tooltip;

        &:hover,
        &:focus-within {
          --rs-tooltip-open: true;
        }

        /// Escape adds the modifier, which keeps the content shut until the pointer and focus
        /// have both left the block. It is written after the open state, at the same
        /// specificity, so it wins.
        &--dismissed:hover,
        &--dismissed:focus-within {
          --rs-tooltip-open: false;
        }

        /// Fixed and anchored, so a scrolling ancestor's overflow does not clip it. It sits
        /// above the trigger and flips below when there is no room.
        &__content {
          box-sizing: border-box;
          display: none;
          position: fixed;
          position-anchor: --rs-tooltip;
          position-area: block-start;
          position-try-fallbacks: flip-block;
          margin: 0;
          margin-block-end: var(--rs-tooltip-offset, #{rs-token(space-2)});
          inline-size: max-content;
          max-inline-size: var(--rs-tooltip-max-inline-size, 280px);
          background: var(--rs-tooltip-bg);
          border: var(--rs-tooltip-border-width, #{rs-token(border-width-sm)}) solid
            var(--rs-tooltip-border-color);
          border-radius: var(--rs-tooltip-border-radius, #{rs-token(radius-sm)});
          box-shadow: #{rs-token(shadow-md)};
          color: var(--rs-tooltip-color);
          padding-block: var(--rs-tooltip-padding-block, #{rs-token(space-1)});
          padding-inline: var(--rs-tooltip-padding-inline, #{rs-token(space-2)});

          @container style(--rs-tooltip-open: true) {
            display: block;
          }

          /// A transparent bridge over the offset on both sides, so the pointer can cross
          /// the gap onto the tooltip without leaving the block's hover. It is placed from the
          /// padding box, so it also spans the border.
          &::before {
            content: '';
            position: absolute;
            inset-block: calc(
              -1 *
                (
                  var(--rs-tooltip-offset, #{rs-token(space-2)}) +
                    var(--rs-tooltip-border-width, #{rs-token(border-width-sm)})
                )
            );
            inset-inline: 0;
          }
        }
      }
  }
</style>
