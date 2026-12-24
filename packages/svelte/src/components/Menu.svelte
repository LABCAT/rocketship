<script lang="ts">
  import { createEventDispatcher } from 'svelte'
  import type { Snippet } from 'svelte'

  export type MenuProps = {
    class?: string
    children?: Snippet
  }

  let { class: className = '', children, ...attrs }: MenuProps = $props()

  // State
  let isOpen = $state(false)
  let focusedIndex = $state(-1)
  const itemCount = $derived(children ? children().length : 0)

  const dispatcher = createEventDispatcher()

  /**
   * Handles keydown events on the menu panel.
   * Ignores Ctrl, Alt, or Meta key combinations with ArrowUp/ArrowDown,
   * as well as other modifier combinations, so these shortcuts are not swallowed.
   */
  function handleKeydown(event: KeyboardEvent) {
    // Don't handle if Ctrl, Alt, or Meta is pressed with ArrowUp/ArrowDown
    if (
      (event.ctrlKey || event.metaKey || event.altKey) &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      return
    }

    switch (event.key) {
      case 'Escape':
        closeMenu()
        event.stopPropagation()
        break
      case 'ArrowDown':
        focusNextItem(event)
        event.preventDefault()
        break
      case 'ArrowUp':
        focusPreviousItem(event)
        event.preventDefault()
        break
      case 'Home':
        focusFirstItem(event)
        event.preventDefault()
        break
      case 'End':
        focusLastItem(event)
        event.preventDefault()
        break
      case ' ':
      case 'Enter':
        if (!event.target.matches('[aria-disabled="true"]')) {
          selectItem(event)
        }
        event.preventDefault()
        break
      default:
        break
    }
  }

  /**
   * Handles keydown events on the menu trigger button.
   * Ignores Ctrl, Alt, or Meta key combinations with ArrowUp/ArrowDown
   * so these system shortcuts are not swallowed.
   */
  function handleButtonKeydown(event: KeyboardEvent) {
    // Ignore Ctrl, Alt, or Meta with ArrowDown or ArrowUp
    if (
      (event.ctrlKey || event.metaKey || event.altKey) &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      return
    }

    if (event.key === 'ArrowDown') {
      openMenu()
      event.preventDefault()
    }
  }

  function openMenu() {
    isOpen = true
    focusedIndex = 0
    dispatcher('open')
  }

  function closeMenu() {
    isOpen = false
    focusedIndex = -1
    dispatcher('close')
  }

  function focusNextItem(event: KeyboardEvent) {
    if (itemCount === 0) return
    focusedIndex = Math.min(focusedIndex + 1, itemCount - 1)
    // Skip aria-disabled items
    while (
      focusedIndex >= 0 &&
      focusedIndex < itemCount &&
      getAriaDisabled(focusedIndex)
    ) {
      focusedIndex = Math.min(focusedIndex + 1, itemCount - 1)
    }
    event.preventDefault()
  }

  function focusPreviousItem(event: KeyboardEvent) {
    if (itemCount === 0) return
    focusedIndex = Math.max(focusedIndex - 1, 0)
    // Skip aria-disabled items
    while (
      focusedIndex >= 0 &&
      focusedIndex < itemCount &&
      getAriaDisabled(focusedIndex)
    ) {
      focusedIndex = Math.max(focusedIndex - 1, 0)
    }
    event.preventDefault()
  }

  function focusFirstItem(event: KeyboardEvent) {
    focusedIndex = 0
    // Skip aria-disabled items
    while (
      focusedIndex < itemCount &&
      getAriaDisabled(focusedIndex)
    ) {
      focusedIndex++
    }
    event.preventDefault()
  }

  function focusLastItem(event: KeyboardEvent) {
    focusedIndex = itemCount - 1
    // Skip aria-disabled items
    while (
      focusedIndex >= 0 &&
      getAriaDisabled(focusedIndex)
    ) {
      focusedIndex--
    }
    event.preventDefault()
  }

  function getAriaDisabled(index: number): boolean {
    // Get the child at the given index and check its aria-disabled attribute
    const childrenArray = children ? children().filter((_, i) => i === index) : []
    if (childrenArray.length === 0) return false
    return childrenArray[0].props['aria-disabled'] === 'true'
  }

  function selectItem(event: KeyboardEvent) {
    dispatcher('select', { index: focusedIndex })
    closeMenu()
  }

  // Expose functions for use in template
  $bindable({ isOpen, focusedIndex, handleKeydown, handleButtonKeydown, openMenu, closeMenu })
</script>

<div {...attrs} class={['rs-menu', className].filter(Boolean).join(' ')} role="menu">
  <button
    class="rs-menu__trigger"
    on:keydown={handleButtonKeydown}
    aria-haspopup="true"
    aria-expanded={isOpen}
    {...attrs}
  >
    Menu
  </button>

  {#if isOpen}
  <div
    class="rs-menu__panel"
    role="menu"
    on:keydown={handleKeydown}
    aria-orientation="vertical"
  >
    {#each children() as child, index}
      <div
        class="rs-menu__item"
        role="menuitem"
        tabindex={focusedIndex === index ? 0 : -1}
        aria-disabled={getAriaDisabled(index) ? 'true' : undefined}
        on:click={(event) => {
          if (!child.props['aria-disabled'] || child.props['aria-disabled'] !== 'true') {
            selectItem(event)
          }
        }}
      >
        {@render child}
      </div>
    {/each}
  </div>
  {:else}
  {:void}
  {/if}

  <style lang="scss">
    @use '@labcat2020/rocketship/styles/mixins' as *;

    :global {
      .rs-menu {
        box-sizing: border-box;
        display: inline-flex;
        flex-direction: column;
        gap: var(--rs-space-1, 4px);
        inline-size: max-content;
        margin: 0;
        padding: 0;

        &__trigger {
          all: unset;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: var(--rs-space-2, 8px);
          padding: var(--rs-space-2, 8px) var(--rs-space-3, 12px);
          font: inherit;
          font-size: var(--rs-font-size-sm, #{to-rem(14)});
          font-weight: var(--rs-font-weight-medium, 500);
          color: var(--rs-color-fg, #{rs-token(color-fg)});
          background: transparent;
          border: none;
          border-radius: var(--rs-radius-sm, #{to-rem(4px)});
          &:focus-visible {
            outline: 2px solid var(--rs-color-focus-ring, #{rs-token(color-focus-ring)});
            outline-offset: 2px;
          }
          &:hover {
            background: var(--rs-color-surface, #{rs-token(color-surface)});
          }
        }

        &__panel {
          position: absolute;
          top: 100%;
          left: 0;
          z-index: 100;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          min-inline-size: max-content;
          margin: 0;
          padding: var(--rs-space-2, 8px) var(--rs-space-3, 12px);
          font: inherit;
          font-size: var(--rs-font-size-sm, #{to-rem(14)});
          font-weight: var(--rs-font-weight-medium, 500);
          color: var(--rs-color-fg, #{rs-token(color-fg)});
          background: var(--rs-color-surface, #{rs-token(color-surface)});
          border: var(--rs-border-width-sm, 1px) solid var(--rs-color-border, #{rs-token(color-border)});
          border-radius: var(--rs-radius-md, #{to-rem(8px)});
          box-shadow: var(--rs-shadow-md, #{rs-token(shadow-md)});
          overflow: hidden;
          list-style: none;

          &[role="menu"] {
            > * {
              display: block;
              padding: var(--rs-space-2, 8px) var(--rs-space-3, 12px);
            }
          }

          .rs-menu__item {
            display: block;
            padding: var(--rs-space-2, 8px) var(--rs-space-3, 12px);
            cursor: pointer;
            color: var(--rs-color-fg, #{rs-token(color-fg)});
            &:hover {
              background: var(--rs-color-surface-elevated, #{rs-token(color-surface-elevated)});
            }
            &:focus-visible {
              outline: 2px solid var(--rs-color-focus-ring, #{rs-token(color-focus-ring)});
              outline-offset: 2px;
            }
            &:disabled,
            [aria-disabled="true"] {
              color: var(--rs-color-muted, #{rs-token(color-muted)});
              pointer-events: none;
              &:hover {
                background: transparent;
              }
            }
          }
        }
      }
    }
  </style>
</div>

<!-- Export functions for external use -->
<script context="module">
  export function openMenu() {
    openMenu()
  }
  export function closeMenu() {
    closeMenu()
  }
  export function selectItem(index: number) {
    selectItem(index)
  }
</script>