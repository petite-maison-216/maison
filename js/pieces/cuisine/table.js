// Cuisine : la table, les cookies et la tarte au chocolat. On les mange pour de vrai, et ils reviennent.
import { THREE, boite, cyl, boule, mail, semis, borne, doux } from '../../outils.js';
import { vapeur } from './meubles.js';

const BOIS = '#c98548', FONCE = '#a5642f', TX = 1.9, TZ = 2.72, YT = .77;

// Ce qu'on grignote : un morceau de moins à chaque fois, en commençant par le dernier. Puis tout revient.
function grignoter(morceaux) {
  const l = morceaux.map(g => { g.userData.mobile = true; return { g, y: g.position.y, u: 1, v: 1 }; });
  return {
    // rend ce qu'il reste après cette bouchée
    croquer() { for (let i = l.length; i--;) if (l[i].v) { l[i].v = 0; return i; } return -1; },
    remettre() { l.forEach((e, i) => setTimeout(() => { e.v = 1; }, i * 130)); },
    animer(dt) { for (const e of l) { if (e.u === e.v) continue; e.u = doux ? e.v : borne(e.u + (e.v ? 1 : -1) * dt * 2.6, 0, 1); e.g.visible = e.u > 0; e.g.scale.setScalar(Math.max(.001, e.v ? e.u * (1 + Math.sin(e.u * Math.PI) * .25) : Math.sqrt(e.u))); e.g.position.y = e.y + (e.v ? 0 : (1 - e.u) * .32); } }
  };
}

export function table({ pose, groupe, contact }) {
  contact(TX, TZ, 1.9, 1.9);
  const g = groupe(TX, 0, TZ, 'table'); g.userData.fixe = true;
  pose(cyl(.72, .7, .05, BOIS, 56), 0, YT - .025, 0, g); pose(cyl(.6, .6, .04, FONCE, 48), 0, YT - .065, 0, g); pose(cyl(.06, .1, .62, FONCE, 20), 0, .39, 0, g); pose(cyl(.3, .34, .06, FONCE, 32), 0, .06, 0, g);
  // un set rond et festonné sous la tarte
  const fes = []; for (let i = 0; i < 22; i++) fes.push({ x: Math.cos(i / 22 * 6.283) * .29, y: YT + .003, z: Math.sin(i / 22 * 6.283) * .29, c: '#fff6e6' }); pose(semis(new THREE.CylinderGeometry(.045, .045, .006, 16), fes), 0, 0, 0, g); pose(cyl(.29, .29, .006, '#fff6e6', 48), 0, YT + .003, 0, g); pose(cyl(.24, .24, .007, '#ee7a94', 48), 0, YT + .0035, 0, g);
  // deux verres de lait
  for (const [x, z] of [[-.5, -.18], [.06, -.5]]) { pose(cyl(.04, .034, .085, '#fffdf8', 20), x, YT + .046, z, g); const v = pose(new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .13, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f0f2', transparent: true, opacity: .4, roughness: .1, side: THREE.DoubleSide })), x, YT + .066, z, g); v.renderOrder = 3; }
  // chaises
  const chaise = (x, z, ry, c) => { const s = groupe(x, 0, z, null, g); s.rotation.y = ry; pose(boite(.44, .05, .42, BOIS, .02), 0, .45, 0, s); pose(boite(.4, .045, .38, c, .022), 0, .49, 0, s); for (const i of [-1, 1]) { pose(cyl(.022, .018, .44, FONCE, 12), i * .18, .22, .17, s); pose(boite(.04, .98, .04, FONCE, .012), i * .19, .49, -.19, s); } for (const y of [.68, .82, .96]) pose(boite(.4, .07, .028, BOIS, .012), 0, y, -.195, s); };
  chaise(.93, .24, -1.35, '#ee7a94'); chaise(-.62, -.84, .6, '#f2b632'); contact(TX + .95, TZ + .24, .7, .7); contact(TX - .62, TZ - .84, .7, .7);
}

export function tarte({ pose, groupe, touche }) {
  const g = groupe(TX, YT, TZ, 'tarte'), B = '#ffffff';
  pose(cyl(.1, .13, .02, B, 32), 0, .012, 0, g); pose(cyl(.028, .04, .1, B, 20), 0, .06, 0, g); pose(cyl(.27, .22, .025, B, 56), 0, .12, 0, g); const bord = mail(new THREE.TorusGeometry(.268, .01, 8, 56), '#f7b1bf'); bord.rotation.x = Math.PI / 2; pose(bord, 0, .131, 0, g);
  const N = 8, A = Math.PI * 2 / N, choco = new THREE.MeshStandardMaterial({ color: '#4a2214', roughness: .28 }), PATE = '#d9964a', DORE = '#e8ac60';
  const part = (r, h, m) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, -A / 2 + .012, A / 2 - .012); s.lineTo(0, 0); const e = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); e.rotateX(-Math.PI / 2); return mail(e, m); };
  const parts = Array.from({ length: N }, (_, i) => {
    const p = groupe(0, .134, 0, null, g); p.rotation.y = i * A + .35;
    pose(part(.225, .016, PATE), .004, 0, 0, p); pose(part(.205, .042, choco), .004, .016, 0, p);
    for (let k = 0; k < 5; k++) { const a = (k - 2) * A / 5; pose(cyl(.021, .017, .068, k % 2 ? PATE : DORE, 10), .004 + Math.cos(a) * .216, .034, Math.sin(a) * .216, p); }
    // crème et framboise, copeaux
    pose(cyl(.024, .028, .012, '#fff6e6', 16), .15, .064, 0, p); pose(boule(.018, '#fff6e6'), .15, .074, 0, p); const f = groupe(.15, .098, 0, null, p); for (let k = 0; k < 9; k++) { const a = k * 2.4, u = k / 9; pose(boule(.0085, k % 2 ? '#e2315f' : '#c81f4e'), Math.cos(a) * .013 * (1 - u * .6), -.006 + u * .02, Math.sin(a) * .013 * (1 - u * .6), f); }
    for (const [x, z, r] of [[.08, .018, .6], [.1, -.022, 1.7], [.19, .04, 2.4], [.185, -.05, .2]]) pose(boite(.026, .004, .006, '#f3d2a0', .001), x, .06, z, p).rotation.y = r;
    return p;
  });
  touche(g, .62, .26, .62, 0, .13, 0);
  // une part déjà servie : on voit l'intérieur
  parts[N - 1].removeFromParent(); const a = groupe(TX + .43, YT, TZ + .3, 'tarte'); pose(cyl(.15, .11, .014, B, 40), 0, .008, 0, a); const servie = parts.pop(); a.add(servie); servie.position.set(-.1, .016, 0); servie.rotation.y = 0; a.rotation.y = 2.5; pose(boite(.17, .006, .016, '#dfe3e8', .002), 0, .02, .11, a); touche(a, .32, .16, .32, 0, .06, 0);
  return grignoter([servie, ...parts].reverse());
}

export function cookies(a) {
  const { pose, groupe, touche, alea } = a, g = groupe(TX - .4, YT, TZ + .3, 'cookies');
  pose(cyl(.225, .16, .022, '#24808a', 48), 0, .012, 0, g); pose(cyl(.17, .17, .004, '#2f929b', 40), 0, .024, 0, g);
  const PATE = ['#d1914b', '#c98540', '#d99c58'], profil = [[0, 0], [.066, 0], [.076, .007], [.075, .015], [.062, .023], [.03, .027], [0, .028]].map(p => new THREE.Vector2(...p)), galette = new THREE.LatheGeometry(profil, 24);
  const poses = [...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * .108, .027, Math.sin(i * 1.047) * .108]), [0, .036, 0], ...Array.from({ length: 3 }, (_, i) => [Math.cos(i * 2.094 + .5) * .062, .063, Math.sin(i * 2.094 + .5) * .062]), [.004, .094, 0]];
  const l = poses.map(([x, y, z], i) => {
    const c = groupe(x, y, z, null, g); c.rotation.set((alea() - .5) * .22, alea() * 6, (alea() - .5) * .22); pose(mail(galette, PATE[i % 3]), 0, 0, 0, c);
    for (let k = 0; k < 8; k++) { const t = k * 2.4 + i, r = .012 + Math.sqrt(k / 8) * .05; pose(boule(.0105, k % 4 === 3 ? '#7a3d1f' : '#43200f', 1, .7, 1), Math.cos(t) * r, .026 - r * r * 1.6, Math.sin(t) * r, c); } return c;
  });
  touche(g, .48, .12, .48, 0, .05, 0);   // basse : la tarte est juste derrière
  const chaud = groupe(0, .06, 0, null, g), souffle = vapeur(a, chaud, 6, .04), bouchees = grignoter(l); let tiede = 0;
  return { croquer: bouchees.croquer, remettre() { tiede = 1; bouchees.remettre(); }, animer(dt, temps) { bouchees.animer(dt); tiede = Math.max(0, tiede - dt * .12); souffle(temps, tiede); } };
}
