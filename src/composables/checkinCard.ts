/** 仅绘制签到数据，避免把昵称、头像或用户标识带进分享图片。 */
export function createCheckinCard(total: number, date: string): string {
  const canvas = document.createElement('canvas')
  canvas.width = 900
  canvas.height = 720
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法生成签到图片')

  const pink = '#db2777'
  const paper = '#fff1f6'
  const font = '"PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(48, 48, 804, 624, 40)
  ctx.fill()

  // 票根的虚线和两侧缺口。
  ctx.fillStyle = paper
  for (const x of [48, 852]) {
    ctx.beginPath()
    ctx.arc(x, 536, 24, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = '#fbcfe8'
  ctx.lineWidth = 3
  ctx.setLineDash([12, 10])
  ctx.beginPath()
  ctx.moveTo(96, 536)
  ctx.lineTo(804, 536)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.textAlign = 'center'
  ctx.fillStyle = '#475569'
  ctx.font = `bold 36px ${font}`
  ctx.fillText('累计签到', 450, 169)
  ctx.fillStyle = pink
  ctx.font = 'bold 222px Arial, sans-serif'
  ctx.fillText(String(total), 450, 390, 680)
  ctx.font = `bold 40px ${font}`
  ctx.fillText('天', 450, 466)

  ctx.textAlign = 'left'
  ctx.font = `bold 34px ${font}`
  ctx.fillText('Hello, Toy!', 108, 615)
  ctx.textAlign = 'right'
  ctx.fillStyle = '#475569'
  ctx.font = `30px ${font}`
  ctx.fillText(date, 792, 615)
  return canvas.toDataURL('image/png')
}
