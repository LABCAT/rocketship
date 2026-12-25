<script lang="ts">
  import type { ComponentProps, Snippet } from 'svelte'
  import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements'
  import Button, { type ButtonSize, type ButtonVariant } from './Button.svelte'
  import Popover from './Popover.svelte'

  /** What the menu's button takes. The attributes that wire it to the menu are Menu's own. */
  export type MenuButtonProps = {
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    class?: string
  } & Omit<
    HTMLButtonAttributes,
    | 'type'
    | 'disabled'
    | 'popovertarget'
    | 'popovertargetaction'
    | 'aria-haspopup'
    | 'aria-expanded'
    | 'aria-controls'
    | 'children'
    | 'class'
  >

  /** `class` and every other attribute land on the menu panel, the `role="menu"` element. */
  export type MenuProps = {
    trigger?: Snippet
    children?: Snippet
    button?: MenuButtonProps
    class?: string
  } & Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'popover' | 'tabindex' | 'children' | 'class'>

  let {
    trigger,
    children,
    button = {},
    class: className = '',
    id,
    onclick,
    onclickcapture,
    onkeydown,
    ontoggle,
    ...attrs
  }: MenuProps = $props()

  const uid = $props.id()
  const menuId = $derived(id ?? `rs-menu-${uid}`)
  const buttonId = $derived(button.id ?? `rs-menu-button-${uid}`)
  const labelledBy = $derived(
    attrs['aria-labelledby'] ?? (attrs['aria-label'] ? undefined : buttonId),
  )
  const classes = $derived(['rs-menu', className].filter(Boolean).join(' '))
  // `Button` types its props for a link and a button at once; this one is always a button.
  const buttonAttrs = $derived(button as ComponentProps<typeof Button>)

  let open = $state(false)
  let buttonElement: HTMLElement | undefined
  let menuElement: HTMLElement | undefined

  /** Keeps a handle on the button, which `Button` renders. */
  const holdButton = (node: HTMLElement) => {
    buttonElement = node
  }

  /** Keeps a handle on the panel, which `Popover` renders. */
  const holdMenu = (node: HTMLElement) => {
    menuElement = node
  }

  /** The items that can take focus, in document order. */
  const items = () =>
    [...(menuElement?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])].filter(
      (item) => !item.matches(':disabled') && item.getAttribute('aria-disabled') !== 'true',
    )

  /** Focuses the item at `index`, wrapping at both ends. An empty menu takes the focus itself. */
  const focusItem = (index: number) => {
    const list = items()
    const target = list.length ? list[(index + list.length) % list.length] : menuElement
    target?.focus()
  }

  /** Closes the menu. A consumer's handler may already have removed it from the page. */
  const close = () => {
    if (menuElement?.isConnected) menuElement.hidePopover()
  }

  /**
   * True when closing left focus nowhere the person chose: on the page itself, still inside the
   * menu, or on an unfocusable-by-Tab ancestor of the button (a dialog or a skip-link target).
   */
  const focusIsAdrift = () => {
    const active = document.activeElement as HTMLElement | null
    if (!active || active === document.body || menuElement?.contains(active)) return true
    return active.tabIndex < 0 && active.contains(buttonElement ?? null)
  }

  /** ArrowDown and ArrowUp open the menu on its first or last item. */
  const handleButtonKeydown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    buttonAttrs.onkeydown?.(event as Parameters<NonNullable<typeof buttonAttrs.onkeydown>>[0])
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    )
      return
    event.preventDefault()
    // Clicking the button, not calling showPopover, makes it the anchor the panel sits under.
    // The popover opens synchronously, so its items can take focus straight away.
    if (!open) event.currentTarget.click()
    focusItem(event.key === 'ArrowDown' ? 0 : -1)
  }

  /** Keyboard behaviour of the WAI-ARIA menu pattern. */
  const handleKeydown: HTMLAttributes<HTMLDivElement>['onkeydown'] = (event) => {
    onkeydown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return

    if (event.key === 'Tab') {
      // Not prevented: the browser moves on from the button.
      buttonElement?.focus()
      close()
      return
    }

    const list = items()
    const current = list.indexOf(event.target as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current < 0 ? -1 : current - 1,
      Home: 0,
      End: -1,
    }

    if (event.key in moves) {
      event.preventDefault()
      focusItem(moves[event.key])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      buttonElement?.focus()
      close()
    } else if (event.key === ' ') {
      const target = event.target as HTMLElement
      if (current >= 0 && list[current].matches('a')) {
        // Space activates a button natively, but only scrolls on a link.
        event.preventDefault()
        list[current].click()
      } else if (target.matches('a[role="menuitem"][aria-disabled="true"]')) {
        // A click focuses a disabled link, where Space would scroll the page.
        event.preventDefault()
      }
    }
  }

  /**
   * An aria-disabled item never runs its own handler: stopping the click here, before it reaches
   * the item, also covers Enter and Space on a disabled button, which the browser turns into a click.
   */
  const handleClickCapture: HTMLAttributes<HTMLDivElement>['onclickcapture'] = (event) => {
    onclickcapture?.(event)
    if (!(event.target as Element).closest('[role="menuitem"][aria-disabled="true"]')) return
    event.preventDefault()
    event.stopPropagation()
  }

  /** Choosing an item closes the menu, after the item's own handler has run. */
  const handleClick: HTMLAttributes<HTMLDivElement>['onclick'] = (event) => {
    onclick?.(event)
    if (!(event.target as Element).closest('[role="menuitem"]')) return
    close()
  }

  /** Follows the popover: the button's state, then where focus goes. */
  const handleToggle: HTMLAttributes<HTMLDivElement>['ontoggle'] = (event) => {
    ontoggle?.(event)
    open = event.newState === 'open'
    if (open) {
      // Already inside when an arrow key opened the menu.
      if (!menuElement?.contains(document.activeElement)) focusItem(0)
    } else if (focusIsAdrift()) {
      buttonElement?.focus()
    }
  }
</script>

<Button
  {...buttonAttrs}
  {@attach holdButton}
  id={buttonId}
  popovertarget={menuId}
  aria-haspopup="menu"
  aria-expanded={open}
  aria-controls={menuId}
  onkeydown={handleButtonKeydown}
>
  {@render trigger?.()}
</Button>

<Popover
  {...attrs}
  {@attach holdMenu}
  id={menuId}
  role="menu"
  tabindex={-1}
  aria-labelledby={labelledBy}
  class={classes}
  onclick={handleClick}
  onclickcapture={handleClickCapture}
  onkeydown={handleKeydown}
  ontoggle={handleToggle}
>
  {@render children?.()}
</Popover>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    /// The panel is a Popover, so surface, position and top layer come from `.rs-popover`. The menu
    /// only tightens its padding and gap, so the rows run edge to edge.
    .rs-menu {
      --rs-popover-padding: var(--rs-menu-padding, #{rs-token(space-2)});
      --rs-popover-gap: var(--rs-menu-gap, #{rs-token(space-1)});
      min-inline-size: var(--rs-menu-min-inline-size, 200px);

      &__item {
        --rs-menu-item-bg: transparent;
        all: unset;
        box-sizing: border-box;
        display: block;
        padding-block: var(--rs-menu-item-padding-block, #{rs-token(space-2)});
        padding-inline: var(--rs-menu-item-padding-inline, #{rs-token(space-3)});
        background: var(--rs-menu-item-bg);
        border-radius: var(--rs-menu-item-border-radius, #{rs-token(radius-sm)});
        color: var(--rs-popover-color);
        cursor: pointer;
        line-height: #{rs-token(line-height-base)};
        text-align: start;

        &:hover,
        &:focus-visible {
          --rs-menu-item-bg: var(
            --rs-menu-item-hover-bg,
            color-mix(in srgb, #{rs-token(color-accent)} 12%, transparent)
          );
        }

        &:focus-visible {
          outline: 2px solid #{rs-token(color-focus-ring)};
          outline-offset: -2px;
        }

        &:disabled {
          opacity: 0.55;
          cursor: default;
        }
      }
    }
  }
</style>
