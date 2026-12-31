// Outils de dessin partagés par toutes les pièces.
// Repère : x vers la droite, y vers le haut, z vers le devant. Unité : environ 1 m.
import * as THREE from '../fixe/three.module.min.js';
import { RoundedBoxGeometry } from '../fixe/RoundedBoxGeometry.js';

export { THREE };
export const doux = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const borne = THREE.MathUtils.clamp;

// Hasard « fixe » : la même graine redonne toujours le même dessin.
export const hasard = graine => () => (graine = (graine * 16807) % 2147483647) / 2147483647;

const mats = {};
export const mat = (c, o) => mats[c + JSON.stringify(o || {})] ||= Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: .82, ...o }), { userData: { uni: !o } });
export const mail = (g, c) => { const m = new THREE.Mesh(g, c.isMaterial ? c : mat(c)); m.castShadow = m.receiveShadow = true; return m; };
export const boite = (w, h, d, c, r = .03) => mail(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c);
export const cyl = (r1, r2, h, c, n = 32) => mail(new THREE.CylinderGeometry(r1, r2, h, n), c);
// les toutes petites boules (pépites, framboises, boutons) ont moins de facettes : ça ne se voit pas, et la maison reste fluide
export const boule = (r, c, sx = 1, sy = 1, sz = 1) => { const n = r < .012 ? 12 : r < .03 ? 18 : 28, m = mail(new THREE.SphereGeometry(r, n, Math.round(n * .7)), c); m.scale.set(sx, sy, sz); return m; };

export function toile(w, h, dessin) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Un dessin qui contient de l'écriture : refait dès que les polices sont là, ou quand son contenu change.
export function toileEcrite(w, h, dessin) {
  const net = (g) => { g.save(); g.clearRect(0, 0, w, h); dessin(g, w, h); g.restore(); }, t = toile(w, h, net);
  t.refaire = () => { net(t.image.getContext('2d')); t.needsUpdate = true; };
  Promise.all(['600 40px Caveat', '600 40px Fredoka'].map(f => document.fonts.load(f))).then(t.refaire, () => { /* l'écriture simple reste */ }); return t;
}

const ombre = toile(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 8, 64, 64, 64); d.addColorStop(0, '#0009'); d.addColorStop(.6, '#0004'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });

export function formeCoeur() {
  const c = new THREE.Shape(); c.moveTo(0, -.045); c.bezierCurveTo(-.09, .01, -.05, .06, 0, .025); c.bezierCurveTo(.05, .06, .09, .01, 0, -.045); return c;
}

// Beaucoup de petits objets identiques dessinés d'un coup : fleurs, barrière, frise…
// liste : [{ x, y, z, rx, ry, rz, s, c }]
export function semis(geometrie, liste, matiere = new THREE.MeshStandardMaterial({ roughness: .82 })) {
  const m = new THREE.InstancedMesh(geometrie, matiere, liste.length), o = new THREE.Object3D(), c = new THREE.Color();
  liste.forEach((e, i) => { o.position.set(e.x, e.y, e.z); o.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0); o.scale.setScalar(e.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(e.c)); });
  m.castShadow = m.receiveShadow = true; return m;
}

// Un petit pavé aux bords adoucis, léger à dessiner : pour ce qui est posé par dizaines (livres, touches…)
export const pave = (w, h, d, r = .006) => new RoundedBoxGeometry(w, h, d, 1, r);

// Soude entre elles les parties immobiles de chaque objet : une seule chose à dessiner au lieu de cinquante, et la même image.
// Ce qui bouge, se cache ou s'étire pendant la visite porte userData.mobile : il reste à part.
const UNI = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
export function souder(racine) {
  racine.updateMatrixWorld(true); const lots = new Map();
  (function visiter(o, porteur) {
    if (o.userData.mobile || o.userData.action) porteur = o;
    const m = o.material, g = o.geometry;
    if (o.isMesh && !o.isInstancedMesh && !Array.isArray(m) && m.visible && !m.transparent && !g.attributes.color && !o.children.length) {
      const cle = [porteur.uuid, m.userData.uni ? 'uni' : m.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join();
      if (!lots.has(cle)) lots.set(cle, { porteur, liste: [] }); lots.get(cle).liste.push(o);
    }
    o.children.forEach(e => visiter(e, porteur));
  })(racine, racine);
  const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const { porteur, liste } of lots.values()) {
    if (liste.length < 2) continue;
    const m0 = liste[0].material, uni = m0.userData.uni, retour = porteur.matrixWorld.clone().invert(); let ns = 0, ni = 0;
    for (const { geometry: g } of liste) { ns += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(ns * 3), nor = new Float32Array(ns * 3), sup = new Float32Array(ns * (uni ? 3 : 2)), idx = new Uint32Array(ni); let s = 0, i = 0;
    for (const o of liste) {
      const { position: p, normal: n, uv } = o.geometry.attributes, ix = o.geometry.index, c = o.material.color; M.multiplyMatrices(retour, o.matrixWorld); N.getNormalMatrix(M); const envers = M.determinant() < 0;
      for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(M).toArray(pos, (s + k) * 3); v.fromBufferAttribute(n, k).applyMatrix3(N).normalize().toArray(nor, (s + k) * 3); if (uni) c.toArray(sup, (s + k) * 3); else if (uv) { sup[(s + k) * 2] = uv.getX(k); sup[(s + k) * 2 + 1] = uv.getY(k); } }
      const nb = ix ? ix.count : p.count; for (let k = 0; k < nb; k++) { const q = envers ? k - k % 3 + 2 - k % 3 : k; idx[i + k] = s + (ix ? ix.getX(q) : q); }
      s += p.count; i += nb; o.removeFromParent();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute(uni ? 'color' : 'uv', new THREE.BufferAttribute(sup, uni ? 3 : 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, uni ? UNI : m0); m.castShadow = liste[0].castShadow; m.receiveShadow = liste[0].receiveShadow; m.renderOrder = liste[0].renderOrder; porteur.add(m);
  }
}

// Chaque pièce a son atelier : tout ce qu'on y pose va dans le groupe de cette pièce.
export function atelier(racine, graine) {
  const pose = (m, x = 0, y = 0, z = 0, p = racine) => { m.position.set(x, y, z); p.add(m); return m; };
  const groupe = (x, y, z, action, p = racine) => { const g = new THREE.Group(); if (action) g.userData.action = action; return pose(g, x, y, z, p); };
  // zone invisible, plus large que l'objet, pour le toucher facilement au doigt
  const touche = (g, w, h, d, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); pose(m, x, y, z, g); };
  const contact = (x, z, w, d, y = .006, o = .55) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: ombre, transparent: true, opacity: o, depthWrite: false, color: '#5a2010' })); m.rotation.x = -Math.PI / 2; pose(m, x, y, z); m.renderOrder = 1; return m; };
  return { racine, alea: hasard(graine), pose, groupe, touche, contact };
}
