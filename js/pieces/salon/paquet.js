// Salon : le paquet. Il s'ouvre tout seul, à sa date.
import { THREE, mail, boite, cyl, boule } from '../../outils.js';

export const paquetOuvert = () => new Date() >= new Date(2027, 0, 6);

export function paquet({ pose, groupe, contact }) {
  const ouvert = paquetOuvert();
  const paq = groupe(.72, 0, .74, 'paquet'); paq.rotation.y = .25; contact(.72, .78, .95, .95);
  const R = '#e2315f', M = '#c9f5e4'; for (const [w, d, x, z] of [[.5, .03, 0, -.235], [.5, .03, 0, .235], [.03, .5, -.235, 0], [.03, .5, .235, 0]]) pose(boite(w, .4, d, R, .008), x, .2, z, paq); pose(boite(.46, .02, .46, '#a81745', .004), 0, .03, 0, paq);
  pose(boite(.09, .405, .512, M, .006), 0, .2, 0, paq); if (!ouvert) pose(boite(.512, .405, .09, M, .006), 0, .2, 0, paq);
  if (ouvert) {
    pose(boite(.45, .28, .45, '#fff3d8', .06), 0, .2, 0, paq);
    const a = groupe(0, .4, .02, null, paq); a.rotation.set(-.32, -.75, .05);
    pose(boite(.32, .23, .13, '#fff8ec', .055), 0, .08, 0, a); pose(boite(.1, .1, .05, '#f7c6cf', .03), -.08, .16, .03, a); const o = pose(cyl(.075, .08, .07, '#f7c6cf', 32), .03, .07, .085, a); o.rotation.x = Math.PI / 2; const v = pose(cyl(.045, .045, .075, '#2b2030', 32), .03, .07, .088, a); v.rotation.x = Math.PI / 2; pose(boule(.014, '#ffffff'), .012, .09, .124, a); pose(boite(.07, .035, .02, '#ffe9a8', .008), .1, .165, .062, a); pose(boite(.17, .14, .008, '#ffffff', .003), 0, .235, -.01, a); pose(boite(.135, .09, .002, '#7cc9ea', .001), 0, .25, -.004, a); }
  const c = ouvert ? groupe(.42, .2, .24, null, paq) : groupe(0, .43, 0, null, paq); if (ouvert) c.rotation.set(0, -.5, 1.2); pose(boite(.54, .1, .54, '#ee4a74', .012), 0, 0, 0, c); pose(boite(.545, .102, .09, M, .006), 0, .001, 0, c); pose(boite(.09, .102, .545, M, .006), 0, .001, 0, c); for (const s of [-1, 1]) { const n = mail(new THREE.TorusGeometry(.065, .022, 10, 24), M); n.scale.set(1, .7, 1); n.rotation.y = .3 * s; pose(n, s * .065, .085, 0, c); } pose(boule(.03, '#eafcf5'), 0, .075, 0, c);
}
