// Ce que toutes les pièces ont en commun : dalle, murs, lambris, portes.
import { THREE, mail, boite, boule, toile } from '../outils.js';
import { H, P, E } from '../plan.js';

// Sol, dalle, socle d'herbe et les deux murs. Le devant et la gauche sont retirés pour voir dedans.
export function coquille(a, L, { sol, papier, devant = 0 }) {
  const { pose } = a;
  const s = mail(new THREE.PlaneGeometry(L, P), sol); s.rotation.x = -Math.PI / 2; pose(s, L / 2, 0, P / 2);
  pose(boite(L + .3, .3, P + .3, '#fff1dc', .04), L / 2, -.155, P / 2);
  const socle = pose(boite(L + .7, .16, P + .7 + devant, '#8fbf6a', .06), L / 2, -.38, (P + devant) / 2);
  const fond = mail(new THREE.BoxGeometry(L + E, H, E), '#fff1dc'); pose(fond, (L + E) / 2, H / 2, -E / 2);
  const cote = mail(new THREE.BoxGeometry(E, H, P), '#fff1dc'); pose(cote, L + E / 2, H / 2, P / 2);
  const mf = mail(new THREE.PlaneGeometry(L, H), new THREE.MeshStandardMaterial({ map: papier(L), roughness: .95 })); pose(mf, L / 2, H / 2, .002);
  const mc = mail(new THREE.PlaneGeometry(P, H), new THREE.MeshStandardMaterial({ map: papier(P), roughness: .95 })); mc.rotation.y = -Math.PI / 2; pose(mc, L - .002, H / 2, P / 2);
  return { socle, cote };
}

// Lambris crème en bas des murs
const LH = .82;
export function lambrisFond({ pose }, x0, x1) {
  const l = x1 - x0, m = (x0 + x1) / 2;
  pose(boite(l, LH, .04, '#fbe6cb', .01), m, LH / 2, .02); pose(boite(l, .06, .09, '#fff3e0', .02), m, LH, .04); pose(boite(l, .13, .07, '#fff3e0', .02), m, .065, .04);
  for (let x = x0 + .2; x < x1; x += .2) pose(mail(new THREE.BoxGeometry(.012, LH - .2, .01), '#e5c39d'), x, LH / 2 + .03, .042);
}
export function lambrisCote({ pose }, L, z0, z1) {
  const l = z1 - z0, m = (z0 + z1) / 2;
  pose(boite(.04, LH, l, '#fbe6cb', .01), L - .02, LH / 2, m); pose(boite(.09, .06, l, '#fff3e0', .02), L - .04, LH, m); pose(boite(.07, .13, l, '#fff3e0', .02), L - .04, .065, m);
  for (let z = z0 + .2; z < z1; z += .2) pose(mail(new THREE.BoxGeometry(.01, LH - .2, .012), '#e5c39d'), L - .042, LH / 2 + .03, z);
}

// Porte intérieure, sur le mur de droite
export function porte({ pose, groupe }, L, z, action) {
  const por = groupe(L, 0, z, action); por.userData.fixe = true;
  pose(boite(.1, 2.16, 1.2, '#fff6e6', .02), -.01, 1.08, 0, por); pose(boite(.07, 2.02, .98, '#4a9fa3', .015), -.045, 1.01, 0, por);
  for (const [y, h] of [[1.45, .8], [.52, .7]]) { pose(boite(.03, h, .7, '#3b8b90', .012), -.075, y, 0, por); pose(boite(.03, h - .14, .56, '#57adb0', .012), -.084, y, 0, por); }
  pose(boule(.045, '#d9a441'), -.12, .99, -.38, por);
  return por;
}

// Fenêtre sur le jardin, jour et nuit. x, y : son centre ; w, h : la vitre. Les rideaux sont l'affaire de chaque pièce.
export function fenetreJardin({ pose, groupe, alea }, x, y, w, h) {
  const fen = groupe(x, y, 0, 'fenetre'), H2 = Math.round(256 * h / w);
  const vues = [false, true].map(nuit => toile(256, H2, (g) => {
    const Y = v => v * H2, d = g.createLinearGradient(0, 0, 0, H2); for (const [i, c] of (nuit ? ['#171142', '#5a3f8f'] : ['#7cc9ea', '#ffe9c4']).entries()) d.addColorStop(i, c); g.fillStyle = d; g.fillRect(0, 0, 256, H2);
    const rond = (cx, cy, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); };
    if (nuit) { for (let i = 0; i < 34; i++) { g.globalAlpha = .4 + alea() * .6; rond(alea() * 256, alea() * Y(.55), 1.4, '#fff'); } g.globalAlpha = 1; rond(66, Y(.24), 21, '#fff4c9'); rond(57, Y(.21), 18, '#231a55'); }
    else for (const [cx, cy, r] of [[158, .2, 17], [180, .16, 23], [204, .21, 15], [52, .33, 12], [68, .31, 16]]) rond(cx, Y(cy), r, '#ffffffd0');
    const colline = (c, a, b) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, Y(a)); g.quadraticCurveTo(110, Y(b), 256, Y(a + .05)); g.lineTo(256, H2); g.lineTo(0, H2); g.fill(); };
    colline(nuit ? '#382a6b' : '#8fc3a0', .66, .5); for (const [cx, r] of [[40, 26], [74, 18], [206, 30]]) rond(cx, Y(.72), r, nuit ? '#2c2160' : '#6fae57'); colline(nuit ? '#231a4d' : '#79ae5d', .8, .7);
    if (!nuit) for (let i = 0; i < 26; i++) rond(alea() * 256, Y(.86 + alea() * .12), 2.6, ['#ee7a94', '#f2b632', '#fff8ec'][i % 3]);
  }));
  const vitre = pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: vues[0] })), 0, 0, .03, fen); vitre.userData.mobile = true;
  const B = '#fff6e6'; for (const [l, k, bx, by] of [[w + .16, .08, 0, h / 2 + .02], [w + .28, .1, 0, -h / 2 - .04], [.08, h + .06, -w / 2 - .03, 0], [.08, h + .06, w / 2 + .03, 0], [.045, h, 0, 0], [w, .045, 0, h * .12]]) pose(boite(l, k, .1, B, .015), bx, by, .06, fen);
  return { groupe: fen, eclairer(m) { vitre.material.map = vues[m > .5 ? 1 : 0]; } };
}