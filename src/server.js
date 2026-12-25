const http = require('http')
const fs = require('fs')
const path = require('path')
const { WebSocketServer } = require('ws')
const keys = require('./keys')
const relay = require('./relay')

const PORT = process.env.PORT || 3000
const MAX_BODY = 1024 * 1024
const hits = new Map()

const files = {
  '/': ['index.html', 'text/html'],
  '/design/style.css': ['design/style.css', 'text/css'],
  '/design/matrix.js': ['design/matrix.js', 'text/javascript'],
  '/app.js': ['app.js', 'text/javascript']
}

const over = (name, limit) => {
  const count = (hits.get(name) || 0) + 1
  hits.set(name, count)
  return count > limit
}

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

const readJson = async req => {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) throw new Error('Body too large')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}

const server = http.createServer(async (req, res) => {
  try {
    const route = `${req.method} ${req.url.split('?')[0]}`
    const file = req.method === 'GET' && Object.hasOwn(files, req.url) && files[req.url]
    if (file) {
      res.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8` })
      return res.end(fs.readFileSync(path.join(__dirname, '..', 'public', file[0])))
    }
    if (route === 'GET /health') return send(res, 200, { ok: true })
    if (route === 'POST /v1/keys') {
      const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress
      if (over(`ip:${ip}`, 3) || over('keys', 100)) return send(res, 429, { error: 'Too many keys, try later' })
      return send(res, 201, { key: keys.create() })
    }
    if (route === 'POST /v1/request') {
      const key = keys.verify(req.headers.authorization)
      if (!key) return send(res, 401, { error: 'Invalid key' })
      if (over(`req:${key}:${Math.floor(Date.now() / 60000)}`, 120)) return send(res, 429, { error: 'Rate limit reached' })
      const body = await readJson(req)
      if (typeof body?.action !== 'string') return send(res, 400, { error: 'action is required' })
      const result = await relay.request(key, body)
      return send(res, result.status, result.body)
    }
    send(res, 404, { error: 'Not found' })
  } catch (err) {
    send(res, 400, { error: err.message })
  }
})

const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_BODY })

server.on('upgrade', (req, socket, head) => {
  socket.on('error', () => {})
  const key = keys.verify(req.headers.authorization)
  if (!key || req.url !== '/v1/connect') return socket.end('HTTP/1.1 401 Unauthorized\r\n\r\n')
  wss.handleUpgrade(req, socket, head, ws => {
    ws.alive = true
    ws.on('pong', () => { ws.alive = true })
    ws.on('error', () => {})
    relay.attach(key, ws)
  })
})

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) {
      ws.terminate()
      continue
    }
    ws.alive = false
    ws.ping()
  }
}, 30000)

setInterval(() => hits.clear(), 3600000)

process.on('SIGTERM', () => {
  server.close()
  setTimeout(() => {
    for (const ws of wss.clients) ws.close(1012)
    setTimeout(() => process.exit(0), 500)
  }, 5000)
})

server.listen(PORT, () => console.log(`SonnetAPI running on ${PORT}`))

