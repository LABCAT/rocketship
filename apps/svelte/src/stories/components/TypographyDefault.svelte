<script lang="ts">
  import Container from '@labcat2020/rocketship-svelte/components/Container'
  import Scroll from '@labcat2020/rocketship-svelte/components/Scroll'
  import Stack from '@labcat2020/rocketship-svelte/components/Stack'
  import Table from '@labcat2020/rocketship-svelte/components/Table'
  import Typography from '@labcat2020/rocketship-svelte/components/Typography'
  import TypographyDefaultExample from './TypographyDefaultExample.svelte'
  import exampleSource from './TypographyDefaultExample.svelte?raw'

  const attributes = [
    {
      name: 'as',
      type: "'div' | 'section' | 'article'",
      default: "'div'",
      description: 'The root element.',
    },
    {
      name: 'html',
      type: 'string',
      default: '—',
      description:
        'Shown as raw HTML instead of the content you put inside, for Markdown or CMS output. Only pass HTML you trust.',
    },
    { name: 'class', type: 'string', default: '—', description: 'Added to the root element.' },
  ]

  const hooks = [
    { name: '--rs-typography-h1-size', default: '32px' },
    { name: '--rs-typography-h1-size-sm', default: '36px, from a 500px container' },
    { name: '--rs-typography-h1-size-lg', default: '44px, from 900px' },
    { name: '--rs-typography-h2-size', default: '28px' },
    { name: '--rs-typography-h2-size-sm', default: '32px, from 500px' },
    { name: '--rs-typography-h2-size-lg', default: '38px, from 900px' },
    { name: '--rs-typography-h3-size', default: '24px' },
    { name: '--rs-typography-h3-size-sm', default: '28px, from 500px' },
    { name: '--rs-typography-h3-size-lg', default: '32px, from 900px' },
    { name: '--rs-typography-h4-size', default: '21px' },
    { name: '--rs-typography-h4-size-md', default: '24px, from 700px' },
    { name: '--rs-typography-h5-size', default: '18px' },
    { name: '--rs-typography-h6-size', default: '16px' },
    { name: '--rs-typography-p-size', default: '16px' },
    { name: '--rs-typography-p-size-md', default: '17px, from 700px' },
  ]
</script>

<Container size="content" padded>
  <Stack gap="large">
    <Typography as="article">
      <h1>Typography</h1>
      <p>
        Use the Typography component for content you can’t add classes to, like Markdown, CMS output
        or long articles. Put the content inside it and the headings, paragraphs, lists, links and
        code get the library’s styles. Headings get bigger as the container gets wider. Components
        inside it, and anything with your own classes, keep their own styles.
      </p>
    </Typography>

    <TypographyDefaultExample />

    <Typography as="article">
      <h2 id="usage-heading">Usage</h2>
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
              <td class="rs-table__cell">
                <code>{row.type}</code>
              </td>
              <td class="rs-table__cell">{row.default}</td>
              <td class="rs-table__cell">{row.description}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>

    <Scroll tabindex="0" role="region" aria-labelledby="hooks-caption">
      <Table>
        {#snippet caption()}<span id="hooks-caption">Size hooks</span>{/snippet}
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
              <td class="rs-table__cell">{row.default}</td>
            </tr>
          {/each}
        </tbody>
      </Table>
    </Scroll>
  </Stack>
</Container>
