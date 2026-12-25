module.exports = async (action, data, requestId) => {
  const res = await fetch(`${process.env.API_URL}/v1/request`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.API_KEY}` },
    body: JSON.stringify({ action, data, requestId }),
    signal: AbortSignal.timeout(35000)
  })
  const body = await res.json()
  if (!res.ok || !body.ok) throw new Error(body.error || String(body.data))
  return body.data
}

