# Changelog

## 1.0.0

### Breaking changes

#### The accent colour is now orange

This changes how every app looks. Buttons and other accent parts were blue.

| Variable                     | Light                 | Dark      |
| ---------------------------- | --------------------- | --------- |
| `--rs-color-accent`          | `#ff7a33`             | `#ff7a33` |
| `--rs-color-accent-contrast` | `#131a2f` (was white) | `#060b18` |
| `--rs-color-accent-text`     | `#b0380a`             | `#ff7a33` |
| `--rs-color-accent-hover`    | `#ff9559`             | `#ff9559` |

`--rs-color-accent-text` no longer follows `--rs-color-accent`. If you change the accent, set all four variables, after you import the styles. This keeps the old blue:

```css
:root {
  --rs-color-accent: light-dark(#2f5bdb, #4f89ff);
  --rs-color-accent-contrast: light-dark(#ffffff, #060b18);
  --rs-color-accent-text: light-dark(#2f5bdb, #4f89ff);
  --rs-color-accent-hover: light-dark(#284dba, #699bff);
}
```

If your own CSS uses `--rs-color-accent` for text, use `--rs-color-accent-text` instead. The new accent is too pale to read on a light page.

### New

- `--rs-color-secondary` and `--rs-color-secondary-contrast` colour variables.
- Button has a `danger` variant.

### Changes and fixes

- The border of a secondary Button now uses the accent text colour.
- Container no longer grows wider than its parent when your app does not reset `box-sizing`.
- A Tooltip closed with Escape now opens again after you move the pointer away.
