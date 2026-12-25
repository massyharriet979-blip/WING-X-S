const $ = id => document.getElementById(id)

const show = name => {
  $('home').hidden = name !== 'home'
  $('settings').hidden = name !== 'settings'
  $('key').textContent = localStorage.getItem('sonnetKey') || 'No key yet'
  $('status').textContent = ''
}

$('tabHome').onclick = () => show('home')
$('tabSettings').onclick = () => show('settings')

$('create').onclick = async () => {
  if (localStorage.getItem('sonnetKey')) return show('settings')
  $('create').disabled = true
  try {
    const res = await fetch('/v1/keys', { method: 'POST' })
    const body = await res.json()
    if (!res.ok) throw new Error(body.error)
    localStorage.setItem('sonnetKey', body.key)
    show('settings')
    $('status').textContent = 'Key created. Save a copy somewhere safe.'
  } catch (err) {
    $('status').textContent = err.message
  }
  $('create').disabled = false
}

$('copy').onclick = async () => {
  const key = localStorage.getItem('sonnetKey')
  if (!key) return
  await navigator.clipboard.writeText(key)
  $('status').textContent = 'Copied'
}

