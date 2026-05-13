const visit = require('unist-util-visit')

module.exports = function tableOfContents () {
  return function transform (tree) {
    const headings = []

    visit(tree, 'heading', node => {
      if (node.depth > 1 && node.data && node.data.id) {
        headings.push({
          depth: node.depth,
          id: node.data.id,
          text: toText(node)
        })
      }
    })

    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || !isToc(node)) {
        return
      }

      parent.children.splice(index, 1, createList(headings))
    })
  }
}

function isToc (node) {
  if (!node.children) {
    return false
  }

  const isTextToc = node.children &&
    node.children.length === 1 &&
    node.children[0].type === 'text' &&
    node.children[0].value.trim().toLowerCase() === '[[toc]]'

  const isShortcutReferenceToc = node.children.length === 3 &&
    node.children[0].type === 'text' &&
    node.children[0].value === '[' &&
    node.children[1].type === 'linkReference' &&
    node.children[1].identifier === 'toc' &&
    node.children[2].type === 'text' &&
    node.children[2].value === ']'

  return isTextToc || isShortcutReferenceToc
}

function createList (headings) {
  return {
    type: 'list',
    ordered: false,
    spread: false,
    children: headings.map(heading => ({
      type: 'listItem',
      spread: false,
      children: [{
        type: 'paragraph',
        children: [{
          type: 'link',
          url: `#${heading.id}`,
          children: [{
            type: 'text',
            value: heading.text
          }]
        }]
      }]
    }))
  }
}

function toText (node) {
  const values = []

  visit(node, child => {
    if (child.value && child.type !== 'html') {
      values.push(child.value)
    }
  })

  return values.join('')
}
