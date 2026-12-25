# @labcat2020/rocketship-svelte

Svelte 5 port of the Rocketship component library. Components reuse the same design system as the Astro package (`@labcat2020/rocketship`): design tokens, the mixin barrel, and the base resets are shared, not duplicated.

Components are either copy-style ports of their Astro originals, or Svelte-first components with no Astro original yet. Either way they render the same BEM classes and follow the same props, token, `:global` style, container-query and a11y conventions, so an Astro version can be ported back from a Svelte-first component. A Svelte-first component is provisional — it may change once the matching Astro component's platinum standard lands, and Astro is the source of truth when the two diverge.

## Components

| Component    | Export                                                | Astro original     |
| ------------ | ----------------------------------------------------- | ------------------ |
| `Container`  | `@labcat2020/rocketship-svelte/components/Container`  | `Container.astro`  |
| `Grid`       | `@labcat2020/rocketship-svelte/components/Grid`       | `Grid.astro`       |
| `Card`       | `@labcat2020/rocketship-svelte/components/Card`       | `Card.astro`       |
| `Typography` | `@labcat2020/rocketship-svelte/components/Typography` | `Typography.astro` |
| `Button`     | `@labcat2020/rocketship-svelte/components/Button`     | `Button.astro`     |
| `Alert`      | `@labcat2020/rocketship-svelte/components/Alert`      | `Alert.astro`      |
| `Stack`      | `@labcat2020/rocketship-svelte/components/Stack`      | `Stack.astro`      |
| `Table`      | `@labcat2020/rocketship-svelte/components/Table`      | `Table.astro`      |
| `Scroll`     | `@labcat2020/rocketship-svelte/components/Scroll`     | `Scroll.astro`     |
| `Field`      | `@labcat2020/rocketship-svelte/components/Field`      | `Field.astro`      |
| `Label`      | `@labcat2020/rocketship-svelte/components/Label`      | `Label.astro`      |
| `Input`      | `@labcat2020/rocketship-svelte/components/Input`      | `Input.astro`      |
| `Textarea`   | `@labcat2020/rocketship-svelte/components/Textarea`   | `Textarea.astro`   |
| `Select`     | `@labcat2020/rocketship-svelte/components/Select`     | `Select.astro`     |
| `Disclosure` | `@labcat2020/rocketship-svelte/components/Disclosure` | `Disclosure.astro` |
| `Popover`    | `@labcat2020/rocketship-svelte/components/Popover`    | `Popover.astro`    |
| `Tooltip`    | `@labcat2020/rocketship-svelte/components/Tooltip`    | `Tooltip.astro`    |
| `Dialog`     | `@labcat2020/rocketship-svelte/components/Dialog`     | `Dialog.astro`     |
| `Menu`       | `@labcat2020/rocketship-svelte/components/Menu`       | — (Svelte-first)   |
| `Figure`     | `@labcat2020/rocketship-svelte/components/Figure`     | `Figure.astro`     |
| `Fieldset`   | `@labcat2020/rocketship-svelte/components/Fieldset`   | `Fieldset.astro`   |
| `Checkbox`   | `@labcat2020/rocketship-svelte/components/Checkbox`   | `Checkbox.astro`   |
| `Radio`      | `@labcat2020/rocketship-svelte/components/Radio`      | `Radio.astro`      |
| `RadioGroup` | `@labcat2020/rocketship-svelte/components/RadioGroup` | — (Svelte-first)   |
| `FileInput`  | `@labcat2020/rocketship-svelte/components/FileInput`  | `FileInput.astro`  |
| `RangeInput` | `@labcat2020/rocketship-svelte/components/RangeInput` | `RangeInput.astro` |

Import components from their `./components/*` subpaths. Those subpaths are the package's public surface; deep imports such as `@labcat2020/rocketship-svelte/src/components/Container.svelte` are not exported and will not resolve.

```svelte
<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Grid from '@labcat2020/rocketship-svelte/components/Grid'
  import Card from '@labcat2020/rocketship-svelte/components/Card'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import Button from '@labcat2020/rocketship-svelte/components/Button'
</script>

<Container as="main" size="content" padded>
  <Typography as="article">
    <h1>Title</h1>
    <p>Body copy.</p>
  </Typography>
  <Grid columns={3}>
    <Card>…</Card>
    <Card>…</Card>
    <Card>…</Card>
  </Grid>
  <Button variant="primary">Continue</Button>
</Container>
```

Each component spreads unknown attributes onto its rendered element and composes an incoming `class` with its BEM block.

| Component    | Props                                                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Container`  | `as` (`div`, `section`, `main`, `article`, `header`, `footer`, `nav`), `size` (`default`, `content`, `wide`, `full`), `padded`, `flush`, `class`    |
| `Grid`       | `as` (`div`, `ul`, `ol`), `columns` (`2`, `3`, `4`), `class`                                                                                        |
| `Card`       | `as` (`div`, `article`, `section`, `li`), `media` snippet, `meta` snippet, `children` snippet, `class`                                              |
| `Typography` | `as` (`div`, `section`, `article`), `html`, `class`                                                                                                 |
| `Button`     | `href`, `variant` (`primary`, `secondary`, `ghost`, `danger`), `size` (`small`, `medium`, `large`), `disabled`, `type`, `class`                     |
| `Alert`      | `variant` (`info`, `success`, `warning`, `error`), `role` (`alert`, `status`, `note`), `class`                                                      |
| `Stack`      | `as` (`div`, `ul`, `ol`), `gap` (`small`, `medium`, `large`, `xlarge`), `class`                                                                     |
| `Table`      | `striped`, `caption` snippet, `children` snippet, `class`                                                                                           |
| `Scroll`     | `vertical`, `children` snippet, `class`                                                                                                             |
| `Popover`    | `children` snippet, `class`                                                                                                                         |
| `Tooltip`    | `children` snippet, `class`                                                                                                                         |
| `Dialog`     | `role` (`alertdialog`), `children` snippet, `class`                                                                                                 |
| `Menu`       | `trigger` snippet, `children` snippet, `button` (the button’s attributes), `class` and other attributes (menu panel)                                |
| `Input`      | `type` (`text`, `email`, `password`, `number`, `search`, `url`, `tel`), `value` (`bind:value`), `aria-invalid`, `class`                             |
| `Textarea`   | `value` (`bind:value`), `aria-invalid`, `class`                                                                                                     |
| `Select`     | `value` (`bind:value`), `children` snippet, `class`                                                                                                 |
| `Figure`     | `caption` snippet, `children` snippet, `class`                                                                                                      |
| `Fieldset`   | `legend` snippet, `children` snippet, `class`                                                                                                       |
| `Field`      | `inline`, `children` snippet, `class`                                                                                                               |
| `Label`      | `for`, `required`, `children` snippet, `class`                                                                                                      |
| `Checkbox`   | `checked` (`bind:checked`), `value`, `group` (`bind:group` array), `disabled`, `required`, `aria-invalid` (derives `rs-checkbox--invalid`), `class` |
| `Radio`      | `checked` (`bind:checked`), `value`, `group` (`bind:group`), `disabled`, `required`, `aria-invalid` (derives `rs-radio--invalid`), `class`          |
| `RadioGroup` | `group` (`bind:group`), `name`, `legend` snippet, `children` snippet, `aria-invalid` (marks every radio), `class`                                   |
| `FileInput`  | `files` (`bind:files`), `aria-invalid` (derives `rs-file-input--invalid`), `class`                                                                  |
| `RangeInput` | `value` (`bind:value`), `aria-invalid` (derives `rs-range-input--invalid`), `class`                                                                 |

### `Container`

`Container` stops content getting too wide, centres it, and adds space on each side. `size` sets the widest the content gets: `default` (1000px), `content` (600px, 800px from 992px), `wide` (1200px) or `full`. `padded` adds space above and below, and `flush` removes the space on each side while staying clear of the device safe areas. The classes are `rs-container--<size>`, `rs-container--padded` and `rs-container--flush`.

The hooks are `--rs-container-gutter`, `--rs-container-padding-block`, `--rs-container-padding-block-start` and `--rs-container-padding-block-end`.

```svelte
<Container size="content" padded>…</Container>
```

### `Typography` `html` prop

`Typography` keeps the `html` prop: pass a string and it renders as raw markup inside the wrapper, taking precedence over the `children` snippet. It is the Svelte equivalent of the Astro component's `set:html`.

**Sanitize before you pass it.** The prop renders trusted HTML verbatim and does not sanitize its input, so it is only safe for content you control or content already sanitized at the boundary. Never pass unsanitized user input, request data, or third-party HTML through it — run it through a sanitizer (for example DOMPurify) first, or render structured markup with the `children` snippet instead.

### `Typography` styling

The tag rules are scoped with `:where(.rs-typography)`, so they weigh no more than the tag itself. A component or class of your own inside the prose keeps its own styles. To override a tag rule, any class selector is enough.

### `Field`

`Field` holds one form control with its label, hint and error, and spaces them out. You write each element and link them yourself: `for` on the label, `aria-describedby` on the control, and `rs-field__hint` or `rs-field__error` on the text. An error also sets `aria-invalid="true"` on the control, and `required` and `disabled` go on the control. `inline` puts the control first with the text beside it, for checkboxes and radios.

```svelte
<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'

  let email = $state('')
</script>

<Field>
  <Label for="email">Work email</Label>
  <Input id="email" type="email" aria-describedby="email-hint" bind:value={email} />
  <p class="rs-field__hint" id="email-hint">We send deployment alerts here.</p>
</Field>
```

CSS hooks: `--rs-field-gap`, `--rs-field-inline-gap`, `--rs-field-hint-color`, `--rs-field-error-color`, `--rs-field-error-font-weight`.

### `Label`

`Label` is always a `<label>`. `required` adds a decorative asterisk that screen readers skip, so set `required` on the control too and say once per form what the asterisk means. To mark an optional field, write your own words in `<span class="rs-label__optional">(optional)</span>` inside the label.

CSS hooks: `--rs-label-color`, `--rs-label-font-weight`, `--rs-label-required-color`, `--rs-label-optional-color`.

Both controls also work standalone. Each has one size and inherits the page's font. The error state comes only from `aria-invalid="true"`, which adds `rs-input--invalid` or `rs-textarea--invalid`; there is no `invalid` prop. `Textarea` takes its starting text from `value`, not from content between its tags. Spacing, borders and colours change through the `--rs-input-*` and `--rs-textarea-*` hooks.

### `Button`

`href` decides the element: with it `Button` is an `<a>`, without it a `<button>` with `type="button"`. There is no `as` prop. `disabled` sets the native attribute on a button. On a link it drops the `href` and adds `role="link"`, `aria-disabled="true"`, `tabindex="-1"` and `rs-button--disabled`.

```svelte
<Button>Deploy</Button>
<Button variant="danger">Delete deploy</Button>
<Button href="/deploys/483/log" variant="secondary" size="small">View the deploy log</Button>
```

The sizes are fixed: `small` is 32px tall, `medium` is the height of a text input and `large` is 48px with bigger text. The defaults, `primary` and `medium`, emit no modifier class.

### `Card`

`Card` is a panel that is a `div` by default: use `as="li"` for a set of cards in `<Grid as="ul">`, and `as="article"` for a card that stands alone. The `media` snippet renders first, edge to edge, with no wrapper, so write `rs-card__media` on the element yourself. The `children` snippet holds `rs-card__title` and `rs-card__description`, and the `meta` snippet sits at the bottom. A clickable card has one link, `rs-card__link`, inside the title, and it covers the whole card.

```svelte
<Card>
  {#snippet media()}
    <img class="rs-card__media" src="/build.webp" alt="" width="1200" height="675" />
  {/snippet}
  <h2 class="rs-card__title"><a class="rs-card__link" href="/builds/482">Build 482</a></h2>
  <p class="rs-card__description">Deployed to production.</p>
  {#snippet meta()}<time datetime="2026-03-30">30 March 2026</time>{/snippet}
</Card>
```

### `Alert`

`Alert` is a fixed `div` styling the message, never the markup inside it. It takes no title prop, title snippet or content wrapper: write the elements yourself and apply `rs-alert__title` and `rs-alert__description`, choosing the heading level the page outline needs.

```svelte
<Alert variant="warning">
  <h2 class="rs-alert__title">Check your quota</h2>
  <p class="rs-alert__description">
    You have used 85% of your build minutes. Upgrade or wait for the next cycle.
  </p>
</Alert>
```

`role` is opt-in and is never derived from the variant: pass `alert` or `status` when the content is injected dynamically. The default `info` variant emits no modifier class, because the base class is the default.

### `Stack`

`Stack` is a flex column whose `gap` owns the space between its children, so components keep no outer margins and the page decides the rhythm. `gap` accepts `small` (8px), `medium` (16px, the default, which emits no modifier), `large` (24px) and `xlarge` (40px). Render it as `ul` or `ol` to get list semantics, and it adds `role="list"` so Safari/VoiceOver keep them despite `list-style: none`.

```svelte
<Stack as="ul" gap="small">
  <li>Deploy the preview.</li>
  <li>Run the smoke tests.</li>
</Stack>
```

### `Disclosure`

`Disclosure` is always the browser's own `<details>` element, so it opens and closes with a keyboard and screen readers without a script. `open` and `name` are native attributes that pass straight through, and the browser owns the open state from then on. The `summary` snippet renders as `<summary class="rs-disclosure__summary">`, first; leave it out and the browser shows its own label. Write body text as `<p class="rs-disclosure__description">`.

```svelte
<script lang="ts">
  import Disclosure from '@labcat2020/rocketship-svelte/components/Disclosure'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
</script>

<Stack gap="small">
  <Disclosure name="plans" open>
    {#snippet summary()}Which plan fits a small team?{/snippet}
    <p class="rs-disclosure__description">Starter covers five seats.</p>
  </Disclosure>
  <Disclosure name="plans">
    {#snippet summary()}Can I change plans later?{/snippet}
    <p class="rs-disclosure__description">Yes. Upgrades apply immediately.</p>
  </Disclosure>
</Stack>
```

There is no Accordion component: Disclosures that share a `name` keep one open at a time.

**Breaking changes** from the earlier Svelte-first version: the `Accordion` component and its export are gone (share a `name` instead), as are the `as` prop, the `summary` string and `summarySlot` snippet (use the `summary` snippet), `bind:open` (`open` is a plain attribute; listen with `ontoggle`), and the `rs-disclosure__label`, `rs-disclosure__indicator`, `rs-disclosure__panel` and `rs-accordion` classes. The `DisclosureTag`, `AccordionMode`, `AccordionTag`, `AccordionItem` and `AccordionContext` types are removed; `DisclosureProps` is new.

### `Grid`

`Grid` lays out cards or other content in equal columns. It has one column, then two from 500px; `columns={3}` or `columns={4}` adds the third or fourth from 700px. It measures its container, not the screen, so place it inside a `Container`. Render it as `ul` or `ol` to get list semantics, and it adds `role="list"` so Safari/VoiceOver keep them despite `list-style: none`. Set `--rs-grid-gap` to change the space between items.

```svelte
<Grid as="ul" columns={3}>
  <li>Production</li>
  <li>Staging</li>
  <li>Preview</li>
</Grid>
```

### `Popover`

`Popover` is a `<div popover="auto">` with the `.rs-popover` block and no role. It ships no JavaScript: a button with `popovertarget` set to its `id` opens and closes it, and the Escape key or a click outside closes it. Write the content yourself with `rs-popover__title` and `rs-popover__description`. Pass `popover="manual"` so only its button closes it. In browsers with CSS anchor positioning the panel sits under its button; elsewhere it shows in the middle of the screen.

```svelte
<Button popovertarget="build-482">Build 482</Button>
<Popover id="build-482">
  <h2 class="rs-popover__title">Build 482 passed</h2>
  <p class="rs-popover__description">Finished in 3 minutes on main.</p>
</Popover>
```

### `Tooltip`

`Tooltip` is a `<span class="rs-tooltip">` around the element you want to describe and its text. You write both: give the text the `rs-tooltip__content` class, `role="tooltip"` and an `id`, and set `aria-describedby` on the element to that `id`. If the tooltip is that element’s only name, use `aria-labelledby` instead.

```svelte
<Tooltip>
  <Button aria-describedby="tooltip-deploy">Deploy</Button>
  <span class="rs-tooltip__content" role="tooltip" id="tooltip-deploy">
    Builds the main branch and publishes it to production.
  </span>
</Tooltip>
```

CSS shows the tooltip on hover and focus. The one thing CSS cannot do is hide it on the Escape key, so the component listens on `document`, with one set of listeners however many tooltips are on the page. Escape adds `rs-tooltip--dismissed`, and the tooltip opens again once the pointer and focus have both left it. Without JavaScript only Escape is lost.

### `Dialog`

`Dialog` is the browser's own `<dialog>` with the `.rs-dialog` block. It ships no JavaScript: a button with `command="show-modal"` and `commandfor` set to its `id` opens it as a modal, and the Escape key closes it. Put the closing buttons in a `<form method="dialog">`. Write the content yourself with `rs-dialog__title`, `rs-dialog__description`, `rs-dialog__actions` and `rs-dialog__close`. Set `role="alertdialog"` for a confirmation that interrupts.

```svelte
<Button command="show-modal" commandfor="delete-project">Delete project</Button>
<Dialog id="delete-project" role="alertdialog" aria-labelledby="delete-project-title">
  <h2 class="rs-dialog__title" id="delete-project-title">Delete Apollo?</h2>
  <form class="rs-dialog__actions" method="dialog">
    <Button type="submit" variant="secondary" value="cancel">Cancel</Button>
    <Button type="submit" value="delete">Delete project</Button>
  </form>
</Dialog>
```

### `Menu`

`Menu` is a `Button` that opens a `Popover` with `role="menu"`, following the WAI-ARIA menu button pattern. It is Svelte-first and provisional. Write the items yourself in the `children` snippet: links and buttons with `class="rs-menu__item"`, `role="menuitem"` and `tabindex="-1"`. The `trigger` snippet is the button's content, and `button` takes the button's attributes (`variant`, `size`, `disabled`, `aria-label`, `onclick` and the rest). `class` and other attributes land on the menu panel.

```svelte
<Menu button={{ variant: 'secondary' }}>
  {#snippet trigger()}Your account{/snippet}
  <a class="rs-menu__item" role="menuitem" tabindex="-1" href="/treehouses">My treehouses</a>
  <button class="rs-menu__item" role="menuitem" tabindex="-1" type="button" onclick={logOut}>
    Log out
  </button>
</Menu>
```

Opening moves focus to the first item. The up and down arrows move between items and wrap, Home and End jump to the ends, and Tab closes the menu. Escape, a click outside or choosing an item closes it and returns focus to the button, unless you clicked something else that takes focus. Items with `aria-disabled="true"` are skipped by the arrow keys, Home and End and opening, and a click, Enter or Space on them is prevented and leaves the menu open. The menu is named by its button, so an icon button needs an `aria-label`. Opening with a click works before hydration; the keyboard behaviour needs the script.

### `Select`

`Select` is one native `<select>` with the `.rs-select` block, so `class`, `id` and every `aria-*` attribute land on the control itself. It takes its options through the `children` snippet, plain `<option>` and `<optgroup>` included. There is no custom listbox, so keyboard, screen-reader and mobile behaviour are the platform's.

```svelte
<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import Select from '@labcat2020/rocketship-svelte/components/Select'

  let team = $state('')
</script>

<Field>
  <Label for="team">Team</Label>
  <Select id="team" name="team" aria-describedby="team-hint" bind:value={team}>
    <option value="" disabled selected>Choose a team</option>
    <optgroup label="Engineering">
      <option value="frontend">Frontend</option>
      <option value="backend">Backend</option>
    </optgroup>
  </Select>
  <p class="rs-field__hint" id="team-hint">Controls which runbooks appear in your sidebar.</p>
</Field>
```

The chevron is painted with two `linear-gradient` background layers coloured by `--rs-select-icon-color`, so no icon element exists to hide from assistive tech and the chevron dims with the control's own `opacity` when disabled. Forced-colours mode drops background images, so the component falls back to the native arrow there.

`multiple`, or a native `size` above one, renders a list box. The component derives `rs-select--list` from it, which removes the chevron and its reserved space.

The error state comes only from `aria-invalid`. Set `aria-invalid="true"` on the control and it paints `rs-select--invalid`. There is no `invalid` prop and no `:invalid` styling, because a required select with an empty placeholder matches `:invalid` on load.

`value` is `bind:value`-able: a string for a single select, an array of strings when `multiple` is set. The component renders no option of its own, so a placeholder is an `<option value="" disabled>` you write yourself.

### `Figure`

`Figure` is a `<figure>` carrying the `.rs-figure` block, so `class`, `id` and every `aria-*` attribute land on it. Put `rs-figure__media` on the image (or `<video>`, `<svg>`, or a `<picture>`'s `<img>`); without it the media is unstyled. The `caption` snippet renders a `<figcaption class="rs-figure__caption">` after the media. The figure is as wide as its media, so the caption wraps to fit, and media stops at 80% of the viewport height (`--rs-figure-media-max-block-size`).

```svelte
<Figure>
  <img class="rs-figure__media" src="/pad.webp" width="1200" height="795" alt="A rocket on its launch pad at sunset." />
  {#snippet caption()}
    On the pad, March 2026. <cite>NASA</cite>
  {/snippet}
</Figure>
```

### `Fieldset`

`Fieldset` groups controls under one name without drawing a box: the block resets the native chrome and its `gap` owns the spacing, so a group reads like the Fields around it. Put it in a `Card` when a panel is wanted. The `legend` snippet renders as the fieldset's first child, which is the only position the browser accepts; with no snippet the group renders no legend and can be named by an external heading through `aria-labelledby`.

```svelte
<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Fieldset from '@labcat2020/rocketship-svelte/components/Fieldset'
  import Input from '@labcat2020/rocketship-svelte/components/Input'
  import Label from '@labcat2020/rocketship-svelte/components/Label'

  let name = $state('Ada Lovelace')
</script>

<Fieldset>
  {#snippet legend()}Billing contact{/snippet}
  <Field>
    <Label for="billing-name">Full name</Label>
    <Input id="billing-name" name="billing-name" aria-describedby="billing-name-hint" bind:value={name} />
    <p class="rs-field__hint" id="billing-name-hint">Appears on every invoice.</p>
  </Field>
</Fieldset>
```

`disabled` is the native attribute, spread through `...attrs` rather than declared as a prop. It disables every control inside the group and leaves them out of the submitted form data, with no wiring of its own. The browser exempts controls inside the legend from that state, so an action there stays operable, and the legend itself stays readable.

A group's hint or error belongs to the fieldset: write `<p class="rs-fieldset__hint">` or `<p class="rs-fieldset__error">` after the legend and point at it with `aria-describedby` on the fieldset. Consecutive fieldsets go in `<Stack gap="xlarge">`, because the space between groups has to exceed the space within them.

### `Table`

`Table` is one `<table>` carrying the `.rs-table` block, so `class`, `id` and every `aria-*` attribute land on the table itself. It renders no wrapper: a table that can outgrow its column belongs in `Scroll`, which owns the sideways scrolling. `striped` is the only variant, and striping carries no meaning. There is no `compact` or `hover` prop, because density hooks (`--rs-table-cell-padding-block`) and row highlights are not part of the reviewed API.

The consumer writes the rows and their element classes: `rs-table__column-header` and `rs-table__column-header--numeric` on `<th scope="col">`, `rs-table__row-header` on `<th scope="row">`, `rs-table__cell` and `rs-table__cell--numeric` on `<td>`, and `rs-table__body-row` / `rs-table__foot-row` on the rows. A row styles its cells only by setting variables the cells inherit, so a foot row sets `--rs-table-cell-font-weight` and the last row drops its divider that way. Numeric classes set `text-align: end` and `tabular-nums`, so write them on both the cells and their header.

The `caption` snippet renders a `<caption class="rs-table__caption">` as the table's first child. The caption names the table; when a heading already names it, omit the caption and point `aria-labelledby` at the heading instead.

```svelte
<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
</script>

<Container size="content" padded>
  <Stack>
    <Scroll tabindex="0" role="region" aria-labelledby="usage-caption">
      <Table striped>
        {#snippet caption()}<span id="usage-caption">Build usage this month</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Project</th>
            <th class="rs-table__column-header rs-table__column-header--numeric" scope="col">
              Builds
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="rs-table__body-row">
            <th class="rs-table__row-header" scope="row">Docs site</th>
            <td class="rs-table__cell rs-table__cell--numeric">142</td>
          </tr>
        </tbody>
      </Table>
    </Scroll>
  </Stack>
</Container>
```

### `Scroll`

`Scroll` scrolls sideways when its content is too wide, and up and down as well when `vertical` is set, capped by `--rs-scroll-max-block-size` (default `70dvh`). It paints nothing but the focus ring: no border, padding or background, so it can wrap anything. Scrolling belongs to whoever places the content, so components never scroll themselves — a table that overflows goes inside `Scroll` rather than being made `display: block`.

The consumer makes the region focusable and names it: write `tabindex="0"`, `role="region"` and `aria-labelledby` yourself, pointing at a caption or heading. `vertical` is the only prop.

```svelte
<h2 id="notes-heading">Release notes</h2>
<Scroll vertical tabindex="0" role="region" aria-labelledby="notes-heading">
  <Stack>…</Stack>
</Scroll>
```

### `Checkbox` and `Radio`

Each is one native `<input>` with the `.rs-checkbox` or `.rs-radio` block, so `class`, `id`, `name` and every `aria-*` attribute land on the control itself. There is no wrapper label, hidden input or sibling selector, so the tick, dash and dot are the input's own `::before`, shaped with `clip-path` and painted from `--rs-checkbox-mark-color` / `--rs-radio-mark-color`. The mark follows the theme instead of being baked into an SVG.

```svelte
<script lang="ts">
  import Checkbox from '@labcat2020/rocketship-svelte/components/Checkbox'
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'

  let summary = $state(true)
</script>

<Field inline>
  <Checkbox id="checkbox-summary" name="summary" bind:checked={summary} />
  <Label for="checkbox-summary">Email me a monthly summary</Label>
</Field>
```

A choice row is `<Field inline>`: the control goes first, then the `Label`, hint and error. Field's inline modifier turns the block into a two-column grid so the text sits beside the box, and shifts the Label's first line down by `--rs-label-offset` so it centres on the 24px control.

The box is 24px through `--rs-checkbox-size` / `--rs-radio-size`, which meets WCAG 2.2 target size on its own. `--rs-checkbox-border-width`, `--rs-checkbox-border-radius`, `--rs-radio-border-width` and `--rs-radio-border-radius` keep the edge and corners tunable, and the background and edge colours read from `--rs-checkbox-bg` / `--rs-radio-bg` and `--rs-checkbox-border-color` / `--rs-radio-border-color`.

`indeterminate` is never a prop. There is no HTML attribute for it and `aria-checked` is not allowed on a native checkbox, so a prop could only paint a dash while assistive tech still announced "not checked". Set the DOM property instead, and `.rs-checkbox:indeterminate` paints the dash:

```js
document.getElementById('notify-all').indeterminate = true
```

Bind an array to `group` on several checkboxes and each box adds or removes its `value`:

```svelte
<Checkbox value="builds" bind:group={topics} />
<Checkbox value="security" bind:group={topics} />
```

`bind:group` picks one value out of a set: bind the same variable on every radio and the set holds the choice, so checking one writes its value and the others uncheck. `RadioGroup` is the fieldset form of the same idea — it owns the variable, gives every radio one shared `name` so arrow keys move between them, and can mark them all invalid together:

```svelte
<script lang="ts">
  import Radio from '@labcat2020/rocketship-svelte/components/Radio'
  import RadioGroup from '@labcat2020/rocketship-svelte/components/RadioGroup'

  let delivery = $state('standard')
</script>

<RadioGroup bind:group={delivery}>
  {#snippet legend()}Delivery{/snippet}
  <Radio value="standard" />
  <Radio value="express" />
</RadioGroup>
```

Use `bind:group` alone when the options are already inside a `Fieldset` you control; use `RadioGroup` when you want the group's `legend`, its shared `name` and its `aria-invalid` in one component. Inside a group the radios read and write the group's value, so bind the variable on `RadioGroup` and give the radios only their `value`. A `Radio` with no `value` is the plain native control and takes `checked` as a normal bindable prop.

A group's `name` is generated (`rs-radio-group-…`) so the radios it contains share one name for exclusivity and arrow-key movement, and it never repeats in the DOM; pass `name` to keep your own. A group is in error when the `<fieldset>` itself carries `aria-invalid`, which marks every radio in it — a radio's own `aria-invalid` still wins. There is no `invalid` prop, exactly as for `Radio` and `Fieldset`.

The error state comes only from `aria-invalid`, like every other reviewed control. Set `aria-invalid="true"` on the control and it paints `--invalid`. Forced colours restore `appearance: auto` and drop the painted mark, so high-contrast users get the native control back.

### `FileInput`

`FileInput` is one native `<input type="file">` with the `.rs-file-input` block: no wrapper, no hidden input, so `class`, `id`, `name`, `accept`, `multiple` and every `aria-*` attribute land on the control itself. The box takes the surface colour and the control border, and the browse button is the input's own `::file-selector-button`, styled as the library's pill.

```svelte
<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import FileInput from '@labcat2020/rocketship-svelte/components/FileInput'
  import Label from '@labcat2020/rocketship-svelte/components/Label'

  let notes = $state<FileList | null>(null)
  const chosen = $derived(notes ? [...notes].map((file) => file.name) : [])
</script>

<Field>
  <Label for="notes">Release notes</Label>
  <FileInput
    id="notes"
    name="notes"
    accept="application/pdf"
    multiple
    aria-describedby="notes-hint"
    bind:files={notes}
  />
  <p class="rs-field__hint" id="notes-hint">
    {chosen.length ? `Attached: ${chosen.join(', ')}` : 'PDF only. You can attach several files.'}
  </p>
</Field>
```

`files` is the platform's `FileList`, bound with `bind:files`. The component never invents a file: the picker fills the list, and the consumer reads the names back from it. The browser prints one name itself, or a file count when `multiple` is set, so list the names when the exact selection matters.

Set `files` back to `null` to clear the selection. A file input does not accept a `files` assignment, so the component clears its value instead, which removes both the list and the printed text in one write. For the same reason the control always starts empty: only the picker can fill the list.

The error state comes only from `aria-invalid`, like every other reviewed control: it reassigns the box's border colour to `color-danger-accent` and leaves the browse button alone, so the error never reads as a destructive action. Disabled dims the whole control to `opacity: 0.55` and the platform blocks the picker; the component never uses `pointer-events`.

### `RangeInput`

`RangeInput` is one native `<input type="range">` with the `.rs-range-input` block. `min`, `max` and `step` are native attributes, so the platform clamps and snaps the value: the component re-implements none of those rules. The track is a 4px guide through `--rs-range-input-track-height`, and the thumb is a 24px ringed handle through `--rs-range-input-thumb-size`, which meets WCAG 2.2 target size on its own.

```svelte
<script lang="ts">
  import Field from '@labcat2020/rocketship-svelte/components/Field'
  import Label from '@labcat2020/rocketship-svelte/components/Label'
  import RangeInput from '@labcat2020/rocketship-svelte/components/RangeInput'

  let workers = $state(4)
</script>

<Field>
  <Label for="workers">Build workers</Label>
  <RangeInput
    id="workers"
    name="workers"
    min={1}
    max={8}
    aria-describedby="workers-hint"
    bind:value={workers}
  />
  <p class="rs-field__hint" id="workers-hint">Each worker runs one build at a time.</p>
</Field>
```

`value` is a number and is `bind:value`-able. The thumb's position is the value, so write the number out beside the slider when the exact figure matters — a hint or an `<output>` you own. The component paints no progress fill, because WebKit and Chromium have no part for it. There are no tick marks either: a browser draws a `datalist`'s ticks only on the native slider, so `step` does the snapping and a visible scale would be a separate feature.

A write outside `min`/`max`, or between two steps, is clamped or snapped by the platform, and the bound value adopts the number the thumb actually shows, so an output written from the state never disagrees with the slider. With no value given, the state adopts the platform default the slider displays.

The error state comes only from `aria-invalid`, and it turns both edges of the control: the track and the thumb's ring read `color-danger-accent`, since a slider with one red edge out of two reads as two states. Forced colours fall back to the native slider, because repainting the track in the page colour would leave the thumb floating.

## Install

```bash
npm install @labcat2020/rocketship-svelte @labcat2020/rocketship
```

## Usage

Import the base styles (tokens + default theme) once in your app, exactly as with the Astro package:

```js
import '@labcat2020/rocketship/styles'
```

Inside a component's `<style lang="scss">` block, import the shared mixin barrel:

```scss
@use '@labcat2020/rocketship/styles/mixins' as *;
```

`./styles/mixins` is a stable export of `@labcat2020/rocketship` and resolves to `src/styles/mixins.scss`, the barrel that forwards the functions, breakpoint, container-query, and typography mixins. Import the barrel — never individual partials under `mixins/`.

## Theming

Theming is CSS-variable based and unchanged from the Astro library. Components reference the global `--rs-*` tokens and expose `--rs-<component>-*` override hooks. Adopters can override tokens and component variables from `:root` or any ancestor.

## Scripts

```bash
pnpm build   # compile TypeScript
pnpm check   # svelte-check
pnpm test    # node --test
```
