// Serve the static release with compression for repeatable mobile CI measurements.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = resolve('dist')
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css',
  '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml',
}
const encoded = new Map()
const port = 4178
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
    let filename = resolve(root, '.' + path)
    if (!filename.startsWith(root + sep) && filename !== root) throw new Error('Outside release')
    if (path.split('/').some(segment => segment.startsWith('.')) || path.startsWith('/api/')) {
      response.writeHead(404).end()
      return
    }
    if ((await stat(filename).catch(() => null))?.isDirectory()) filename = resolve(filename, 'index.html')
    const exists = (await stat(filename).catch(() => null))?.isFile()
    if (!exists) filename = resolve(root, '404.html')
    const ext = extname(filename)
    const compress = ['.html', '.css', '.js', '.svg', '.xml', '.txt'].includes(ext)
      && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '')
    const key = filename + (compress ? ':gz' : '')
    if (!encoded.has(key)) {
      const bytes = await readFile(filename)
      encoded.set(key, compress ? gzipSync(bytes) : bytes)
    }
    const body = encoded.get(key)
    response.writeHead(exists ? 200 : 404, {
      'Content-Type': mime[ext] ?? 'application/octet-stream',
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'Content-Length': body.byteLength, 'Vary': 'Accept-Encoding',
      ...(compress ? { 'Content-Encoding': 'gzip' } : {}),
    })
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch {
    response.writeHead(400).end()
  }
})
server.listen(port, '127.0.0.1', () => console.log('Audit server ready at http://127.0.0.1:' + port))
