const { spawn } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const WebSocket = require('ws')

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sonnet-'))
const server = spawn('node', ['src/server.js'], {
  env: { ...process.env, PORT: '3999', DATA_DIR: dir, MASTER_SECRET: 'test'.repeat(10) }
})
const base = 'http://localhost:3999'

const end = (ok, info = '') => {
  console.log(ok ? 'PASS' : 'FAIL', info)
  server.kill('SIGKILL')
  fs.rmSync(dir, { recursive: true, force: true })
  process.exit(ok ? 0 : 1)
}

const newKey = async () => (await (await fetch(`${base}/v1/keys`, { method: 'POST' })).json()).key

const ask = (key, requestId) => fetch(`${base}/v1/request`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${key}` },
  body: JSON.stringify({ action: 'pair', requestId })
})

server.stdout.once('data', async () => {
  try {
    const a = await newKey()
    const b = await newKey()
    let jobs = 0
    const bot = new WebSocket('ws://localhost:3999/v1/connect', { headers: { Authorization: `Bearer ${a}` } })
    bot.on('message', raw => {
      jobs++
      bot.send(JSON.stringify({ id: JSON.parse(raw).id, data: 'TEST-1234' }))
    })
    await new Promise(done => bot.on('open', done))
    const [one, two] = await Promise.all([ask(a, 'x'), ask(a, 'x')])
    const other = await ask(b)
    const bad = await ask('wrong')
    const page = await fetch(base)
    const ok = a !== b && (await one.json()).data === 'TEST-1234' && two.status === 200 && jobs === 1 &&
      other.status === 503 && bad.status === 401 && page.status === 200 && fs.readdirSync(dir).length === 2
    end(ok, `key length ${a.length}`)
  } catch (err) {
    end(false, err.message)
  }
})

setTimeout(() => end(false, 'Timed out'), 10000)

