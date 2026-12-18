import * as THREE from 'three';

/** Draws LED-style signage on a canvas: no image or font files to load. */
export function ledTexture(lines: { text: string; size: number; color: string }[], w = 1024, h = 512, bg = 'dark'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  if (bg === 'dark') {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1a0504'); grad.addColorStop(1, '#050101');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  } else { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const total = lines.reduce((s, l) => s + l.size * 1.1, 0);
  let y = h / 2 - total / 2;
  for (const l of lines) {
    y += l.size * 0.55;
    g.font = `900 ${l.size}px "Arial Black", Impact, sans-serif`;
    g.shadowColor = l.color; g.shadowBlur = l.size * 0.25;
    g.fillStyle = l.color;
    g.fillText(l.text, w / 2, y);
    y += l.size * 0.55;
  }
  // LED pixel grid
  g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
  for (let yy = 0; yy < h; yy += 4) g.fillRect(0, yy, w, 1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
