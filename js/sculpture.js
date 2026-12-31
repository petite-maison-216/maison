// Pour les formes vivantes : on décrit des volumes, on les fond ensemble, et on en tire une seule peau sans couture.
// Un volume est une fonction (x, y, z) qui donne la distance à sa surface : négative dedans, positive dehors.
// Ces fonctions sont appelées des centaines de milliers de fois : pas de Math.hypot ni de tableau dedans.
import { THREE } from './outils.js';

// réunit deux volumes ; k : largeur du raccord
export const fondre = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

export const oeuf = (cx, cy, cz, rx, ry, rz) => (x, y, z) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, d = a / rx, e = b / ry, f = c / rz, k = Math.sqrt(a * a + b * b + c * c), g = Math.sqrt(d * d + e * e + f * f);
  return g < 1e-6 ? -Math.min(rx, ry, rz) : k * (k - 1) / g;
};

// une forme ronde le long d'une courbe. points : [x, y, z, rayon]
export function boudin(points, n = 22) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), r = new THREE.CatmullRomCurve3(points.map((p, i) => new THREE.Vector3(i, p[3], 0)), false, 'centripetal');
  const s = new Float64Array(n * 9);   // pour chaque tronçon : départ, direction, 1 / longueur², rayon, écart de rayon
  for (let i = 0; i < n; i++) { const a = c.getPoint(i / n), b = c.getPoint((i + 1) / n).sub(a), ra = r.getPoint(i / n).y; s.set([a.x, a.y, a.z, b.x, b.y, b.z, 1 / b.lengthSq(), ra, r.getPoint((i + 1) / n).y - ra], i * 9); }
  return (x, y, z) => {
    let d = 1e9;
    for (let i = 0; i < s.length; i += 9) {
      const px = x - s[i], py = y - s[i + 1], pz = z - s[i + 2], ux = s[i + 3], uy = s[i + 4], uz = s[i + 5];
      let t = (px * ux + py * uy + pz * uz) * s[i + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - ux * t, ey = py - uy * t, ez = pz - uz * t, e = Math.sqrt(ex * ex + ey * ey + ez * ez) - s[i + 7] - s[i + 8] * t; if (e < d) d = e;
    }
    return d;
  };
}

// La peau du volume. min, max : la boîte qui le contient. teinte(x, y, z, couleur) : colorie chaque point.
export function sculpter(f, min, max, pas, teinte) {
  const N = min.map((m, i) => Math.ceil((max[i] - m) / pas) + 1), [nx, ny, nz] = N, val = new Float32Array(nx * ny * nz), num = new Int32Array(nx * ny * nz).fill(-1), ici = (i, j, k) => i + nx * (j + ny * k);
  // on mesure d'abord par gros blocs : loin de la surface, le détail ne sert à rien
  const B = 5, loin = pas * B * .87 * 1.7;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const g = f(min[0] + (I + (B - 1) / 2) * pas, min[1] + (J + (B - 1) / 2) * pas, min[2] + (K + (B - 1) / 2) * pas), vide = Math.abs(g) > loin;
    for (let k = K; k < Math.min(K + B, nz); k++) for (let j = J; j < Math.min(J + B, ny); j++) for (let i = I; i < Math.min(I + B, nx); i++) val[ici(i, j, k)] = vide ? g : f(min[0] + i * pas, min[1] + j * pas, min[2] + k * pas);
  }
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), e = pas * .6, g = [0, 0, 0];
  // la direction de sortie, mesurée en quatre points autour
  const pente = (x, y, z) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), d = f(x - e, y + e, z - e), h = f(x + e, y + e, z + e); g[0] = a - b - d + h; g[1] = -a - b + d + h; g[2] = -a + b - d + h; const l = Math.sqrt(g[0] * g[0] + g[1] * g[1] + g[2] * g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return l / (4 * e); };
  // un point par case traversée par la surface, ramené exactement dessus
  const saut = [1, nx, nx * ny];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = ici(i, j, k); let n = 0, x = 0, y = 0, z = 0;
    for (let q = 0; q < 8; q++) { const qx = q & 1, qy = q >> 1 & 1, qz = q >> 2, p = o + qx + qy * nx + qz * saut[2], u = val[p];
      for (let b = 0; b < 3; b++) { if (q >> b & 1) continue; const v = val[p + saut[b]]; if (u < 0 === v < 0) continue; const t = u / (u - v); x += qx + (b === 0 ? t : 0); y += qy + (b === 1 ? t : 0); z += qz + (b === 2 ? t : 0); n++; } }
    if (!n) continue;
    x = min[0] + (i + x / n) * pas; y = min[1] + (j + y / n) * pas; z = min[2] + (k + z / n) * pas;
    const l = pente(x, y, z), d = Math.max(-pas, Math.min(pas, f(x, y, z) / Math.max(l, .3))); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; pente(x, y, z);
    num[o] = pos.length / 3; pos.push(x, y, z); nor.push(g[0], g[1], g[2]); teinte(x, y, z, c); col.push(c.r, c.g, c.b);
  }
  // une facette autour de chaque arête traversée
  const facette = (a, b, d, h, envers) => { if (a < 0 || b < 0 || d < 0 || h < 0) return; envers ? idx.push(a, d, b, a, h, d) : idx.push(a, b, d, a, d, h); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = ici(i, j, k), u = val[o] < 0, X = saut[0], Y = saut[1], Z = saut[2];
    if (u !== val[o + X] < 0) facette(num[o - Y - Z], num[o - Z], num[o], num[o - Y], !u);
    if (u !== val[o + Y] < 0) facette(num[o - X - Z], num[o - X], num[o], num[o - Z], !u);
    if (u !== val[o + Z] < 0) facette(num[o - X - Y], num[o - Y], num[o], num[o - X], !u);
  }
  return peau(pos, nor, col, idx);
}

export function peau(pos, nor, col, idx) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); if (!nor) g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86 })); m.castShadow = m.receiveShadow = true; return m;
}

const lisse = THREE.MathUtils.smoothstep;
// une oreille : une feuille creuse le long d'une ligne [y, z], d'une autre couleur à l'intérieur
export function oreille(ligne, large, dehors, dedans) {
  const c = new THREE.CatmullRomCurve3(ligne.map(p => new THREE.Vector3(0, p[0], p[1])), false, 'centripetal'), nl = 22, nt = 20, pos = [], col = [], idx = [], k = new THREE.Color(), ko = new THREE.Color(dehors), ki = new THREE.Color(dedans);
  for (let i = 0; i <= nl; i++) {
    const u = i / nl, p = c.getPoint(u), t = c.getTangent(u), w = large * Math.max(.02, (1 - u) ** .72 * (.85 + .7 * u)), e = w * .16 + .003;
    for (let j = 0; j <= nt; j++) { const a = j / nt * Math.PI * 2, x = Math.cos(a), s = Math.sin(a), h = s * e + x * x * w * .42; pos.push(x * w, p.y - t.z * h, p.z + t.y * h); k.copy(ko).lerp(ki, s > 0 ? lisse(1 - Math.abs(x), .1, .45) * (1 - u * .55) : 0); col.push(k.r, k.g, k.b); }
  }
  for (let i = 0; i < nl; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  return peau(pos, null, col, idx);
}
