const request = require('./client')

const telegram = async (method, body) => {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

const handle = async ({ update_id, message }) => {
  const match = /^\/pair (\d{7,15})$/.exec(message?.text || '')
  if (!match) return
  let text
  try {
    text = `Your code: ${await request('pair', { number: match[1] }, `tg-${update_id}`)}`
  } catch (err) {
    text = err.message
  }
  await telegram('sendMessage', { chat_id: message.chat.id, text })
}

const run = async () => {
  let offset = 0
  while (true) {
    try {
      const { result = [] } = await telegram('getUpdates', { offset, timeout: 30 })
      for (const update of result) {
        offset = update.update_id + 1
        handle(update).catch(err => console.error(err.message))
      }
    } catch (err) {
      console.error(err.message)
      await new Promise(done => setTimeout(done, 3000))
    }
  }
}

run()

