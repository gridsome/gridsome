module.exports = function customBlocks () {
  const blockRE = /^:::\s*(tip|warning|danger|details)(?:\s+(.+?))?\s*$/
  const closeRE = /^:::\s*$/

  function blockTokenizer (eat, value, silent) {
    const lines = value.split('\n')
    const opening = blockRE.exec(lines[0])

    if (!opening) {
      return
    }

    let end = -1
    for (let i = 1; i < lines.length; i++) {
      if (closeRE.test(lines[i])) {
        end = i
        break
      }
    }

    if (end === -1) {
      return
    }

    if (silent) {
      return true
    }

    const [, type, title] = opening
    const content = lines.slice(1, end).join('\n')
    const children = this.tokenizeBlock(content, eat.now())
    const add = eat(lines.slice(0, end + 1).join('\n'))
    const titleNode = {
      type: 'paragraph',
      data: {
        hProperties: {
          className: 'custom-block-title'
        }
      },
      children: [{
        type: 'text',
        value: title || (type === 'danger' ? 'Warning' : capitalize(type))
      }]
    }

    if (type === 'details') {
      titleNode.data.hName = 'summary'
      return add({
        type: 'customBlock',
        data: {
          hName: 'details',
          hProperties: {
            className: 'custom-block details'
          }
        },
        children: [titleNode, ...children]
      })
    }

    return add({
      type: 'customBlock',
      data: {
        hName: 'div',
        hProperties: {
          className: `custom-block ${type}`
        }
      },
      children: [titleNode, ...children]
    })
  }

  const Parser = this.Parser
  const blockTokenizers = Parser.prototype.blockTokenizers
  const blockMethods = Parser.prototype.blockMethods

  blockTokenizers.customBlocks = blockTokenizer
  blockMethods.splice(blockMethods.indexOf('html'), 0, 'customBlocks')
}

function capitalize (value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
