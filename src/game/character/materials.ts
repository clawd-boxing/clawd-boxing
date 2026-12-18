import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ---------- shared geometry (created once, reused by every fighter) ---------- */
export const GEO = {
  sphere: new THREE.SphereGeometry(1, 28, 20),
  sphereLow: new THREE.SphereGeometry(1, 16, 12),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 24),
  box: new THREE.BoxGeometry(1, 1, 1),
  torus: new THREE.TorusGeometry(1, 0.24, 14, 40),
  thigh: new THREE.CapsuleGeometry(0.165, 0.36, 6, 16),
  shin: new THREE.CapsuleGeometry(0.15, 0.34, 6, 16),
  upperArm: new THREE.CapsuleGeometry(0.145, 0.3, 6, 16),
  foreArm: new THREE.CapsuleGeometry(0.135, 0.26, 6, 16),
  antenna: new THREE.CapsuleGeometry(0.062, 0.2, 4, 12),
  headband: (() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = (Math.PI * i) / 16;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.65, Math.sin(a) * 0.68 + 0.06, -0.1));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05, 10, false);
  })(),
  /** Original pixel emblem: Clawd's own face (round head, two eyes, two antennae). */
  emblem: (() => {
    const rows = ['X.....X', '.X...X.', '.XXXXX.', 'XXXXXXX', 'X.XXX.X', 'XXXXXXX', '.XXXXX.'];
    const parts: THREE.BufferGeometry[] = [];
    rows.forEach((row, r) => row.split('').forEach((ch, c) => {
      if (ch !== 'X') return;
      const g = new THREE.BoxGeometry(0.038, 0.038, 0.02);
      g.translate((c - 3) * 0.04, (3 - r) * 0.04, 0);
      parts.push(g);
    }));
    return mergeGeometries(parts)!;
  })()
};

/* ---------- procedural fabric bump (no image files needed) ---------- */
function fabricBump(): THREE.Texture {
  const size = 128, c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!, img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const weave = (Math.sin(x * 1.6) * Math.sin(y * 1.6)) * 30;
    const v = 128 + weave + (Math.random() - 0.5) * 70, i = (y * size + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

let base: ReturnType<typeof makeBase> | null = null;
function makeBase() {
  const bump = fabricBump();
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  return {
    fabric: std({ color: '#1b1a1a', roughness: 0.95, bumpMap: bump, bumpScale: 0.6 }),
    fabricDark: std({ color: '#121212', roughness: 0.96, bumpMap: bump, bumpScale: 0.6 }),
    skin: std({ color: '#e3251f', roughness: 0.55 }),
    eye: new THREE.MeshPhysicalMaterial({ color: '#040404', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
    catchlight: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    soleWhite: std({ color: '#ececec', roughness: 0.55 }),
    shoeRed: std({ color: '#d41f19', roughness: 0.4 }),
    shoeBlack: std({ color: '#141414', roughness: 0.35 }),
    lace: std({ color: '#f2f2f2', roughness: 0.8 }),
    plastic: std({ color: '#161616', roughness: 0.3, metalness: 0.1 }),
    pad: std({ color: '#0e0e0e', roughness: 0.9, bumpMap: bump, bumpScale: 0.4 }),
    metal: std({ color: '#7a7a7a', roughness: 0.3, metalness: 1 }),
    glow: std({ color: '#ff2a22', emissive: '#ff1a12', emissiveIntensity: 2.4, roughness: 0.4 }),
    cap: std({ color: '#0a0a0a', roughness: 0.6 }),
    cuff: std({ color: '#eeeeee', roughness: 0.6 })
  };
}
export function baseMaterials() {
  if (!base) base = makeBase();
  return base;
}

const gloveCache = new Map<string, THREE.Material>();
/** Leather glove: glossy clearcoat over a coloured base. One material per colour, shared. */
export function gloveMaterial(hex: string): THREE.Material {
  let m = gloveCache.get(hex);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.3 });
    gloveCache.set(hex, m);
  }
  return m;
}
