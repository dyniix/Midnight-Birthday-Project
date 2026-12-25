import * as THREE from 'three'

/** Tiny deterministic PRNG so generated art is stable between renders. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Soft white radial dot — tint it with spriteMaterial.color for all kinds of glows. */
export function makeSoftDotTexture() {
  const size = 128
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.28, 'rgba(255,255,255,0.62)')
  g.addColorStop(0.62, 'rgba(255,255,255,0.18)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Dark radial blob used as a soft contact shadow under 3D objects. */
export function makeShadowTexture() {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(4,2,10,0.72)')
  g.addColorStop(0.45, 'rgba(4,2,10,0.4)')
  g.addColorStop(1, 'rgba(4,2,10,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

/**
 * Procedural full-moon colour + height maps (equirectangular).
 * Built once on open from layered canvas primitives — real maria, ray craters and fine regolith
 * grain, with no image downloads and no extra per-frame passes (kept light for phones).
 */
export function makeMoonTextures(lite = false) {
  /* logical drawing space stays 1024×512; phones render at 0.75× (576px smaller texture,
     still crisp on a high-DPR screen) with lighter anisotropy */
  const renderScale = lite ? 0.75 : 1
  const w = 1024
  const h = 512
  const TAU = Math.PI * 2
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = Math.round(w * renderScale)
  colorCanvas.height = Math.round(h * renderScale)
  const ctx = colorCanvas.getContext('2d')!
  ctx.scale(renderScale, renderScale)
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = colorCanvas.width
  bumpCanvas.height = colorCanvas.height
  const bctx = bumpCanvas.getContext('2d')!
  bctx.scale(renderScale, renderScale)
  const rand = mulberry32(2512)

  type RGB = [number, number, number]
  const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`

  /** Soft elliptical blob, duplicated across the seam so the wrapped texture stays continuous. */
  const softOval = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    col: RGB,
    aInner: number,
    aMid: number,
    rot = 0,
  ) => {
    for (const ox of [-w, 0, w]) {
      const cx = x + ox
      if (cx + rx < 0 || cx - rx > w) continue
      c.save()
      c.translate(cx, y)
      c.rotate(rot)
      c.scale(1, ry / rx)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx)
      g.addColorStop(0, rgba(col, aInner))
      g.addColorStop(0.55, rgba(col, aMid))
      g.addColorStop(1, rgba(col, 0))
      c.fillStyle = g
      c.beginPath()
      c.arc(0, 0, rx, 0, TAU)
      c.fill()
      c.restore()
    }
  }

  // 1. Luminous champagne-ivory base — dreamy storybook moon that sits inside the site palette
  const base = ctx.createLinearGradient(0, 0, 0, h)
  base.addColorStop(0, '#fff5e4')
  base.addColorStop(0.45, '#ffedd5')
  base.addColorStop(0.75, '#fce2c4')
  base.addColorStop(1, '#f6d5b6')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  bctx.fillStyle = '#929292'
  bctx.fillRect(0, 0, w, h)

  // 2. Broad highland mottling + gentle elevation variation (warm pearly light + honey shadows)
  for (let i = 0; i < 120; i++) {
    const x = rand() * w
    const y = 16 + rand() * (h - 32)
    const rx = 26 + rand() * 98
    const ry = rx * (0.34 + rand() * 0.5)
    const light = rand() > 0.44
    const col: RGB = light ? [255, 250, 240] : [212, 168, 134]
    const a = light ? 0.06 + rand() * 0.07 : 0.03 + rand() * 0.045
    const rot = rand() * Math.PI
    softOval(ctx, x, y, rx, ry, col, a, a * 0.55, rot)
    softOval(bctx, x, y, rx, ry, light ? [214, 214, 214] : [68, 68, 68], light ? 0.07 : 0.08, 0.03, rot)
  }

  // 3. Near-side maria — coordinates loosely follow the real face of the moon
  //    [u, v, rx, ry, rotation, blob count]
  const maria: Array<[number, number, number, number, number, number]> = [
    [0.34, 0.46, 112, 148, -0.18, 48], // Oceanus Procellarum
    [0.43, 0.32, 82, 76, 0.15, 36], // Mare Imbrium
    [0.535, 0.31, 58, 54, 0, 30], // Mare Serenitatis
    [0.595, 0.405, 66, 50, 0.1, 32], // Mare Tranquillitatis
    [0.69, 0.345, 32, 42, 0, 20], // Mare Crisium
    [0.655, 0.46, 48, 50, 0.2, 26], // Mare Fecunditatis
    [0.61, 0.53, 34, 30, 0, 18], // Mare Nectaris
    [0.49, 0.61, 56, 42, -0.15, 26], // Mare Nubium
    [0.41, 0.6, 34, 30, 0, 18], // Mare Humorum
    [0.48, 0.175, 150, 20, 0.02, 20], // Mare Frigoris
  ]
  for (const [u, v, rx, ry, rot, count] of maria) {
    const cx = u * w
    const cy = v * h
    softOval(ctx, cx, cy, rx * 1.04, ry * 1.04, [186, 140, 118], 0.2, 0.1, rot)
    softOval(bctx, cx, cy, rx * 1.04, ry * 1.04, [42, 42, 42], 0.22, 0.1, rot)
    for (let i = 0; i < count; i++) {
      const ang = rand() * TAU
      const rad = Math.sqrt(rand()) * 0.84
      const dx = Math.cos(ang) * rad * rx
      const dy = Math.sin(ang) * rad * ry
      const ox = dx * Math.cos(rot) - dy * Math.sin(rot)
      const oy = dx * Math.sin(rot) + dy * Math.cos(rot)
      const br = 10 + rand() * Math.max(8, Math.min(rx, ry) * 0.5)
      const bry = br * (0.7 + rand() * 0.5)
      const cool = rand() > 0.52
      // warm rose-taupe / honey-taupe "seas" — keeps the craters readable without going grey
      const col: RGB = cool ? [174, 132, 140] : [192, 146, 112]
      const a = 0.085 + rand() * 0.1
      const brot = rand() * Math.PI
      softOval(ctx, cx + ox, cy + oy, br, bry, col, a, a * 0.55, brot)
      softOval(bctx, cx + ox, cy + oy, br, bry, [42, 42, 42], a * 1.2, a * 0.62, brot)
    }
  }

  // Subtle wrinkle ridges catching light inside the maria
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < 34; i++) {
    const m = maria[Math.floor(rand() * maria.length)]
    const cx = m[0] * w + (rand() - 0.5) * m[2] * 0.9
    const cy = m[1] * h + (rand() - 0.5) * m[3] * 0.9
    const a = rand() * TAU
    const len = 14 + rand() * 34
    ctx.strokeStyle = `rgba(255,244,226,${0.07 + rand() * 0.07})`
    ctx.lineWidth = 0.7 + rand() * 1.1
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.5) * len * 0.6,
      cy + Math.sin(a + 0.5) * len * 0.6,
      cx + Math.cos(a) * len,
      cy + Math.sin(a) * len,
    )
    ctx.stroke()
  }
  ctx.restore()

  // 4. Multi-scale regolith noise overlay (coarse clouds → fine grain)
  const noiseLayer = (seed: number, nw: number, nh: number, alpha: number) => {
    const nc = document.createElement('canvas')
    nc.width = nw
    nc.height = nh
    const nctx = nc.getContext('2d')!
    const img = nctx.createImageData(nw, nh)
    const nr = mulberry32(seed)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(128 + (nr() + nr() + nr() - 1.5) * 150)
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    nctx.putImageData(img, 0, 0)
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.globalCompositeOperation = 'soft-light'
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(nc, 0, 0, w, h)
    ctx.restore()
    bctx.save()
    bctx.globalAlpha = alpha * 1.4
    bctx.globalCompositeOperation = 'overlay'
    bctx.imageSmoothingEnabled = true
    bctx.drawImage(nc, 0, 0, w, h)
    bctx.restore()
  }
  noiseLayer(11, 48, 24, 0.42)
  noiseLayer(12, 160, 80, 0.34)
  noiseLayer(13, 512, 256, 0.26)

  const inMaria = (x: number, y: number) => {
    for (const m of maria) {
      const dx = x - m[0] * w
      const dy = y - m[1] * h
      const co = Math.cos(m[4])
      const si = Math.sin(m[4])
      const lx = (dx * co + dy * si) / (m[2] * 1.06)
      const ly = (-dx * si + dy * co) / (m[3] * 1.06)
      if (lx * lx + ly * ly < 1) return true
    }
    return false
  }

  // 5. Craters: soft baked shadow/highlight in colour + true height relief in the bump map
  const drawCrater = (x: number, y: number, r: number, strength = 1) => {
    for (const ox of [-w, 0, w]) {
      const cx = x + ox
      if (cx + r < 0 || cx - r > w) continue
      const g = ctx.createRadialGradient(cx + r * 0.28, y - r * 0.28, r * 0.05, cx, y, r)
      g.addColorStop(0, `rgba(122,78,60,${0.25 * strength})`)
      g.addColorStop(0.5, `rgba(154,104,80,${0.12 * strength})`)
      g.addColorStop(0.82, `rgba(255,248,236,${0.2 * strength})`)
      g.addColorStop(0.94, `rgba(255,248,236,${0.1 * strength})`)
      g.addColorStop(1, 'rgba(255,248,236,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, y, r, 0, TAU)
      ctx.fill()
      if (r > 5) {
        ctx.strokeStyle = `rgba(112,72,56,${0.18 * strength})`
        ctx.lineWidth = Math.max(0.7, r * 0.11)
        ctx.beginPath()
        ctx.arc(cx, y, r * 0.78, -Math.PI * 0.62, Math.PI * 0.05)
        ctx.stroke()
        ctx.strokeStyle = `rgba(255,250,238,${0.3 * strength})`
        ctx.lineWidth = Math.max(0.65, r * 0.1)
        ctx.beginPath()
        ctx.arc(cx, y, r * 0.9, Math.PI * 0.38, Math.PI * 1.02)
        ctx.stroke()
      }
      const bg = bctx.createRadialGradient(cx, y, 0, cx, y, r)
      bg.addColorStop(0, `rgba(24,24,24,${0.5 * strength})`)
      bg.addColorStop(0.68, `rgba(40,40,40,${0.32 * strength})`)
      bg.addColorStop(0.86, `rgba(238,238,238,${0.46 * strength})`)
      bg.addColorStop(1, 'rgba(238,238,238,0)')
      bctx.fillStyle = bg
      bctx.beginPath()
      bctx.arc(cx, y, r, 0, TAU)
      bctx.fill()
    }
  }

  // A few larger southern-highland basins
  const basins: Array<[number, number, number]> = [
    [0.235, 0.705, 24],
    [0.31, 0.79, 18],
    [0.63, 0.69, 20],
    [0.73, 0.75, 15],
    [0.155, 0.52, 16],
    [0.86, 0.62, 14],
    [0.8, 0.82, 17],
    [0.4, 0.87, 12],
    [0.58, 0.9, 10],
    [0.91, 0.42, 11],
    [0.09, 0.68, 12],
    [0.28, 0.9, 9],
  ]
  for (const [u, v, r] of basins) drawCrater(u * w, v * h, r, 0.9)

  let medium = 0
  while (medium < 95) {
    const x = rand() * w
    const y = 34 + rand() * (h - 68)
    const r = 4.5 + rand() * 8
    if (inMaria(x, y) && rand() < 0.8) continue
    drawCrater(x, y, r, 0.7 + rand() * 0.3)
    medium++
  }
  for (let i = 0; i < 240; i++) {
    const x = rand() * w
    const y = 18 + rand() * (h - 36)
    const r = 1.5 + rand() * 2.8
    if (inMaria(x, y) && rand() < 0.35) continue
    drawCrater(x, y, r, 0.55)
  }

  // 6. Young ray craters — Tycho, Copernicus, Kepler, Aristarchus, Proclus
  const rayCrater = (u: number, v: number, r: number, rays: number, rayLen: number) => {
    const x = u * w
    const y = v * h
    softOval(ctx, x, y, r * 3.2, r * 3.2, [255, 246, 226], 0.24, 0.08)
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU + (rand() - 0.5) * 0.35
      const len = rayLen * (0.35 + rand() * 0.9) * (r / 14)
      const ex = x + Math.cos(a) * len
      const ey = y + Math.sin(a) * len
      const bend = (rand() - 0.5) * len * 0.18
      const mx = x + Math.cos(a) * len * 0.5 - Math.sin(a) * bend
      const my = y + Math.sin(a) * len * 0.5 + Math.cos(a) * bend
      ctx.lineCap = 'round'
      ctx.strokeStyle = `rgba(255,250,234,${0.08 + rand() * 0.13})`
      ctx.lineWidth = 0.6 + rand() * 1.7
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(mx, my, ex, ey)
      ctx.stroke()
      bctx.lineCap = 'round'
      bctx.strokeStyle = `rgba(235,235,235,${0.05 + rand() * 0.07})`
      bctx.lineWidth = 0.8 + rand() * 1.4
      bctx.beginPath()
      bctx.moveTo(x, y)
      bctx.quadraticCurveTo(mx, my, ex, ey)
      bctx.stroke()
    }
    drawCrater(x, y, r, 1.05)
    softOval(ctx, x, y, r * 1.6, r * 1.6, [255, 252, 240], 0.36, 0.12)
    softOval(bctx, x, y, r * 1.4, r * 1.4, [245, 245, 245], 0.32, 0.12)
  }
  rayCrater(0.512, 0.79, 14, 42, 165)
  rayCrater(0.435, 0.465, 12, 30, 130)
  rayCrater(0.355, 0.445, 8, 20, 95)
  rayCrater(0.322, 0.33, 6.5, 16, 70)
  rayCrater(0.67, 0.285, 5.5, 14, 65)

  const map = new THREE.CanvasTexture(colorCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.anisotropy = lite ? 2 : 4

  const bump = new THREE.CanvasTexture(bumpCanvas)
  bump.wrapS = THREE.RepeatWrapping
  bump.anisotropy = lite ? 1 : 2

  return { map, bump }
}

/** Puffy candy heart centred on the origin. */
export function makeHeartGeometry(lite = false) {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.62)
  shape.bezierCurveTo(0.22, -0.3, 0.95, 0.02, 0.95, 0.56)
  shape.bezierCurveTo(0.95, 1.02, 0.36, 1.12, 0, 0.72)
  shape.bezierCurveTo(-0.36, 1.12, -0.95, 1.02, -0.95, 0.56)
  shape.bezierCurveTo(-0.95, 0.02, -0.22, -0.3, 0, -0.62)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.16,
    bevelSegments: lite ? 6 : 10,
    curveSegments: lite ? 24 : 36,
  })
  geo.center()
  geo.computeVertexNormals()
  return geo
}

/** Teardrop candle flame, pivot at its base. */
export function makeFlameGeometry(segments = 20) {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.036, 0.02),
    new THREE.Vector2(0.054, 0.075),
    new THREE.Vector2(0.058, 0.125),
    new THREE.Vector2(0.046, 0.2),
    new THREE.Vector2(0.024, 0.275),
    new THREE.Vector2(0.008, 0.32),
    new THREE.Vector2(0, 0.345),
  ]
  return new THREE.LatheGeometry(pts, segments)
}
