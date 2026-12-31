// Salon : canapé, tapis, table basse et ce qui est posé dessus, lampe, étagère, plante, guirlande.
import { THREE, mat, mail, boite, cyl, boule, toile, formeCoeur } from '../../outils.js';
import { H, P } from '../../plan.js';

export function canape({ pose, groupe, contact }) {
  const can = groupe(3.1, 0, .72, 'canape'), VE = '#24808a', VC = '#2f929b';
  contact(3.1, .85, 3.1, 1.5);
  pose(boite(2.5, .26, .9, VE, .08), 0, .27, 0, can); pose(boite(2.5, .68, .26, VE, .12), 0, .62, -.4, can);
  for (const s of [-1, 1]) { pose(boite(.27, .5, .95, VE, .12), s * 1.23, .4, .01, can); pose(boite(1.06, .2, .72, VC, .08), s * .54, .46, .08, can); const d = pose(boite(1.02, .46, .22, VC, .1), s * .54, .74, -.2, can); d.rotation.x = -.14;
    for (const z of [-.33, .33]) pose(cyl(.035, .022, .15, '#8a5226', 12), s * 1.1, .07, z, can); }
  for (const [x, c, r, z] of [[-.86, '#f2b632', .25, .06], [-.55, '#ee7a94', -.14, .1], [.86, '#fff0d8', -.28, .07]]) { const q = pose(boite(.42, .42, .16, c, .08), x, .76, z, can); q.rotation.set(-.3, r * .6, r); }
  pose(boite(.31, .035, .7, '#f4a27e', .015), 1.23, .665, .1, can); pose(boite(.03, .36, .7, '#f4a27e', .012), 1.385, .49, .1, can);
  for (let i = 0; i < 4; i++) pose(boite(.316, .038, .06, '#fff0d8', .015), 1.23, .666, -.14 + i * .16, can);
}

const TX = 3.05, TZ = 2.3;
export function tapisEtTable({ pose, groupe }) {
  const tapis = toile(768, 768, (g) => { g.translate(384, 384);
    const rond = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
    const fest = (r, n, t, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r, t, 0, 7); g.fill(); } };
    fest(352, 36, 30, '#ee7a94'); rond(352, '#ee7a94'); rond(318, '#fff0d8'); fest(280, 28, 24, '#f2b632'); rond(262, '#f2b632'); rond(236, '#fff0d8'); fest(196, 20, 24, '#24808a'); rond(178, '#fff0d8'); rond(150, '#ee7a94'); fest(96, 8, 34, '#fff0d8'); rond(58, '#f2b632'); });
  const tp = new THREE.Mesh(new THREE.CircleGeometry(1.42, 64), new THREE.MeshStandardMaterial({ map: tapis, transparent: true, roughness: 1 })); tp.receiveShadow = true; tp.rotation.x = -Math.PI / 2; pose(tp, 3.05, .012, 2.35); tp.renderOrder = 2;
  const g = groupe(TX, 0, TZ);
  pose(cyl(.62, .6, .06, '#b87238', 48), 0, .4, 0, g); pose(cyl(.5, .48, .03, '#a5642f', 48), 0, .17, 0, g);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; pose(cyl(.032, .024, .4, '#8a5226', 12), Math.cos(a) * .46, .2, Math.sin(a) * .46, g); }
}

export function album({ pose, groupe, touche }) {
  const al = groupe(TX - .2, .43, TZ + .16, 'album'); al.rotation.y = .5;
  pose(boite(.46, .045, .36, '#c23f5c', .012), 0, .035, 0, al); pose(boite(.43, .035, .33, '#fffaf0', .005), .01, .075, 0, al); pose(boite(.46, .02, .36, '#d94d6c', .01), 0, .1, 0, al); pose(boite(.2, .006, .14, '#fff0d8', .002), .02, .113, 0, al);
  const m = mail(new THREE.ShapeGeometry(formeCoeur()), '#c23f5c'); m.rotation.x = -Math.PI / 2; pose(m, .02, .119, 0, al);
  touche(al, .56, .24, .46, 0, .1, 0);
}

export function rosesEtTasse({ pose, groupe, touche }) {
  // roses en briques
  const ros = groupe(TX + .26, .43, TZ - .14, 'roses');
  pose(cyl(.075, .06, .24, new THREE.MeshStandardMaterial({ color: '#bfe5ea', roughness: .15, transparent: true, opacity: .75 }), 24), 0, .12, 0, ros);
  for (const [x, z, h, i] of [[0, 0, .52, .0], [-.1, .06, .42, .3], [.1, .05, .45, -.3], [.03, -.1, .43, .1], [-.07, -.07, .48, .2], [.09, -.05, .38, -.2]]) {
    const t = pose(cyl(.009, .009, h, '#4f9a4b', 8), x * .6, h / 2, z * .6, ros); t.rotation.set(z * 1.4, 0, -x * 1.4);
    const f = groupe(x * 1.35, h + .02, z * 1.35, null, ros); f.rotation.set(z * 2.2, i, -x * 2.2);
    pose(cyl(.03, .02, .03, '#4f9a4b', 8), 0, -.03, 0, f);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566, p = pose(boite(.05, .055, .018, k % 2 ? '#e2315f' : '#ee4a74', .008), Math.cos(a) * .038, .005, Math.sin(a) * .038, f); p.rotation.set(.0, -a + Math.PI / 2, 0); p.rotateX(.35); }
    pose(cyl(.024, .024, .045, '#c81f4e', 12), 0, .015, 0, f); pose(cyl(.013, .013, .014, '#f7698d', 12), 0, .044, 0, f);
    if (h > .43) { const fe = pose(boite(.06, .008, .035, '#5fae58', .004), x * .8 + .035, h * .62, z * .8, ros); fe.rotation.z = .5; } }
  touche(ros, .42, .62, .42, 0, .3, 0);
  // tasse
  const m = groupe(TX + .2, .43, TZ + .3); pose(cyl(.05, .042, .09, '#f2b632', 24), 0, .05, 0, m); pose(cyl(.042, .042, .004, '#5b2f1c', 24), 0, .094, 0, m); const an = mail(new THREE.TorusGeometry(.028, .009, 8, 20), '#f2b632'); pose(an, .058, .05, 0, m);
}

export function lampe({ pose, groupe, touche, contact }) {
  const lam = groupe(1.6, 0, .5, 'lampe'); contact(1.6, .5, .6, .6);
  pose(cyl(.17, .19, .04, '#b9823c'), 0, .02, 0, lam); pose(cyl(.017, .017, 1.45, '#b9823c', 12), 0, .75, 0, lam);
  const abat = new THREE.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffac4a', emissiveIntensity: 0, roughness: .9, side: THREE.DoubleSide });
  pose(mail(new THREE.CylinderGeometry(.15, .27, .34, 40, 1, true), abat), 0, 1.58, 0, lam); pose(boule(.06, '#fff6dd'), 0, 1.52, 0, lam);
  touche(lam, .56, 1.9, .5, 0, .95, 0);
  const lum = new THREE.PointLight('#ffb765', 0, 6, 1.7); pose(lum, 1.75, 1.6, .85);
  // lu : 0 éteinte, 1 allumée
  return { eclairer(m, lu, veille) { lum.intensity = lu * (3 + 4.5 * m) * veille; abat.emissiveIntensity = lu * (.55 + .5 * m); } };
}

export function etagere({ pose, groupe }) {
  pose(boite(.24, .04, 1.5, '#a5642f', .012), 4.87, 1.62, 1.72); for (const z of [1.15, 2.3]) pose(boite(.18, .16, .03, '#8a5226', .01), 4.9, 1.53, z);
  [['#24808a', .3], ['#f2b632', .26], ['#c23f5c', .32], ['#fff0d8', .28], ['#ee7a94', .25]].forEach(([c, h], i) => pose(boite(.17, h, .05, c, .008), 4.87, 1.64 + h / 2, 1.08 + i * .056));
  { // petit lapin en peluche
    const g = groupe(4.86, 1.64, 1.68), c = '#f6d9c4'; pose(boule(.085, c, 1, 1.1, 1), 0, .085, 0, g); pose(boule(.068, c), -.01, .22, 0, g); for (const s of [-1, 1]) { const o = pose(boule(.024, c, 1, 2.8, .9), 0, .325, s * .032, g); o.rotation.x = s * .2; pose(boule(.03, c), -.07, .03, s * .05, g); pose(boule(.0085, '#43202a'), -.072, .232, s * .026, g); } pose(boule(.009, '#ee7a94'), -.079, .213, 0, g); }
  { const g = groupe(4.87, 1.64, 2.18); pose(cyl(.075, .055, .11, '#fff6e6', 24), 0, .055, 0, g); for (let i = 0; i < 9; i++) { const a = i * 2.4, f = pose(boule(.05, i % 2 ? '#6aa84f' : '#83bd62', .55, 1.3, .3), Math.cos(a) * .05, .16 + (i % 3) * .025, Math.sin(a) * .06, g); f.rotation.set(Math.sin(a) * .8, -a, -Math.cos(a) * .8); } }
}

export function plante({ pose, groupe, contact }) {
  const pln = groupe(4.62, 0, .42, 'plante'); contact(4.62, .42, .7, .7);
  pose(cyl(.2, .15, .3, '#ee7a94', 32), 0, .15, 0, pln); pose(cyl(.215, .215, .05, '#f59db0', 32), 0, .29, 0, pln); pose(cyl(.18, .18, .01, '#5b3420', 24), 0, .315, 0, pln);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.13, .06, .13, .24, 0, .38); s.bezierCurveTo(-.13, .24, -.13, .06, 0, 0); const ge = new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false, curveSegments: 10 });
  for (let i = 0; i < 13; i++) { const a = i * 2.4, h = .5 + (i / 13) * .62, r = .06 + (1 - i / 13) * .13; const t = pose(cyl(.009, .012, h - .28, '#4f8a42', 8), Math.cos(a) * r * .5, .3 + (h - .28) / 2, Math.sin(a) * r * .5, pln); t.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25);
    const f = mail(ge, mat(['#4f9a4b', '#66b05a', '#3f8a48'][i % 3], { side: THREE.DoubleSide })); const g = groupe(Math.cos(a) * r, h, Math.sin(a) * r, null, pln); g.rotation.y = -a + Math.PI / 2; f.rotation.x = .85 - i * .04; g.add(f); }
}

export function guirlande({ pose, racine }, L) {
  const ampoules = [], cou = ['#ffd166', '#ff8fa3', '#8fe0d0', '#ffb870'], fil = [];
  const f = (a, b, n) => { for (let k = 0; k < n; k++) for (let i = 0; i < 7; i++) { const t = (k + i / 7) / n, u = i / 7; const v = new THREE.Vector3().lerpVectors(a, b, t); v.y -= Math.sin(u * Math.PI) * .17; fil.push(v); if (i % 2 === 0) { const m = new THREE.MeshStandardMaterial({ color: cou[ampoules.length % 4], emissive: cou[ampoules.length % 4], emissiveIntensity: .35 }); const p = boule(.03, m, 1, 1.25, 1); p.castShadow = false; pose(p, v.x, v.y - .045, v.z); ampoules.push(m); } } };
  f(new THREE.Vector3(.05, H - .08, .09), new THREE.Vector3(L - .09, H - .08, .09), 5); f(new THREE.Vector3(L - .09, H - .08, .09), new THREE.Vector3(L - .09, H - .08, P - .05), 4);
  const t = mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 160, .007, 5), '#6b4632'); t.castShadow = false; racine.add(t);
  // fete : la guirlande scintille quand il y a du nouveau dans la pièce
  return { eclairer(m, fete, temps) { ampoules.forEach((a, i) => a.emissiveIntensity = .4 + (1.9 - .4) * m + fete * (.9 + .9 * Math.sin(temps * 3 + i * 1.7))); } };
}
