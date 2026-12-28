const TAG = { width: 256, height: 257, compression: 259, tileWidth: 322, tileOffsets: 324, sampleFormat: 339 }

/**
 * Reads the heights from a WCS answer: a multipart message with an uncompressed, tiled TIFF of 32-bit floats.
 * @param {Buffer} body - The answer of the server.
 * @returns {{ width: number, height: number, values: Float32Array }} The heights, row by row from the north-west.
 */
export function readCoverage(body) {
  const start = body.indexOf(Buffer.from('49492a00', 'hex'))
  if (start < 0) throw new Error(`No TIFF in the answer: ${body.toString('utf8', 0, 300)}`)
  const tiff = body.subarray(start)
  const tags = readTags(tiff)
  const width = tags.get(TAG.width).value
  const height = tags.get(TAG.height).value
  const isSupported = tags.get(TAG.compression).value === 1 && tags.get(TAG.sampleFormat).value === 3 && tags.has(TAG.tileOffsets)
  if (!isSupported) throw new Error('Unexpected TIFF layout')

  const tileSize = tags.get(TAG.tileWidth).value
  const { count, value: offsets } = tags.get(TAG.tileOffsets)
  const tilesPerRow = Math.ceil(width / tileSize)
  const values = new Float32Array(width * height)
  for (let tile = 0; tile < count; tile++) {
    // A single offset takes the place of the list.
    const offset = count === 1 ? offsets : tiff.readUInt32LE(offsets + tile * 4)
    const left = (tile % tilesPerRow) * tileSize
    const top = Math.floor(tile / tilesPerRow) * tileSize
    for (let y = 0; y < tileSize && top + y < height; y++) {
      for (let x = 0; x < tileSize && left + x < width; x++) {
        values[(top + y) * width + left + x] = tiff.readFloatLE(offset + (y * tileSize + x) * 4)
      }
    }
  }
  return { width, height, values }
}

/**
 * Reads an uncompressed bitmap.
 * @param {Buffer} body - The bitmap file.
 */
export function readBmp(body) {
  if (body.toString('latin1', 0, 2) !== 'BM') throw new Error(`Not a bitmap: ${body.toString('utf8', 0, 300)}`)
  const start = body.readUInt32LE(10)
  const width = body.readInt32LE(18)
  const height = body.readInt32LE(22)
  const bytes = body.readUInt16LE(28) / 8
  if (bytes < 3) throw new Error('Expected a bitmap in full colour')
  const stride = Math.ceil(width * bytes / 4) * 4
  return { width, height: Math.abs(height), pixel }

  // Bitmaps are stored bottom row first, unless their height is negative.
  function pixel(column, row) {
    const line = height > 0 ? height - 1 - row : row
    const at = start + line * stride + column * bytes
    return [body[at + 2], body[at + 1], body[at]]
  }
}

function readTags(tiff) {
  const directory = tiff.readUInt32LE(4)
  const tags = new Map()
  for (let index = 0; index < tiff.readUInt16LE(directory); index++) {
    const at = directory + 2 + index * 12
    const isShort = tiff.readUInt16LE(at + 2) === 3
    tags.set(tiff.readUInt16LE(at), {
      count: tiff.readUInt32LE(at + 4),
      value: isShort ? tiff.readUInt16LE(at + 8) : tiff.readUInt32LE(at + 8),
    })
  }
  return tags
}
