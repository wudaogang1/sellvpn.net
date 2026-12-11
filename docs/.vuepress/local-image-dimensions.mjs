import fs from 'node:fs'
import path from 'node:path'

const publicDir = path.resolve('docs/.vuepress/public')
const imageSizeCache = new Map()

const getImageDimensionsFromBuffer = (buffer, extension) => {
  if (extension === '.png' && buffer.length >= 24 && buffer.toString('ascii', 1, 4) === 'PNG') {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
  }

  if ((extension === '.jpg' || extension === '.jpeg') && buffer.length >= 4) {
    let offset = 2
    const startOfFrameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf])

    while (offset + 8 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1
        continue
      }

      const marker = buffer[offset + 1]
      if (marker === 0xd8 || marker === 0xd9) {
        offset += 2
        continue
      }

      const segmentLength = buffer.readUInt16BE(offset + 2)
      if (segmentLength < 2 || offset + segmentLength + 2 > buffer.length) break
      if (startOfFrameMarkers.has(marker)) {
        return {
          width: buffer.readUInt16BE(offset + 7),
          height: buffer.readUInt16BE(offset + 5),
        }
      }
      offset += segmentLength + 2
    }
  }

  if (extension === '.gif' && buffer.length >= 10) {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) }
  }

  if (extension === '.webp' && buffer.length >= 20
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP') {
    const chunkType = buffer.toString('ascii', 12, 16)
    const chunkSize = buffer.readUInt32LE(16)
    if (chunkSize > buffer.length - 20) return null

    if (chunkType === 'VP8X' && chunkSize >= 10) {
      return { width: buffer.readUIntLE(24, 3) + 1, height: buffer.readUIntLE(27, 3) + 1 }
    }

    if (chunkType === 'VP8L' && chunkSize >= 5 && buffer[20] === 0x2f) {
      const size = buffer.readUInt32LE(21)
      return { width: (size & 0x3fff) + 1, height: ((size >>> 14) & 0x3fff) + 1 }
    }

    if (chunkType === 'VP8 ' && chunkSize >= 10 && buffer.readUIntLE(23, 3) === 0x2a019d) {
      return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff }
    }
  }

  if (extension === '.svg') {
    const source = buffer.toString('utf8', 0, Math.min(buffer.length, 8192))
    const viewBox = source.match(/\bviewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i)
    const width = source.match(/\bwidth=["']([\d.]+)(?:px)?["']/i)?.[1]
    const height = source.match(/\bheight=["']([\d.]+)(?:px)?["']/i)?.[1]
    if (width && height) return { width: Math.round(Number(width)), height: Math.round(Number(height)) }
    if (viewBox) return { width: Math.round(Number(viewBox[1])), height: Math.round(Number(viewBox[2])) }
  }

  return null
}

export function getLocalImageDimensions(src, fallbackDir = '') {
  if (!src.startsWith('/') && !/^https?:\/\//i.test(src)) return null

  let pathname
  try {
    const url = new URL(src, 'https://sellvpn.net')
    if (!['https:', 'http:'].includes(url.protocol) || !/(?:^|\.)sellvpn\.net$/i.test(url.hostname)) return null
    pathname = decodeURIComponent(url.pathname)
    if (pathname.includes('\0')) return null
  } catch {
    return null
  }

  for (const directory of fallbackDir ? [publicDir, fallbackDir] : [publicDir]) {
    const root = path.resolve(directory)
    const file = path.resolve(root, '.' + pathname)
    if (!file.startsWith(root + path.sep)) continue
    const stat = fs.statSync(file, { throwIfNoEntry: false })
    if (!stat?.isFile()) continue

    const cached = imageSizeCache.get(file)
    if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) return cached.dimensions
    const dimensions = getImageDimensionsFromBuffer(fs.readFileSync(file), path.extname(file).toLowerCase())
    imageSizeCache.set(file, { dimensions, mtimeMs: stat.mtimeMs, size: stat.size })
    return dimensions
  }
  return null
}
