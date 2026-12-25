const WebSocket = require('ws')

const handlers = {
  ping: async () => 'pong',
  pair: async data => {
    throw new Error('Add your pairing code logic here')
  }
}

const connect = () => {
  const url = `${process.env.API_URL.replace(/^http/, 'ws')}/v1/connect`
  const ws = new WebSocket(url, { headers: { Authorization: `Bearer ${process.env.API_KEY}` } })
  ws.on('open', () => console.log('Connected'))
  ws.on('message', async raw => {
    const { id, action, data } = JSON.parse(raw)
    try {
      if (!Object.hasOwn(handlers, action)) throw new Error('Unknown action')
      ws.send(JSON.stringify({ id, ok: true, data: await handlers[action](data) }))
    } catch (err) {
      ws.send(JSON.stringify({ id, ok: false, data: err.message }))
    }
  })
  ws.on('error', err => console.error(err.message))
  ws.on('close', code => {
    if (code !== 4000) setTimeout(connect, 3000)
  })
}

connect()

