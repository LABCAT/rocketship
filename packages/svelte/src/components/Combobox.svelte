<script lang="ts">
  import { flushSync, untrack } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import Input from './Input.svelte'
  import Popover from './Popover.svelte'

  export type ComboboxOption = {
    value: string
    label: string
    disabled?: boolean
  }

  /**
   * `class` and every other attribute land on the text field, the `role="combobox"` element.
   * `name` and `form` submit the chosen value, not the label.
   */
  export type ComboboxProps = {
    options?: ComboboxOption[]
    value?: string
    emptyText?: string
    resultsText?: (count: number) => string
    class?: string
  } & Omit<
    HTMLInputAttributes,
    | 'type'
    | 'value'
    | 'defaultValue'
    | 'role'
    | 'list'
    | 'children'
    | 'class'
    | 'aria-expanded'
    | 'aria-controls'
    | 'aria-autocomplete'
    | 'aria-activedescendant'
  >

  let {
    options = [],
    value = $bindable(),
    emptyText = 'No matches',
    resultsText = (count: number) => (count === 1 ? '1 result' : `${count} results`),
    class: className = '',
    id,
    name,
    form,
    style,
    onclick,
    onkeydown,
    oninput,
    onblur,
    ...attrs
  }: ComboboxProps = $props()

  const uid = $props.id()
  const inputId = $derived(id ?? `rs-combobox-${uid}`)
  const listId = $derived(`${inputId}-list`)
  const anchorName = `--rs-combobox-${uid}`
  const classes = $derived(['rs-combobox', className].filter(Boolean).join(' '))
  /** A form reset goes back to the value the field started with, as a native control does. */
  const initialValue = untrack(() => value)

  const selected = $derived(options.find((option) => option.value === value))
  const selectedLabel = $derived(selected?.label ?? '')
  /** The text in the field. It follows the chosen label until the person types. */
  let text = $derived(selectedLabel)

  let open = $state(false)
  /** True once the person has typed since the list opened; until then every option shows. */
  let typed = $state(false)
  let activeValue = $state<string>()
  /** The field's label, read when the list opens, so the list can share its name. */
  let labelId = $state<string>()
  let inputElement: HTMLInputElement | undefined
  let panelElement: HTMLElement | undefined

  /**
   * Lower case with accents removed, so `cote` finds `Côte`. Curly apostrophes, which phone
   * keyboards type, count as straight ones.
   */
  const fold = (words: string) =>
    words
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .replace(/[‘’ʼ]/g, "'")
      .toLocaleLowerCase('en')
      .trim()

  const matches = $derived.by(() => {
    const query = typed ? fold(text) : ''
    return options
      .map((option, index) => ({ ...option, index }))
      .filter((option) => !query || fold(option.label).includes(query))
  })
  const active = $derived(matches.find((option) => option.value === activeValue))
  const expanded = $derived(open && matches.length > 0)
  const status = $derived(open ? (matches.length ? resultsText(matches.length) : emptyText) : '')

  /** The id of an option, stable while the list is filtered. */
  const optionId = (index: number) => `${listId}-option-${index}`

  /** Keeps a handle on the field, which `Input` renders, and follows its form's reset. */
  const holdInput = (node: HTMLInputElement) => {
    inputElement = node
    const owner = node.form
    /** Waits until the browser has reset the form before putting the first value back. */
    const handleReset = (event: Event) => {
      setTimeout(() => {
        if (event.defaultPrevented) return
        close()
        value = initialValue
        flushSync()
        text = selectedLabel
        node.value = selectedLabel
      })
    }
    owner?.addEventListener('reset', handleReset)
    return () => owner?.removeEventListener('reset', handleReset)
  }

  /** Keeps a handle on the panel, which `Popover` renders. */
  const holdPanel = (node: HTMLElement) => {
    panelElement = node
  }

  /**
   * Browsers without CSS anchor positioning would centre the panel over the field, so there it is
   * placed under the field, or above it when there is more room.
   */
  const place = () => {
    if (typeof CSS === 'undefined' || CSS.supports('position-area', 'block-end')) return
    if (!panelElement || !inputElement) return
    const field = inputElement.getBoundingClientRect()
    panelElement.style.width = `${field.width}px`
    const height = panelElement.offsetHeight
    const above = field.bottom + height > window.innerHeight && field.top > height
    Object.assign(panelElement.style, {
      position: 'fixed',
      inset: 'auto',
      positionArea: 'none',
      margin: '0',
      left: `${field.left}px`,
      top: `${above ? field.top - height : field.bottom}px`,
    })
  }

  /** Brings the highlighted option into view in a long list. */
  const reveal = () => {
    if (!active) return
    document.getElementById(optionId(active.index))?.scrollIntoView?.({ block: 'nearest' })
  }

  /** Gives the listbox the field's own name. */
  const findName = () => {
    const label = inputElement?.labels?.[0]
    if (!label) return
    label.id ||= `${inputId}-label`
    labelId = label.id
  }

  /** Opens the list, with the chosen option highlighted. */
  const show = () => {
    if (open || !inputElement || inputElement.matches(':disabled') || inputElement.readOnly) return
    findName()
    typed = false
    activeValue = selected && !selected.disabled ? selected.value : undefined
    open = true
    flushSync()
    panelElement?.togglePopover(true)
    place()
    reveal()
  }

  /** Closes the list. The field keeps its text. */
  const close = () => {
    open = false
    activeValue = undefined
    if (panelElement?.isConnected) panelElement.togglePopover(false)
  }

  /** Makes a listed option the value. A disabled one is never picked. */
  const choose = (option: ComboboxOption) => {
    if (option.disabled) return
    value = option.value
    text = option.label
    typed = false
    close()
  }

  /**
   * Settles the field when the person leaves it: text that spells out a label picks that option,
   * and any other text gives way to the chosen label.
   */
  const commit = () => {
    const query = fold(text)
    const match = query
      ? options.find((option) => !option.disabled && fold(option.label) === query)
      : undefined
    // Two options can share a label, so an unchanged label keeps the one already chosen.
    if (match && text !== selectedLabel) value = match.value
    text = options.find((option) => option.value === value)?.label ?? ''
    typed = false
    close()
  }

  /** Highlights the next enabled option in the given direction, wrapping at both ends. */
  const move = (step: 1 | -1) => {
    const enabled = matches.filter((option) => !option.disabled)
    if (!enabled.length) return
    const current = enabled.findIndex((option) => option.value === activeValue)
    const next = current < 0 ? (step > 0 ? 0 : -1) : current + step
    activeValue = enabled.at(next % enabled.length)?.value
    flushSync()
    reveal()
  }

  /** The keyboard behaviour of the WAI-ARIA combobox pattern. */
  const handleKeydown = (event: KeyboardEvent & { currentTarget: EventTarget & Element }) => {
    onkeydown?.(event as Parameters<NonNullable<typeof onkeydown>>[0])
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (inputElement?.readOnly) return
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (event.altKey) {
        if (step > 0) show()
        else close()
        return
      }
      if (!open) {
        show()
        if (!active) move(step)
      } else move(step)
    } else if (event.key === 'Enter') {
      if (open) {
        // Never submits the form: it picks, or only closes.
        event.preventDefault()
        if (active) choose(active)
        else close()
      } else {
        // The browser submits next, so the text and the value must agree first.
        commit()
        flushSync()
      }
    } else if (event.key === 'Escape') {
      if (!open) return
      // Keeps a surrounding Dialog or popover open.
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      activeValue = undefined
    }
  }

  /** Typing filters the list and highlights its first match. */
  const handleInput = (event: Event & { currentTarget: EventTarget & HTMLInputElement }) => {
    oninput?.(event as Parameters<NonNullable<typeof oninput>>[0])
    text = event.currentTarget.value
    if (!text) value = ''
    show()
    typed = true
    activeValue = fold(text) ? matches.find((option) => !option.disabled)?.value : undefined
    flushSync()
    place()
    reveal()
  }

  /** A click opens the list and selects the text, so typing replaces it. */
  const handleClick = (event: MouseEvent & { currentTarget: EventTarget & Element }) => {
    onclick?.(event as Parameters<NonNullable<typeof onclick>>[0])
    if (event.defaultPrevented || open) return
    show()
    if (open) inputElement?.select()
  }

  /** Leaving the field settles it. Switching window or tab keeps the field focused, so does not. */
  const handleBlur = (event: FocusEvent & { currentTarget: EventTarget & Element }) => {
    onblur?.(event as Parameters<NonNullable<typeof onblur>>[0])
    if (document.activeElement !== inputElement) commit()
  }

  /** The option under an event, if any. */
  const optionAt = (event: Event) => {
    const node = (event.target as Element).closest('[role="option"]')
    return node ? matches.find((option) => optionId(option.index) === node.id) : undefined
  }

  $effect(() => {
    if ((attrs.disabled || attrs.readonly) && untrack(() => open)) untrack(close)
  })

  $effect(() => {
    if (!open) return
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  })
</script>

<Input
  autocomplete="off"
  autocapitalize="off"
  spellcheck={false}
  {...attrs}
  {@attach holdInput}
  id={inputId}
  {form}
  class={classes}
  style={[style, `anchor-name: ${anchorName}`].filter(Boolean).join('; ')}
  role="combobox"
  aria-autocomplete="list"
  aria-expanded={expanded}
  aria-controls={listId}
  aria-activedescendant={expanded && active ? optionId(active.index) : undefined}
  bind:value={() => text, (next) => (text = String(next ?? ''))}
  onclick={handleClick}
  onkeydown={handleKeydown}
  oninput={handleInput}
  onblur={handleBlur}
/>

{#if name}
  <input type="hidden" {name} {form} value={selected?.value ?? ''} disabled={attrs.disabled} />
{/if}

<!-- Pressing inside the panel must not take focus from the field. -->
<Popover
  {@attach holdPanel}
  popover="manual"
  class="rs-combobox__panel"
  style={`position-anchor: ${anchorName}`}
  onmousedown={(event) => event.preventDefault()}
  onclick={(event) => {
    const option = optionAt(event)
    if (option) choose(option)
  }}
  onpointermove={(event) => {
    const option = optionAt(event)
    if (option && !option.disabled) activeValue = option.value
  }}
>
  <ul
    class="rs-combobox__list"
    id={listId}
    role="listbox"
    tabindex="-1"
    aria-label={attrs['aria-label']}
    aria-labelledby={attrs['aria-labelledby'] ?? (attrs['aria-label'] ? undefined : labelId)}
    hidden={!matches.length}
  >
    {#each matches as option (option.index)}
      <li
        class={[
          'rs-combobox__option',
          option === active && 'rs-combobox__option--active',
          option.value === value && 'rs-combobox__option--selected',
          option.disabled && 'rs-combobox__option--disabled',
        ]}
        id={optionId(option.index)}
        role="option"
        aria-selected={option === active}
        aria-disabled={option.disabled ? 'true' : undefined}
      >
        {option.label}
      </li>
    {/each}
  </ul>
  {#if !matches.length}
    <p class="rs-combobox__empty">{emptyText}</p>
  {/if}
</Popover>

<span class="rs-combobox__status" role="status">{status}</span>

<style lang="scss">
  @use '@labcat2020/rocketship/styles/mixins' as *;

  :global {
    /// The field is an Input, so its look comes from `.rs-input` and its `--rs-input-*` hooks.
    .rs-combobox {
      text-overflow: ellipsis;

      /// The panel is a Popover, so surface and top layer come from `.rs-popover`, which keeps it
      /// from being clipped inside a Dialog. It is as wide as the field.
      &__panel {
        --rs-popover-padding: var(--rs-combobox-padding, #{rs-token(space-2)});
        --rs-popover-max-inline-size: none;
        inline-size: anchor-size(width);
      }

      &__list {
        list-style: none;
        margin: 0;
        max-block-size: var(--rs-combobox-max-block-size, min(300px, 40dvh));
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 0;
      }

      &__option {
        --rs-combobox-option-bg: transparent;
        --rs-combobox-option-color: var(--rs-popover-color);
        --rs-combobox-option-mark: 0px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: #{rs-token(space-3)};
        margin: 0;
        padding-block: var(--rs-combobox-option-padding-block, #{rs-token(space-2)});
        padding-inline: var(--rs-combobox-option-padding-inline, #{rs-token(space-3)});
        background: var(--rs-combobox-option-bg);
        border-radius: var(--rs-combobox-option-border-radius, #{rs-token(radius-sm)});
        color: var(--rs-combobox-option-color);
        cursor: pointer;
        line-height: #{rs-token(line-height-base)};
        overflow-wrap: anywhere;
        outline-offset: -2px;

        /// A tick on the chosen option, so it is not told apart by colour alone.
        &::after {
          content: '';
          flex: none;
          block-size: 10px;
          inline-size: 5px;
          border: solid currentColor;
          border-width: 0 var(--rs-combobox-option-mark) var(--rs-combobox-option-mark) 0;
          transform: rotate(45deg);
        }

        &--selected {
          --rs-combobox-option-mark: 2px;
        }

        &--active {
          --rs-combobox-option-bg: var(
            --rs-combobox-option-active-bg,
            color-mix(in srgb, #{rs-token(color-accent)} 12%, transparent)
          );
          outline: 2px solid #{rs-token(color-focus-ring)};

          @media (forced-colors: active) {
            --rs-combobox-option-bg: Highlight;
            --rs-combobox-option-color: HighlightText;
            forced-color-adjust: none;
          }
        }

        &--disabled {
          cursor: default;
          opacity: 0.55;

          @media (forced-colors: active) {
            --rs-combobox-option-color: GrayText;
            opacity: 1;
          }
        }
      }

      &__empty {
        color: var(--rs-combobox-empty-color, #{rs-token(color-muted)});
        margin: 0;
        padding-block: var(--rs-combobox-option-padding-block, #{rs-token(space-2)});
        padding-inline: var(--rs-combobox-option-padding-inline, #{rs-token(space-3)});
      }

      /// Read aloud, never seen.
      &__status {
        position: absolute;
        block-size: 1px;
        inline-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        margin: 0;
        white-space: nowrap;
      }
    }
  }
</style>
