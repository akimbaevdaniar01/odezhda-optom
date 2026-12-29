const { existsSync, readdirSync, readFileSync } = require('node:fs')
const { createServer } = require('node:http')
const { extname, join } = require('node:path')

const dist = join(__dirname, 'dist')
const entry = join(dist, 'index.html')
if (!existsSync(entry)) {
  console.error('Nexa build is missing. Extract the dist folder from Nexa-Local-Launch.zip next to Start-Nexa.cmd.')
  process.exit(1)
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

const files = new Map()
function collectFiles(directory, base = '') {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const route = base + '/' + item.name
    const path = join(directory, item.name)
    if (item.isDirectory()) collectFiles(path, route)
    else if (item.isFile()) files.set(route, path)
  }
}
collectFiles(dist)

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const pathname = (request.url || '/').split('?', 1)[0]
  const file = files.get(pathname) || (pathname.startsWith('/') && !extname(pathname) ? entry : undefined)
  if (!file) {
    response.writeHead(404).end()
    return
  }
  const body = readFileSync(file)
  response.writeHead(200, {
    'Content-Type': mimeTypes[extname(file)] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': file === entry ? 'no-store' : 'public, max-age=3600',
  })
  response.end(request.method === 'HEAD' ? undefined : body)
})

const host = '127.0.0.1'
let useFreePort = false
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && !useFreePort) {
    useFreePort = true
    server.listen(0, host)
    return
  }
  console.error('Nexa could not start: ' + error.message)
  process.exitCode = 1
})
server.on('listening', () => {
  const url = 'http://' + host + ':' + server.address().port + '/'
  console.log('Nexa CRM: ' + url)
  console.log('Open the address above in your browser and keep this window open.')
})
server.listen(5176, host)
