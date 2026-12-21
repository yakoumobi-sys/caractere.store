type Result = { at: number; standings: { place: number; name: string }[] }
function download(data: Blob, name: string) {
  const url = URL.createObjectURL(data),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export async function story(result: Result, video: boolean) {
  const rows = result.standings.filter((p) => p.place >= 1 && p.place <= 3).sort((a, b) => a.place - b.place)
  if (!rows.length) throw Error('Aucune place officielle sur le podium.')
  const date = new Date(result.at).toLocaleDateString('fr-DZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Algiers',
  })
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 1280
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Export indisponible.')
  const paint = (ms: number) => {
    const bg = ctx.createLinearGradient(0, 0, 420, 1280)
    bg.addColorStop(0, '#05112e')
    bg.addColorStop(0.44, '#113cbe')
    bg.addColorStop(1, '#071838')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 720, 1280)
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = ['#ffdf28', '#f6f4ff', '#6689ff'][i % 3]
      ctx.save()
      ctx.translate((i * 91) % 720, (i * 38 + ms * (0.03 + 0.012 * (i % 6))) % 1280)
      ctx.rotate(i * 34 + ms * 0.002)
      ctx.fillRect(0, 0, 6, 14)
      ctx.restore()
    }
    const text = (value: string, y: number, px: number, color = '#ffffff') => {
      ctx.fillStyle = color
      ctx.font = '900 ' + px + 'px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(value, 360, y, 612)
    }
    text('CARACTÈRE   /   AGENCY', 166, 28)
    text('TOP 9', 330, 139, '#ffdf24')
    text('PODIUM OFFICIEL', 404, 49)
    text(date + ' · 22 h à Alger', 462, 29, '#d3e6ff')
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const progress = Math.max(0, Math.min(1, (ms - 280 - i * 700) / 530))
      const y = 546 + i * 151 + 60 * (1 - progress) ** 3
      ctx.save()
      ctx.globalAlpha = progress
      ctx.fillStyle = '#041333da'
      ctx.beginPath()
      ctx.roundRect(42, y, 636, 131, 22)
      ctx.fill()
      text('N° ' + row.place, y + 40, 27, '#ffe545')
      text(row.name, y + 99, 50)
      ctx.restore()
    }
    text('Retrouve le palmarès sur', 1111, 26, '#c9ddff')
    text('caracteredz.com/live', 1164, 37)
  }
  const filename = 'top9-' + new Date(result.at).toISOString().slice(0, 10)
  if (!video) {
    paint(3400)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw Error('Export impossible.')
    download(blob, filename + '.png')
    return
  }
  if (!window.MediaRecorder || !canvas.captureStream)
    throw Error('Enregistrement vidéo indisponible. Utilise le visuel PNG.')
  const type = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  )
  if (!type) throw Error('Format vidéo non pris en charge.')
  const stream = canvas.captureStream(25)
  try {
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3000000 })
    const chunks: Blob[] = []
    const recording = new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      recorder.onerror = () => reject(Error('Enregistrement interrompu.'))
      recorder.onstop = () => resolve()
    })
    paint(0)
    recorder.start()
    const start = performance.now(),
      timer = setInterval(() => paint(performance.now() - start), 40)
    try {
      await new Promise((r) => setTimeout(r, 9000))
      recorder.stop()
      await recording
    } finally {
      clearInterval(timer)
    }
    if (!chunks.length) throw Error('Aucune image vidéo enregistrée.')
    download(new Blob(chunks, { type }), filename + (type === 'video/mp4' ? '.mp4' : '.webm'))
  } finally {
    stream.getTracks().forEach((t) => t.stop())
  }
}
