const canvas = document.getElementById('matrix')
const ctx = canvas.getContext('2d')
const size = 16
let drops = []

const resize = () => {
  canvas.width = innerWidth
  canvas.height = innerHeight
  drops = Array.from({ length: Math.ceil(innerWidth / size) }, () => Math.random() * innerHeight / size)
}

resize()
addEventListener('resize', resize)

setInterval(() => {
  ctx.fillStyle = 'rgba(2, 10, 5, .12)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#00ff66'
  drops.forEach((y, x) => {
    ctx.strokeRect(x * size + 3, y * size + 3, size - 6, size - 6)
    drops[x] = y * size > canvas.height && Math.random() > .97 ? 0 : y + 1
  })
}, 60)

