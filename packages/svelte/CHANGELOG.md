# Changelog

## 1.0.0

### Breaking changes

#### The accent colour is now orange

This changes how every app looks. It comes from `@labcat2020/rocketship` 1.0.0. Buttons and other accent parts were blue.

`--rs-color-accent-text` no longer follows `--rs-color-accent`. If you change the accent, set all four variables, after you import the styles. This keeps the old blue:

```css
:root {
  --rs-color-accent: light-dark(#2f5bdb, #4f89ff);
  --rs-color-accent-contrast: light-dark(#ffffff, #060b18);
  --rs-color-accent-text: light-dark(#2f5bdb, #4f89ff);
  --rs-color-accent-hover: light-dark(#284dba, #699bff);
}
```

If your own CSS uses `--rs-color-accent` for text, use `--rs-color-accent-text` instead.

#### Svelte 5.57.0 or later

The package now lists `svelte` `^5.57.0` as a peer dependency. `Radio` and `RadioGroup` do not work on older versions.

#### Accordion is removed

`Accordion`, its types (`AccordionMode`, `AccordionTag`, `AccordionItem`, `AccordionContext`) and `getAccordion`, `setAccordion` and `hasAccordion` are gone. Put Disclosures in a Stack. To allow only one open at a time, give them the same `name`. Without `name`, any number can be open.

Before:

```svelte
<Accordion mode="single">
  <Disclosure summary="Plans">Starter covers five seats.</Disclosure>
  <Disclosure summary="Billing">We bill monthly.</Disclosure>
</Accordion>
```

After:

```svelte
<Stack gap="small">
  <Disclosure name="faq">
    {#snippet summary()}Plans{/snippet}
    <p class="rs-disclosure__description">Starter covers five seats.</p>
  </Disclosure>
  <Disclosure name="faq">
    {#snippet summary()}Billing{/snippet}
    <p class="rs-disclosure__description">We bill monthly.</p>
  </Disclosure>
</Stack>
```

#### Disclosure

- `summary` is a snippet, not a string. It replaces `summarySlot`. Always pass it.
- `as` and `bind:open` are gone. Pass `open`, and listen to `ontoggle` if you need the state.
- The `rs-disclosure__label`, `__indicator` and `__panel` elements are gone. Content has no wrapper. `rs-disclosure__description` is new, for your paragraphs.
- The `-summary-padding-*` and `-panel-padding-*` variables are now `--rs-disclosure-padding-block` and `--rs-disclosure-padding-inline`.
- The `--rs-disclosure-*font-size` variables are gone.

Before:

```svelte
<Disclosure summary="Details" bind:open>More about this build.</Disclosure>
```

After:

```svelte
<Disclosure {open} ontoggle={(event) => (open = event.currentTarget.open)}>
  {#snippet summary()}Details{/snippet}
  <p class="rs-disclosure__description">More about this build.</p>
</Disclosure>
```

#### Field

Field is now only a layout box. You write the label, control, hint and error, and you link them with ids.

- Removed props: `as`, `id`, `label`, `hint`, `error`, `hintId`, `errorId`, `required`, `optional`, `requiredText`, `optionalText`, `disabled`, `labelSlot`, `hintSlot` and `errorSlot`.
- `children` no longer receives control props.
- Put `required`, `disabled`, `aria-invalid` and `aria-describedby` on the control. To disable a group, use `<Fieldset disabled>`.
- The `FieldTag` and `FieldControlProps` types, the `rs-field__label`, `rs-field__control` and `rs-field--disabled` classes, and the `-hint-font-size` and `-error-font-size` variables are gone.

Before:

```svelte
<Field label="Email" hint="Used for build alerts." error="Enter an email address." required>
  {#snippet children(control)}
    <Input type="email" {...control} bind:value={email} />
  {/snippet}
</Field>
```

After:

```svelte
<Field>
  <Label for="email" required>Email</Label>
  <Input
    id="email"
    type="email"
    required
    aria-invalid="true"
    aria-describedby="email-hint email-error"
    bind:value={email}
  />
  <p class="rs-field__hint" id="email-hint">Used for build alerts.</p>
  <p class="rs-field__error" id="email-error">Enter an email address.</p>
</Field>
```

#### Label

- `as`, `optional`, `requiredText`, `optionalText` and the `LabelTag` type are gone. Label is always a `<label>`.
- `required` only draws the asterisk. There is no hidden "(required)" text, so put `required` on the control too.
- Label is now inline and takes your font size. Put it in a Field to sit above its control.
- The `rs-label__sr-only` class and the `--rs-label-font-size`, `-gap` and `-line-height` variables are gone.

Before:

```svelte
<Label for="nickname" optional>Nickname</Label>
```

After:

```svelte
<Label for="nickname">Nickname <span class="rs-label__optional">(optional)</span></Label>
```

#### Input and Textarea

- `size`, `invalid`, `InputSize` and `TextareaSize` are gone. Use `aria-invalid="true"` for errors.
- A `value` you do not set is now `undefined`, not `''`.
- They no longer fill the width of their parent, and have no minimum height. Inside a Field they still stretch. Use `rows` to make a Textarea taller.
- An invalid control now has a red border only, without a tinted background.
- The size, `-font-size`, `-min-height`, `-placeholder-color`, `-focus-*` and `--rs-textarea-resize` variables are gone.
- Set `--rs-input-border-color` or `--rs-textarea-border-color` on the control, not on `:root`:

```css
input.rs-input {
  --rs-input-border-color: #4f5b7d;
}
```

Before:

```svelte
<Input size="lg" invalid bind:value={name} />
```

After:

```svelte
<Input aria-invalid="true" bind:value={name} />
```

#### Table

- The component is now the `<table>`. `class` and other attributes land on it.
- Give your rows and cells their classes, or they get no padding, borders or stripes.
- `caption` is a snippet, not a string.
- `compact`, `hover`, `label`, `as` and `TableTag` are gone. For compact rows, set `--rs-table-cell-padding-block`.
- Table no longer scrolls. Wrap it in Scroll and add `tabindex`, `role` and a name yourself.
- `rs-table-holder`, and the `-focus-ring-color`, `-font-size`, `-head-color`, `-head-border-width`, `-hover-bg` and `-compact-padding-*` variables, are gone. `--rs-table-striped-bg` is now `--rs-table-stripe-bg`; set it on `.rs-table--striped`.
- Header cells now wrap long text.

Before:

```svelte
<Table caption="Deployments" striped>
  <thead>
    <tr><th>Build</th><th>Seconds</th></tr>
  </thead>
  <tbody>
    <tr><td>Web</td><td>42</td></tr>
  </tbody>
</Table>
```

After:

```svelte
<Scroll tabindex={0} role="region" aria-labelledby="deployments">
  <Table striped>
    {#snippet caption()}<span id="deployments">Deployments</span>{/snippet}
    <thead>
      <tr>
        <th scope="col" class="rs-table__column-header">Build</th>
        <th scope="col" class="rs-table__column-header rs-table__column-header--numeric">Seconds</th>
      </tr>
    </thead>
    <tbody>
      <tr class="rs-table__body-row">
        <th scope="row" class="rs-table__row-header">Web</th>
        <td class="rs-table__cell rs-table__cell--numeric">42</td>
      </tr>
    </tbody>
  </Table>
</Scroll>
```

Put `rs-table__foot-row` on a totals row in `<tfoot>`.

#### Figure

- `caption` is a snippet. It replaces `captionSlot`.
- There is no media wrapper. Put `rs-figure__media` on your image, or it is not sized for you.
- The figure is as wide as its media, and has no bottom margin.
- `as`, `variant`, `captionAlign`, their types, and the `rs-figure--bordered` and `rs-figure__caption--center` classes are gone. For a border or a centred caption, use your own CSS.
- The `--rs-figure-media-border-*` and `--rs-figure-caption-font-size*` and `-line-height` variables are gone.

Before:

```svelte
<Figure caption="Build times">
  <img src="/chart.png" alt="Build times fell in May" />
</Figure>
```

After:

```svelte
<Figure>
  <img class="rs-figure__media" src="/chart.png" alt="Build times fell in May" />
  {#snippet caption()}Build times{/snippet}
</Figure>
```

#### Button

- `as` and `ButtonTag` are gone. With `href` it is a link. Without `href` it is a button.
- `rs-button--primary` and `rs-button--medium` are no longer added. Style `.rs-button` instead.
- `small` and `medium` text now takes your font size. `large` uses the large font size.
- `--rs-button-min-height` is now `--rs-button-min-block-size`. The `--rs-button-*-sm`, `-md`, `-lg` and `-cq` variables, `--rs-button-line-height` and `--rs-button-focus-ring-color` are gone.

Before:

```svelte
<Button as="a" href="/docs">Docs</Button>
```

After:

```svelte
<Button href="/docs">Docs</Button>
```

#### Card

- The default tag is `div`, not `article`. Pass `as="article"` to keep it.
- There is no media wrapper. Put `rs-card__media` on your image. It is cropped to 16:9; change this with `--rs-card-media-aspect-ratio`.
- There is no content wrapper. The `rs-card__content` and `rs-card__token` classes and the `--rs-card-content-gap` and `--rs-card-media-min-height` variables are gone.

Before:

```svelte
<Card>
  {#snippet media()}<img src="/shot.png" alt="" />{/snippet}
  <h3 class="rs-card__title">Release 12</h3>
</Card>
```

After:

```svelte
<Card as="article">
  {#snippet media()}<img class="rs-card__media" src="/shot.png" alt="" />{/snippet}
  <h3 class="rs-card__title">Release 12</h3>
</Card>
```

#### Container and Typography

- `rs-container--full-width` is now `rs-container--full`. `size="full"` still works.
- `rs-container--no-gutters` is gone. Use the `flush` prop.
- Typography's styles for tags such as `h2` and `p` are now weaker, so any class inside the text wins. Your own global tag styles can now override them too.

#### All changed components

Button, Card, Disclosure, Field, Figure, Input, Label, Table and Textarea now use your page's font. They no longer make their text or controls bigger in wide containers. Check their spacing and colours.

Container, Field and Figure no longer set `container-name: rs-component`, so your own `@container rs-component` rules stop matching them. Field and Figure are also no longer size containers, so other `@container` rules inside them now measure an outer container.

### New

- Components: Combobox, Dialog, Menu, Popover, Scroll and Tooltip.
- Button has a `danger` variant.
- Card has `rs-card__link`, which makes the whole card one link.
- Container has a `flush` prop, which removes the side gutters.
- `--rs-color-secondary` and `--rs-color-secondary-contrast` colour variables.

### Changes and fixes

- Importing from the package root now works. It did not build in 0.3.x.
- Every component and its types can be imported from the package root, including Alert, Button, Card, Container, Grid and Typography.
- Container no longer grows wider than its parent when your app does not reset `box-sizing`.
- A padded Container now keeps clear of the screen's safe areas, and `--rs-container-padding-block-start` and `-end` work on it.
- A Grid with `as="ul"` or `as="ol"` now has `role="list"`, so Safari still reads it as a list.
