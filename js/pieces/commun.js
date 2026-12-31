// Ce que toutes les pièces ont en commun : dalle, murs, lambris, portes.
import { THREE, mail, boite, boule } from '../outils.js';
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
