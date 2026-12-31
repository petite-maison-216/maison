// Chambre : le doudou assis sur le lit. Il scintille quand on le touche.
import { THREE, mail, boite, boule, doux } from '../../outils.js';
import { boudin, oeuf, fondre, sculpter, oreille } from '../../sculpture.js';

export function doudou({ pose, groupe, touche, alea }, x, y, z) {
  const g = groupe(x, y, z, 'doudou'); g.rotation.y = -.5; g.scale.setScalar(1.42);
  const ROSE = new THREE.Color('#f8c6cb'), CLAIR = new THREE.Color('#fde0e0'), CREUX = new THREE.Color('#eda9b6'), NOIR = '#2a1a22', LILAS = '#b09be6';

  // ---------- le corps, d'un seul tenant ----------
  const deux = f => { const d = f(1), c = f(-1); return (a, b, e) => Math.min(d(a, b, e), c(a, b, e)); };
  const tronc = oeuf(0, .165, -.01, .135, .165, .125), cou = oeuf(0, .3, .015, .092, .1, .09), crane = oeuf(0, .425, .01, .13, .118, .122), museau = oeuf(0, .384, .158, .128, .088, .104), joues = oeuf(0, .39, .06, .138, .09, .09);
  const avant = deux(s => boudin([[s * .072, .24, .06, .048], [s * .088, .14, .125, .05], [s * .09, .058, .175, .058], [s * .092, .055, .205, .055]], 16)), arriere = deux(s => boudin([[s * .09, .09, 0, .08], [s * .165, .068, .075, .064], [s * .205, .062, .15, .057]], 14));
  const f = (a, b, c) => { const e = fondre(fondre(tronc(a, b, c), cou(a, b, c), .06), arriere(a, b, c), .035); return fondre(fondre(e, avant(a, b, c), .028), fondre(fondre(crane(a, b, c), joues(a, b, c), .05), museau(a, b, c), .06), .03); };
  // un duvet : des petites bosses irrégulières, et le bout du museau plus clair
  const duvet = (a, b, c) => Math.sin(a * 61 + b * 23) * Math.sin(b * 57 - c * 31) * Math.sin(c * 63 + a * 19), poil = (a, b, c) => f(a, b, c) - .0042 * duvet(a, b, c);
  const peau = pose(sculpter(poil, [-.3, -.04, -.18], [.3, .58, .3], .0125, (a, b, c, k) => { const d = duvet(a, b, c); k.copy(ROSE).lerp(d > 0 ? CLAIR : CREUX, Math.min(1, Math.abs(d) * (d > 0 ? .5 : .28))).lerp(CLAIR, .55 * THREE.MathUtils.smoothstep(c, .17, .25) * (b > .3 ? 1 : 0)); }), 0, 0, 0, g);

  // les poils : des petites mèches couchées vers le bas, sauf autour des yeux et sous les pattes
  { const { position: p, normal: n } = peau.geometry.attributes, l = [], u = new THREE.Vector3(), q = new THREE.Vector3(), haut = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < p.count; i += 2) { q.fromBufferAttribute(p, i); u.fromBufferAttribute(n, i); if (q.y < .02 || (q.y > .385 && q.y < .47 && q.z > .04 && q.z < .14 && Math.abs(q.x) > .07) || (q.y > .33 && q.y < .41 && q.z > .235)) continue; l.push([q.clone(), u.clone()]); }
    const k = new THREE.InstancedMesh(new THREE.ConeGeometry(.0125, .03, 5), new THREE.MeshStandardMaterial({ roughness: 1, emissive: '#f0aab4', emissiveIntensity: .13 }), l.length), o = new THREE.Object3D(), c = new THREE.Color();
    l.forEach(([a, b], i) => { b.x += (alea() - .5) * .8; b.y += (alea() - .5) * .8 - .95; b.z += (alea() - .5) * .8; b.normalize(); o.position.copy(a).addScaledVector(b, .0035); o.quaternion.setFromUnitVectors(haut, b); o.scale.setScalar(.6 + alea() * .55); o.updateMatrix(); k.setMatrixAt(i, o.matrix); k.setColorAt(i, c.copy(ROSE).lerp(alea() < .75 ? CLAIR : CREUX, alea() * .6)); });
    k.receiveShadow = true; g.add(k); }

  // où est la peau, en venant du dehors dans une direction
  const surface = (cx, cy, cz, dx, dy, dz) => { const v = new THREE.Vector3(dx, dy, dz).normalize(); let t = .34; for (let i = 0; i < 70; i++) { const d = f(cx + v.x * t, cy + v.y * t, cz + v.z * t); if (d < .0004) break; t -= d * .8; } return { p: new THREE.Vector3(cx, cy, cz).addScaledVector(v, t), v }; };
  const pailletes = new THREE.MeshStandardMaterial({ color: LILAS, roughness: .3, metalness: .25, emissive: '#c9b3ff', emissiveIntensity: .05 });
  for (const s of [-1, 1]) {
    const { p, v } = surface(0, .425, .035, s * .8, .12, .62), o = groupe(p.x, p.y, p.z, null, g); o.lookAt(o.localToWorld(new THREE.Vector3()).add(v)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v);
    pose(boule(.0245, NOIR, .86, 1.12, .34), 0, 0, 0, o); pose(boule(.0072, '#ffffff', 1, 1, .5), s * -.003, .006, .0074, o);
    const n = surface(s * .034, .372, .1, s * .05, .02, 1).p, b = pose(boite(.0085, .026, .006, NOIR, .003), n.x, n.y, n.z, g); b.rotation.y = s * .2;
    // le dessous des pattes arrière, qui brille
    const q = pose(boule(.05, pailletes, 1, 1.04, .42), s * .226, .064, .19, g); q.rotation.y = s * .48;
    pose(oreille([[-.03, 0], [.02, 0], [.055, -.002], [.082, -.012]], .066, '#f8c6cb', LILAS), s * .112, .492, .0, g).rotation.set(-.05, s * .3, -s * .62);
  }

  // ---------- crinière et queue blanches ----------
  const meches = [], haut = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  for (let i = 0; i < 230; i++) { const u = alea(), t = -.15 + u * 2.3, lat = (alea() - .5) * .075, r = .118; meches.push([lat, .425 + Math.cos(t) * r, .012 - Math.sin(t) * r, lat * 6 + (alea() - .5) * .8, Math.cos(t) * .8 + .1 + (alea() - .5) * .5, -Math.sin(t) - .1 + (alea() - .5) * .5, .7 + alea() * .5]); }
  for (let i = 0; i < 190; i++) { const u = alea(); meches.push([(alea() - .5) * .055, .1 + u * .1 + (alea() - .5) * .05, -.12 - u * .13, (alea() - .5) * 1.6, .5 + (alea() - .3) * .9, -.9 + (alea() - .5) * .6, .65 + alea() * .5]); }
  const k = new THREE.InstancedMesh(new THREE.ConeGeometry(.0105, .085, 4), new THREE.MeshStandardMaterial({ roughness: 1 }), meches.length), o = new THREE.Object3D(), c = new THREE.Color();
  meches.forEach(([px, py, pz, vx, vy, vz, s], i) => { v.set(vx, vy, vz).normalize(); o.position.set(px, py, pz).addScaledVector(v, .018); o.quaternion.setFromUnitVectors(haut, v); o.scale.setScalar(s); o.updateMatrix(); k.setMatrixAt(i, o.matrix); k.setColorAt(i, c.set(['#ffffff', '#fbf4f2', '#f3e8ea'][i % 3])); });
  k.receiveShadow = true; g.add(k);

  // ---------- la corne ----------
  const corne = groupe(0, .53, .055, null, g); corne.rotation.x = .3; corne.userData.mobile = true;
  const brillant = new THREE.MeshStandardMaterial({ color: '#b7a2ea', roughness: .22, metalness: .3, emissive: '#d9c6ff', emissiveIntensity: .08 });
  for (const [r, h, sy] of [[.036, 0, .8], [.031, .037, .95], [.0245, .079, 1.1], [.0155, .117, 1.35]]) pose(boule(r, brillant, 1, sy, 1), 0, h, 0, corne); for (const [r, h] of [[.031, .018], [.026, .058], [.018, .1]]) { const t = pose(mail(new THREE.TorusGeometry(r, .0035, 6, 24), '#f4ecff'), 0, h, 0, corne); t.rotation.x = Math.PI / 2; }
  touche(g, .52, .72, .52, 0, .32, .05);

  // ---------- les étincelles ----------
  const e = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .011 : .046, t = i * Math.PI / 4; e[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); }
  const etincelles = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(e), new THREE.MeshBasicMaterial({ color: ['#fff3b8', '#ffffff', '#e2d2ff', '#ffc6d8'][i % 4], transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.userData.mobile = true; m.visible = false; m.renderOrder = 5; m.d = [i * 2.4, .05 + (i % 4) * .035, (i % 5) * .09]; return pose(m, 0, 0, 0, g); });
  let t = 9;
  return {
    scintiller() { t = 0; },
    animer(dt, temps) {
      t += dt; const u = Math.max(0, 1 - t / 2.6), repos = doux ? .1 : .07 + .07 * Math.max(0, Math.sin(temps * 1.1)) ** 6; brillant.emissiveIntensity = repos + u * (doux ? .8 : .75 + .45 * Math.sin(t * 13));
      pailletes.emissiveIntensity = .05 + u * .35; corne.scale.setScalar(1 + (doux ? 0 : Math.sin(Math.min(1, t * 2.2) * Math.PI) * .18));
      for (const m of etincelles) { const v = (t - m.d[2]) / 1.5; m.visible = v > 0 && v < 1; if (!m.visible) continue; const a = m.d[0] + (doux ? 0 : v * 1.6), r = m.d[1] + v * .2; m.position.set(Math.cos(a) * r, .6 + v * .2 + Math.sin(m.d[0] * 3) * .05, .09 + Math.sin(a) * r); m.rotation.set(0, -.3, v * 2.4); m.scale.setScalar(Math.sin(v * Math.PI) * 1.3); m.material.opacity = Math.sin(v * Math.PI); }
    }
  };
}
