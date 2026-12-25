<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import CardDefaultExample from './CardDefaultExample.svelte'
  import exampleSource from './CardDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'as',
      type: "'div' | 'article' | 'section' | 'li'",
      default: "'div'",
      description:
        'The root element. Use li for a set of cards in <Grid as="ul">, article for a card that stands alone.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const snippets = [
    {
      name: 'media',
      description: 'Shown first, edge to edge. Put rs-card__media on the image.',
    },
    {
      name: 'children',
      description: 'The title, description and anything else, with even space between them.',
    },
    {
      name: 'meta',
      description: 'Shown last, at the bottom, so a row of cards lines up.',
    },
  ]

  const classes = [
    { name: 'rs-card__media', description: 'The image. Crops to 16:9 by default.' },
    { name: 'rs-card__title', description: 'The heading. Pick the level that fits your page.' },
    {
      name: 'rs-card__link',
      description: 'The one link, inside the title. It makes the whole card clickable.',
    },
    { name: 'rs-card__description', description: 'Body text.' },
  ]

  const hooks = [
    { name: '--rs-card-media-aspect-ratio', default: '16 / 9' },
    { name: '--rs-card-body-padding', default: '--rs-space-4' },
    { name: '--rs-card-body-gap', default: '--rs-space-2' },
    { name: '--rs-card-meta-gap', default: '--rs-space-2' },
    { name: '--rs-card-title-font-size', default: '--rs-font-size-lg' },
    { name: '--rs-card-title-font-weight', default: '--rs-font-weight-semibold' },
    { name: '--rs-card-border-width', default: '--rs-border-width-sm' },
    { name: '--rs-card-border-color', default: '--rs-color-border' },
    { name: '--rs-card-border-radius', default: '--rs-radius-md' },
    { name: '--rs-card-shadow', default: 'none' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Card</h1>
      <p>
        A card shows a short summary of something, like an article or a product, on a raised panel.
        It can have an image at the top, a title and description, and extra details along the
        bottom. Put a link on the title and the whole card becomes clickable, but screen readers
        still hear it as one link.
      </p>
      <p>
        Only add one link per card. The link covers the whole card, so a second link or button
        inside it can’t be clicked, and people can’t select the card’s text.
      </p>
    </Typography>

    <CardDefaultExample />

    <Typography as="article">
      <h2 id="usage-heading">Usage</h2>
      <!-- The code block scrolls sideways, so keyboard users need to reach it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre
        tabindex="0"
        role="region"
        aria-labelledby="usage-heading"><code>{exampleSource}</code></pre>
    </Typography>

    <Scroll tabindex="0" role="region" aria-labelledby="props-caption">
      <Table>
        {#snippet caption()}<span id="props-caption">Props and attributes</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Name</th>
            <th class="rs-table__column-header" scope="col">Type</th>
            <th class="rs-table__column-header" scope="col">Default</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each attributes as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell"><code>{row.type}</code></td>
              <td class="rs-table__cell">{row.default}</td>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="snippets-caption">
      <Table>
        {#snippet caption()}<span id="snippets-caption">Snippets</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Name</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each snippets as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="classes-caption">
      <Table>
        {#snippet caption()}<span id="classes-caption">Element classes</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Class</th>
            <th class="rs-table__column-header" scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {#each classes as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="hooks-caption">
      <Table>
        {#snippet caption()}<span id="hooks-caption">CSS hooks</span>{/snippet}
        <thead>
          <tr>
            <th class="rs-table__column-header" scope="col">Property</th>
            <th class="rs-table__column-header" scope="col">Default</th>
          </tr>
        </thead>
        <tbody>
          {#each hooks as row (row.name)}
            <tr class="rs-table__body-row">
              <th class="rs-table__row-header" scope="row">
                <code>{row.name}</code>
              </th>
              <td class="rs-table__cell"><code>{row.default}</code></td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>
  </Stack>
</Container>
