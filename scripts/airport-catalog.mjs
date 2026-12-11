import { readFileSync } from 'node:fs'
import path from 'node:path'

export const airportCatalogFile = path.resolve('data/airports.json')

// Markdown owns table order, groups and editorial notes. The ID selects the
// name and both link targets from the same catalog used by the HTTP monitor.
export function expandAirportCatalogRows(source, reviewLabel = airport => airport.name) {
  if (!/^\| @(entry|review)\(/m.test(source)) return source

  const airports = JSON.parse(readFileSync(airportCatalogFile, 'utf8'))
  const byId = new Map(airports.map(airport => [airport.id, airport]))

  return source.replace(/^\| @(entry|review)\(([\w-]+)\) \| (.+) \| (.+) \|$/gm,
    (_, first, id, notes, last) => {
      const airport = byId.get(id)
      if (!airport) throw new Error(`Unknown airport ID in Markdown table: ${id}`)
      const { name, entryUrl, reviewPath } = airport
      if (first === 'review' && last === '@invite') {
        return `| [${reviewLabel(airport)}](${reviewPath}) | ${notes} | [邀请入口](${entryUrl}) |`
      }
      if (first === 'entry') {
        let review = `[${name}测评](${reviewPath})`
        if (last !== '@review') {
          const custom = /^\[([^\]]+)\]\(@review(#[\w-]+)\)$/.exec(last)
          if (!custom) throw new Error(`Invalid review link for airport: ${id}`)
          review = `[${custom[1]}](${reviewPath}${custom[2]})`
        }
        return `| [${name}](${entryUrl}) | ${notes} | ${review} |`
      }
      throw new Error(`Invalid catalog table row for airport: ${id}`)
    })
}

export function airportCatalogMarkdown(md, reviewBrands) {
  const reviewLabel = reviewBrands && (({ name, reviewPath }) => {
    const src = reviewBrands[reviewPath]?.src
    const image = src ? ` src="${md.utils.escapeHtml(src)}"` : ''
    return `<BrandMark name="${md.utils.escapeHtml(name)}"${image} />${name}`
  })
  md.core.ruler.before('block', 'airport_catalog_rows', state => {
    const expanded = expandAirportCatalogRows(state.src, reviewLabel)
    if (expanded === state.src) return
    state.src = expanded
    state.env.importedFiles ??= []
    state.env.importedFiles.push(airportCatalogFile)
  })
}
