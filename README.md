# SonnetAPI

Each user creates a key. The bot and the website or Telegram bot that share that key can talk to each other.

## Host it
Build: `npm install`. Start: `npm start`.
Set `MASTER_SECRET` to a long random value (32 or more characters) and never change it, or all keys stop working.

## Folders
- `src` server code
- `public` key page
- `public/design` your design files
- `examples` bot, client and Telegram code
- `data` one folder per key, created automatically

## Use it
1. Open your API address and create a key.
2. Main files: `API_URL=https://your-host API_KEY=yourkey node examples/bot.js`
3. Telegram: `API_URL=https://your-host API_KEY=yourkey TELEGRAM_TOKEN=token node examples/telegram.js`
4. Website server: `const request = require('./client')` then `await request('ping')`

## Any request
Send `POST /v1/request` with `Authorization: Bearer yourkey` and `{"action":"...","data":...,"requestId":"..."}`.
The bot receives `{"id","action","data"}` on `/v1/connect` (WebSocket) and replies `{"id","ok","data"}`.
The same `requestId` within 5 minutes reaches the bot only once if it succeeded.

## Limits
120 requests a minute per key, 30 seconds per reply, 1 MB per message, one bot connection per key. Run one instance only.

