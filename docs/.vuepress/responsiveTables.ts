import type { Markdown } from 'vuepress/markdown'

type Token = ReturnType<Markdown['parse']>[number]

// Keep individual values together while allowing the surrounding sentence to wrap.
const shortValue = new RegExp([
  /[¥￥$]\s*\d+(?:[,.]\d+)*(?:\s*\/\s*(?:\d+(?:\.\d+)?\s*[KMGT]B|月|季|年|天))?/.source,
  /\d+(?:\.\d+)?\s*元(?:\s*\/\s*[月季年天])?/.source,
  /\d+\s*\/\s*\d+\s*次成功/.source,
  /(?:\d{4}\s*年\s*)?\d{1,2}\s*月\s*\d{1,2}(?:\s*[–—-]\s*\d{1,2})?\s*日/.source,
  /\d{4}[-/]\d{1,2}[-/]\d{1,2}/.source,
  /\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?/.source,
  /\d+(?:\.\d+)?\s*(?:[KMGT]B(?:ps)?|ms|%)/.source,
].join('|'), 'gi')

function headerText(inline: Token) {
  return (inline.children ?? []).filter(child => child.type !== 'html_inline')
    .map(child => child.content).join('').trim()
}

export function responsiveTables(md: Markdown): void {
  md.core.ruler.push('sellvpn-responsive-tables', state => {
    const cardTables = state.env.frontmatter?.cardTables
    let table: Token | undefined
    let labels: string[] = []
    let column = 0

    for (const [index, token] of state.tokens.entries()) {
      if (token.type === 'table_open') {
        table = token
        labels = []
      } else if (token.type === 'table_close') {
        table = undefined
      } else if (table) {
        const inline = state.tokens[index + 1]
        switch (token.type) {
          case 'th_open':
            token.attrSet('scope', 'col')
            labels.push(headerText(inline))
            break
          case 'thead_close':
            table.attrSet('style', `--table-columns: ${labels.length}`)
            table.meta = {
              ...table.meta,
              label: labels[0] ? `${labels[0]}对照表` : '对照表',
              cards: Array.isArray(cardTables) && cardTables.includes(labels[0]),
            }
            break
          case 'tr_open':
            column = 0
            break
          case 'td_open': {
            for (const child of inline.children ?? []) {
              if (child.type === 'text') child.meta = { ...child.meta, tableText: true }
            }
            if (table.meta.cards) {
              token.attrSet('data-label', labels[column])
            }
            column++
            break
          }
        }
      }
    }
  })

  const render = md.renderer.rules
  const open = render.table_open ?? ((tokens, index, options, _env, self) => self.renderToken(tokens, index, options))
  const close = render.table_close ?? ((tokens, index, options, _env, self) => self.renderToken(tokens, index, options))
  render.table_open = (tokens, index, options, env, self) => {
    const { label, cards } = tokens[index].meta
    return `<TableScroll label="${md.utils.escapeHtml(label)}"${cards ? ' cards' : ''}>`
      + open(tokens, index, options, env, self)
  }
  render.table_close = (tokens, index, options, env, self) =>
    close(tokens, index, options, env, self) + '</TableScroll>\n'
  const text = render.text!
  render.text = (tokens, index, options, env, self) => {
    const html = text(tokens, index, options, env, self)
    return tokens[index].meta?.tableText
      ? html.replace(shortValue, value => `<span class="table-nowrap">${value}</span>`)
      : html
  }
}
