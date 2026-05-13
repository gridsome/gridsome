const RemarkTransformer = require('..')

const context = {
  localOptions: {},
  resolveNodeFilePath: (_, path) => path,
  assets: {
    add: async path => ({ src: path })
  }
}

const node = content => ({
  content,
  internal: {
    origin: '/content/post.md',
    timestamp: 1
  }
})

test('renders table of contents placeholder', async () => {
  const transformer = new RemarkTransformer({}, context)
  const html = await transformer._nodeToHTML(node(`
[[toc]]

## First heading

### Nested heading
`))

  expect(html).toContain('<ul>')
  expect(html).toContain('<a href="#first-heading">First heading</a>')
  expect(html).toContain('<a href="#nested-heading">Nested heading</a>')
})

test('renders custom containers', async () => {
  const transformer = new RemarkTransformer({}, context)
  const html = await transformer._nodeToHTML(node(`
::: tip Use this
Helpful text.
:::

::: details More
Hidden text.
:::
`))

  expect(html).toContain('<div class="custom-block tip">')
  expect(html).toContain('<p class="custom-block-title">Use this</p>')
  expect(html).toContain('<details class="custom-block details">')
  expect(html).toContain('<summary class="custom-block-title">More</summary>')
})
