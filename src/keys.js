const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const SECRET = process.env.MASTER_SECRET
const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data')

if (!SECRET || SECRET.length < 32) {
  console.error('Set MASTER_SECRET to at least 32 random characters')
  process.exit(1)
}

const sign = id => crypto.createHmac('sha256', SECRET).update(id).digest('hex')

const folder = id => {
  const dir = path.join(DATA, id)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify({ created: new Date().toISOString() }))
  }
}

const create = () => {
  const id = crypto.randomBytes(16).toString('hex')
  folder(id)
  return `snt_${id}${sign(id)}`
}

const verify = header => {
  const match = /^Bearer snt_([0-9a-f]{32})([0-9a-f]{64})$/.exec(header || '')
  if (!match) return null
  const [, id, signature] = match
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(sign(id)))) return null
  folder(id)
  return id
}

module.exports = { create, verify }

