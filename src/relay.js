const crypto = require('crypto')

const bots = new Map()
const pending = new Map()
const recent = new Map()

const finish = (id, status, body) => {
  const job = pending.get(id)
  if (!job) return
  clearTimeout(job.timer)
  pending.delete(id)
  job.resolve({ status, body })
}

const drop = ws => {
  for (const [id, job] of pending) {
    if (job.ws === ws) finish(id, 502, { error: 'Bot disconnected' })
  }
}

const attach = (key, ws) => {
  const old = bots.get(key)
  if (old) {
    drop(old)
    old.close(4000, 'Replaced')
  }
  bots.set(key, ws)
  ws.on('message', raw => {
    try {
      const reply = JSON.parse(raw)
      const job = pending.get(reply.id)
      if (job?.ws === ws) finish(reply.id, 200, { id: reply.id, ok: reply.ok !== false, data: reply.data ?? null })
    } catch {}
  })
  ws.on('close', () => {
    drop(ws)
    if (bots.get(key) === ws) bots.delete(key)
  })
}

const forward = (key, action, data) => new Promise(resolve => {
  const ws = bots.get(key)
  if (!ws) return resolve({ status: 503, body: { error: 'Bot is offline' } })
  const mine = [...pending.values()].filter(job => job.ws === ws).length
  if (mine >= 50 || pending.size >= 2000) return resolve({ status: 429, body: { error: 'Busy, try again' } })
  const id = crypto.randomUUID()
  const timer = setTimeout(() => finish(id, 504, { error: 'Bot did not reply in time' }), 30000)
  pending.set(id, { ws, resolve, timer })
  ws.send(JSON.stringify({ id, action, data }))
})

const request = (key, { action, data = null, requestId }) => {
  const mark = crypto.createHash('sha256').update(JSON.stringify([key, requestId ?? [action, data]])).digest('hex')
  if (recent.has(mark)) return recent.get(mark)
  const result = forward(key, action, data)
  recent.set(mark, result)
  result.then(({ status }) => {
    if (!requestId || status !== 200 || recent.size > 5000) return recent.delete(mark)
    setTimeout(() => recent.delete(mark), 300000).unref()
  })
  return result
}

module.exports = { attach, request }

