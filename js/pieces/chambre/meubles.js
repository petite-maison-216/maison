// Chambre : le lit, les chevets, l'étagère à peluches, le fauteuil et le tapis.
import { THREE, toile, boite, cyl, boule, mail, formeCoeur, semis } from '../../outils.js';

const BOIS = '#c98548', FONCE = '#a5642f', LAITON = '#d9a441', PRUNE = '#8a4f93', CREME = '#fff3e6';
export const LIT = { x: 3, y: .575 };

export function lit({ pose, groupe, contact }) {
  const g = groupe(LIT.x, 0, 0, 'lit'); g.userData.fixe = true; contact(LIT.x, 1.15, 2.7, 3);
  // tête de lit capitonnée
  const f = new THREE.Shape(); f.moveTo(-1.02, 0); f.lineTo(1.02, 0); f.lineTo(1.02, .82); f.quadraticCurveTo(1.0, 1.0, .8, 1.02); f.quadraticCurveTo(0, 1.24, -.8, 1.02); f.quadraticCurveTo(-1.0, 1.0, -1.02, .82);
  pose(mail(new THREE.ExtrudeGeometry(f, { depth: .06, bevelThickness: .035, bevelSize: .03, bevelSegments: 5, curveSegments: 20 }), PRUNE), 0, .12, .085, g);
  const boutons = [], losanges = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 7 - j % 2; i++) { const x = -.84 + i * .28 + (j % 2) * .14, y = .72 + j * .17; if (y > 1.12 && Math.abs(x) > .75) continue; boutons.push({ x, y, z: .185, c: '#f2b632' }); } pose(semis(new THREE.SphereGeometry(.014, 12, 8), boutons), 0, 0, 0, g);
  // cadre et matelas
  pose(boite(2.02, .2, 2.08, BOIS, .03), 0, .2, 1.18, g); for (const x of [-.94, .94]) pose(cyl(.045, .03, .11, FONCE, 14), x, .055, 2.12, g); pose(boite(1.92, .2, 2.02, '#fffaf4', .07), 0, .38, 1.17, g);
  // couette en patchwork
  const pat = toile(512, 512, (c) => { const T = ['#b3a1ea', '#fff3e6', '#c8b9f2', '#f7c3d0', '#a48fe2']; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = i * 85.4, y = j * 85.4; c.fillStyle = T[(i * 2 + j * 3) % 5]; c.fillRect(x, y, 86, 86); c.strokeStyle = '#ffffff90'; c.setLineDash([7, 6]); c.lineWidth = 2.5; c.strokeRect(x + 7, y + 7, 71, 71); c.setLineDash([]);
    if ((i + j) % 3 === 0) { const a = x + 42.7, b = y + 45; c.fillStyle = (i * 2 + j * 3) % 5 === 1 ? '#ee7a94' : '#fff3e6'; c.beginPath(); c.moveTo(a, b + 17); c.bezierCurveTo(a - 32, b - 6, a - 17, b - 27, a, b - 10); c.bezierCurveTo(a + 17, b - 27, a + 32, b - 6, a, b + 17); c.fill(); } } });
  const tissu = new THREE.MeshStandardMaterial({ map: pat, roughness: .95 }), couette = boite(2.06, .26, 1.5, tissu, .1); pose(couette, 0, .445, 1.5, g); pat.wrapS = pat.wrapT = THREE.RepeatWrapping;
  // le motif descend sur les côtés sans s'étirer
  { const { position: p, normal: n, uv } = couette.geometry.attributes; for (let i = 0; i < p.count; i++) { const bas = .13 - p.getY(i), cx = Math.abs(n.getX(i)) > Math.abs(n.getZ(i)); uv.setXY(i, (p.getX(i) + (cx ? Math.sign(p.getX(i)) * bas : 0)) / 1.72 + .5, .5 - (p.getZ(i) + (cx ? 0 : Math.sign(p.getZ(i)) * bas)) / 1.72); } }
  pose(boite(2.07, .1, .3, '#fff3e6', .045), 0, .54, .83, g); pose(boite(2.075, .02, .05, '#ee7a94', .008), 0, .585, .93, g);
  // oreillers et coussins
  for (const s of [-1, 1]) { const o = pose(boite(.86, .2, .5, s < 0 ? '#fffaf4' : '#ffe6ec', .1), s * .47, .62, .4, g); o.rotation.set(.75, s * .05, 0); }
  { const c = formeCoeur(), e = new THREE.ExtrudeGeometry(c, { depth: .02, bevelThickness: .028, bevelSize: .022, bevelSegments: 6, curveSegments: 14 }); e.scale(3.1, 3.1, 1.6); const m = pose(mail(e, '#ee4a74'), -.42, .755, .62, g); m.rotation.set(-.42, .12, .06); const q = pose(boite(.34, .34, .14, '#f2b632', .065), .02, .75, .58, g); q.rotation.set(-.42, -.1, .1); }
  // plaid au pied du lit, avec ses franges
  pose(boite(2.09, .27, .4, '#f2b632', .1), 0, .45, 1.98, g); for (const z of [1.88, 2.08]) pose(boite(2.094, .272, .03, '#fff3e6', .1), 0, .45, z, g);
  const fr = []; for (let i = 0; i < 16; i++) for (const s of [-1, 1]) fr.push({ x: s * 1.047, y: .3, z: 1.8 + i * .0245, c: i % 2 ? '#f2b632' : '#fff3e6' }); pose(semis(new THREE.CylinderGeometry(.006, .009, .08, 6), fr), 0, 0, 0, g);
  // les chaussons, au pied du lit
  for (const [x, z, r, c, k] of [[-1.28, 1.62, .5, '#ee7a94', .92], [-1.16, 1.78, .3, '#ee7a94', .92], [-1.3, 2.12, .9, '#24808a', 1.1], [-1.14, 2.24, .75, '#24808a', 1.1]]) { const s = groupe(x, 0, z, null, g); s.rotation.y = r; s.scale.setScalar(k); const f = pose(cyl(.058, .054, .03, c, 24), 0, .02, 0, s); f.scale.z = 2.2; const i = pose(cyl(.045, .045, .004, '#fff3e6', 24), 0, .036, -.02, s); i.scale.z = 2; pose(boule(.062, c, 1, .85, 1.2), 0, .04, .055, s); pose(boule(.024, '#fff3e6'), 0, .093, .08, s); }
}

export function chevets({ pose, groupe, contact }) {
  const meuble = (x, action) => { const g = groupe(x, 0, .3, action); g.userData.fixe = true; contact(x, .32, .75, .8); pose(boite(.46, .04, .42, BOIS, .015), 0, .54, 0, g); pose(boite(.42, .36, .38, CREME, .015), 0, .34, 0, g); pose(boite(.36, .13, .02, '#c8b9f2', .008), 0, .42, .195, g); pose(boite(.36, .13, .02, '#c8b9f2', .008), 0, .265, .195, g); for (const y of [.42, .265]) pose(boule(.014, LAITON), 0, y, .212, g); for (const a of [-.17, .17]) for (const b of [-.14, .14]) pose(cyl(.02, .014, .17, FONCE, 10), a, .085, b, g); return g; };
  // à gauche : la lampe de chevet, en champignon
  const g = meuble(1.68, 'chevet'), abat = new THREE.MeshStandardMaterial({ color: '#ffd3dc', emissive: '#ff9f7a', emissiveIntensity: 0, roughness: .7 }), dome = new THREE.SphereGeometry(.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  pose(cyl(.075, .085, .02, '#fff3e6', 28), -.04, .57, -.03, g); pose(cyl(.028, .05, .2, '#fff3e6', 20), -.04, .67, -.03, g); const d = pose(mail(dome, abat), -.04, .76, -.03, g); d.scale.y = .85; d.castShadow = false; const s = pose(mail(new THREE.CircleGeometry(.149, 32), abat), -.04, .761, -.03, g); s.rotation.x = Math.PI / 2;
  pose(boite(.17, .025, .12, '#24808a', .006), .1, .573, .11, g).rotation.y = .3; pose(boite(.16, .022, .115, '#f2b632', .006), .1, .597, .11, g).rotation.y = .12;
  const lum = pose(new THREE.PointLight('#ffb083', 0, 5.5, 1.5), 1.7, 1.02, .75);
  // à droite : le réveil et un verre d'eau
  const r = meuble(4.33, 'reveil'); { const h = groupe(-.03, .56, .02, null, r); h.rotation.y = -.35; const c = pose(cyl(.075, .075, .05, '#e2607a', 32), 0, .09, 0, h); c.rotation.x = Math.PI / 2; const k = pose(cyl(.062, .062, .052, '#fffaf0', 32), 0, .09, .001, h); k.rotation.x = Math.PI / 2; for (const [l, a] of [[.045, .5], [.032, 2.2]]) { const m = pose(boite(.006, l, .004, '#43202a', .002), Math.sin(a) * l / 2, .09 + Math.cos(a) * l / 2, .029, h); m.rotation.z = -a; } for (const i of [-1, 1]) { pose(boule(.026, LAITON, 1, .7, 1), i * .045, .165, 0, h); const p = pose(cyl(.007, .007, .04, LAITON, 8), i * .045, .012, 0, h); p.rotation.z = i * .4; } }
  { const v = pose(new THREE.Mesh(new THREE.CylinderGeometry(.034, .03, .1, 24), new THREE.MeshStandardMaterial({ color: '#c9eef2', transparent: true, opacity: .5, roughness: .1 })), .13, .612, .08, r); v.renderOrder = 3; }
  return { eclairer(m, veille) { abat.emissiveIntensity = .1 + .8 * m; lum.intensity = 3.4 * m * veille; } };
}

// L'étagère à peluches, sur le mur de droite. Elles regardent toutes vers le lit.
export function peluches({ pose, groupe, touche }, L) {
  const g = groupe(L - .16, 1.52, 1.12, 'peluches'); g.userData.fixe = true; pose(boite(.3, .04, 1.5, BOIS, .012), 0, -.02, 0, g); for (const z of [-.6, .6]) pose(boite(.2, .13, .03, FONCE, .01), .04, -.09, z, g);
  const N = '#43202a', assise = (z, c, k = 1, ventre) => { const p = groupe(-.01, 0, z, null, g); p.rotation.y = -Math.PI / 2 - z * .22; p.scale.setScalar(k); pose(boule(.088, c, 1, 1.1, .92), 0, .088, 0, p); if (ventre) pose(boule(.062, ventre, 1, 1.1, .6), 0, .085, .05, p); pose(boule(.074, c), 0, .222, .01, p); for (const s of [-1, 1]) { pose(boule(.034, c, 1, .9, 1.5), s * .058, .034, .078, p); pose(boule(.027, c, .85, 1.7, .9), s * .088, .115, .032, p).rotation.z = s * .5; pose(boule(.0085, N), s * .028, .234, .077, p); } return p; };
  // un ours
  { const p = assise(-.56, '#b87a45', 1.12, '#e8c49a'); pose(boule(.034, '#e8c49a', 1.1, .8, .8), 0, .205, .07, p); pose(boule(.012, N, 1.2, .8, .8), 0, .214, .098, p); for (const s of [-1, 1]) { pose(boule(.028, '#b87a45', 1, 1, .6), s * .055, .285, 0, p); pose(boule(.016, '#e8c49a', 1, 1, .5), s * .055, .285, .012, p); } pose(boite(.05, .03, .02, '#e2315f', .008), 0, .15, .075, p); }
  // un lapin
  { const p = assise(-.27, '#fff0e6', .96, '#ffffff'); for (const s of [-1, 1]) { const o = pose(boule(.024, '#fff0e6', 1, 3, .7), s * .034, .34, -.005, p); o.rotation.z = -s * .16; const i = pose(boule(.013, '#f7b1bf', 1, 3.6, .5), s * .035, .34, .009, p); i.rotation.z = -s * .16; } pose(boule(.009, '#ee7a94'), 0, .212, .083, p); }
  // un petit dragon vert
  { const p = assise(.02, '#6cc08a', 1.06, '#d9f0c4'); pose(boule(.044, '#6cc08a', 1.1, .75, 1), 0, .2, .06, p); for (let i = 0; i < 4; i++) { const c = pose(mail(new THREE.ConeGeometry(.02, .042, 10), '#f2b632'), 0, .3 - i * .062, -.028 - Math.sin(i * .9) * .055, p); c.rotation.x = -.5 - i * .3; } for (const s of [-1, 1]) pose(boule(.005, N), s * .013, .212, .1, p); }
  // un chat gris
  { const p = assise(.31, '#a9a4c2', 1, '#f2eefb'); for (const s of [-1, 1]) { const o = pose(mail(new THREE.ConeGeometry(.026, .05, 12), '#a9a4c2'), s * .042, .292, .005, p); o.rotation.z = -s * .25; } pose(boule(.022, '#f2eefb', 1.3, .7, .8), 0, .205, .075, p); pose(boule(.007, '#ee7a94'), 0, .214, .093, p); const q = mail(new THREE.TorusGeometry(.06, .014, 8, 20, 3.6), '#a9a4c2'); pose(q, .1, .06, -.03, p); }
  // une pieuvre lilas
  { const p = groupe(-.01, 0, .59, null, g); p.rotation.y = -Math.PI / 2 - .13; pose(boule(.1, '#b7a2ea', 1, .95, 1), 0, .13, 0, p); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; pose(boule(.034, '#a48fe2', 1.2, .8, 1.2), Math.cos(a) * .082, .028, Math.sin(a) * .082, p); } for (const s of [-1, 1]) { pose(boule(.011, N), s * .034, .14, .094, p); pose(boule(.012, '#f7b1bf', 1.2, .7, .4), s * .058, .115, .083, p); } const b = mail(new THREE.TorusGeometry(.014, .0035, 6, 14, Math.PI), N); b.rotation.z = Math.PI; pose(b, 0, .118, .098, p); }
  touche(g, .34, .42, 1.5, -.02, .2, 0);
}

export function fauteuil({ pose, groupe, contact }) {
  const g = groupe(.82, 0, 1.0, 'fauteuil'), J = '#f0b93c', J2 = '#f7cb5e'; g.rotation.y = .5; g.userData.fixe = true; contact(.82, 1.0, 1.25, 1.2);
  pose(boite(.82, .24, .74, J, .08), 0, .27, 0, g); const d = pose(boite(.82, .74, .24, J, .12), 0, .66, -.3, g); d.rotation.x = -.1; for (const s of [-1, 1]) pose(boite(.2, .44, .72, J, .09), s * .36, .4, .02, g); pose(boite(.54, .16, .58, J2, .07), 0, .43, .06, g); for (const x of [-.3, .3]) for (const z of [-.26, .28]) pose(cyl(.03, .02, .16, FONCE, 12), x, .08, z, g);
  const c = pose(boite(.32, .32, .14, '#ee7a94', .065), .04, .65, -.08, g); c.rotation.set(-.3, 0, .14); pose(boite(.22, .025, .56, '#fff3e6', .01), .36, .635, .06, g); pose(boite(.025, .3, .56, '#fff3e6', .01), .475, .5, .06, g); for (let i = 0; i < 4; i++) pose(boite(.226, .028, .04, '#a48fe2', .01), .36, .636, -.14 + i * .14, g);
}

// Un tapis en nuage, un pouf en tricot, des livres et une tasse de thé.
export function tapis({ pose, groupe, contact }) {
  const g = groupe(1.75, 0, 3.35, 'tapis'); g.userData.fixe = true;
  const bulles = [[0, 0, .62], [-.62, .08, .5], [.66, .06, .52], [-.32, -.3, .48], [.34, -.3, .5], [.3, .32, .46], [-.3, .34, .44], [-1.0, .06, .33], [1.05, .1, .34]]; bulles.forEach(([x, z, r], i) => { pose(cyl(r + .05, r + .05, .012, '#f7b1bf', 48), x, .008 + i * .0002, z, g); pose(cyl(r, r, .016, '#fffaf4', 48), x, .011 + i * .0002, z, g); });
  const p = groupe(-.62, .02, .1, null, g); contact(1.13, 3.45, .8, .8, .024); pose(boule(.3, '#4a9fa3', 1, .62, 1), 0, .18, 0, p); for (let i = 0; i < 7; i++) { const t = mail(new THREE.TorusGeometry(.3 * Math.sin((i + 1.2) / 8.4 * Math.PI), .03, 8, 36), i % 2 ? '#57adb0' : '#4a9fa3'); t.rotation.x = Math.PI / 2; pose(t, 0, .18 + Math.cos((i + 1.2) / 8.4 * Math.PI) * .18, 0, p); }
  const l = groupe(.35, .02, .12, null, g); l.rotation.y = .3; contact(2.1, 3.47, .6, .5, .024); [['#c23f5c', .32], ['#f2b632', .3], ['#24808a', .27]].forEach(([c, w], i) => { const b = groupe(0, .02 + i * .038, 0, null, l); b.rotation.y = i * .22 - .2; pose(boite(w, .034, .22, c, .005), 0, 0, 0, b); pose(boite(w - .01, .024, .215, '#fffaf0', .002), .008, 0, .004, b); });
  pose(cyl(.038, .032, .07, '#fff3e6', 24), .02, .15, 0, l); pose(cyl(.033, .033, .003, '#c9803a', 24), .02, .184, 0, l); pose(mail(new THREE.TorusGeometry(.02, .006, 8, 18), '#fff3e6'), .062, .15, 0, l);
}
