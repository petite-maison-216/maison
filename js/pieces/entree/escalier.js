// Entrée : l'escalier en angle. Il monte le long du mur de droite, tourne au coin, et finit au-dessus des manteaux.
import { THREE, mail, boite, cyl, boule, semis, toile, formeCoeur } from '../../outils.js';
import { P } from '../../plan.js';

const LA = .9, G = .24, M = .23, PAL = .95;      // largeur, profondeur d'une marche, hauteur d'une marche, palier d'angle
const Z0 = PAL + 9 * G, YP = 10 * M;              // pied de l'escalier, hauteur du palier d'angle

export function escalier({ pose, groupe, touche }, L) {
  const X = L - LA, esc = groupe(0, 0, 0, 'escalier'); esc.userData.fixe = true;
  const BOIS = '#c57d40', CREME = '#fbe6cb', TAPIS = '#d94d6c';
  const milieu = L - LA / 2;

  // première volée : 9 marches vers le fond
  for (let i = 0; i < 9; i++) {
    const y = (i + 1) * M, zd = Z0 - i * G;
    pose(mail(new THREE.BoxGeometry(LA, y - .04, G), CREME), milieu, (y - .04) / 2, zd - G / 2, esc);
    pose(boite(LA + .05, .045, G + .035, BOIS, .012), milieu - .02, y - .022, zd - G / 2 + .015, esc);
    pose(boite(.5, .012, G + .045, TAPIS, .005), milieu, y + .004, zd - G / 2 + .015, esc); pose(boite(.5, M - .04, .012, TAPIS, .004), milieu, y - M / 2 - .02, zd + .006, esc);
  }
  // palier d'angle, puis trois marches vers la gauche
  pose(mail(new THREE.BoxGeometry(LA, YP - .04, PAL), CREME), milieu, (YP - .04) / 2, PAL / 2, esc);
  pose(boite(LA + .05, .045, PAL + .035, BOIS, .012), milieu - .02, YP - .022, PAL / 2 + .015, esc); pose(boite(.5, .012, PAL + .04, TAPIS, .005), milieu, YP + .004, PAL / 2 + .02, esc); pose(boite(.5, M - .04, .012, TAPIS, .004), milieu, YP - M / 2 - .02, PAL + .006, esc);
  for (let i = 0; i < 3; i++) {
    const y = YP + (i + 1) * M, x = X - i * G - G / 2;
    pose(boite(G + .035, .045, PAL, BOIS, .012), x + .015, y - .022, PAL / 2, esc); pose(mail(new THREE.BoxGeometry(.02, M, PAL - .02), CREME), x + G / 2 - .01, y - M / 2 - .03, PAL / 2, esc);
  }
  // le côté de cette volée : découpé en escalier sous les marches, droit dessous
  const cote = [[0, YP - .2], [0, YP + M - .045]]; for (let i = 1; i < 3; i++) cote.push([-i * G, YP + i * M - .045], [-i * G, YP + (i + 1) * M - .045]);
  cote.push([-3 * G, YP + 3 * M - .045], [-3 * G, YP + 3 * M - .2]);
  pose(mail(new THREE.ExtrudeGeometry(new THREE.Shape(cote.map(p => new THREE.Vector2(...p))), { depth: .05, bevelEnabled: false }), '#fff3e0'), X, 0, PAL - .06, esc);

  // rampe
  const RAMPE = .82, xr = X + .04, hauteur = z => M / G * (Z0 - z) + M / 2 + RAMPE;
  const barreaux = []; for (let i = 0; i < 9; i++) for (const d of [.06, .18]) { const z = Z0 - i * G - d, bas = (i + 1) * M, h = hauteur(z) - bas; barreaux.push([z, bas, h]); }
  for (const [z, bas, h] of barreaux) pose(cyl(.014, .014, h, '#fff6e6', 10), xr, bas + h / 2, z, esc);
  const za = Z0 + .03, zb = PAL + .02, main = pose(boite(.06, .05, Math.hypot(za - zb, hauteur(zb) - hauteur(za)) + .05, BOIS, .022), xr, (hauteur(za) + hauteur(zb)) / 2 + .02, (za + zb) / 2, esc); main.rotation.x = Math.atan(M / G);
  const poteau = (z, bas, haut) => { pose(boite(.1, haut - bas, .1, '#fff6e6', .015), xr, (bas + haut) / 2, z, esc); pose(boite(.13, .04, .13, BOIS, .012), xr, haut, z, esc); };
  poteau(Z0 + .06, 0, 1.06); pose(boule(.062, '#d9a441'), xr, 1.13, Z0 + .06, esc); poteau(PAL, YP - .25, 3.08);

  // le côté : plinthe, et un petit placard dessous
  pose(boite(.03, .13, Z0, '#fff3e0', .012), X - .012, .065, Z0 / 2, esc);
  for (let z = .2; z < Z0 - .1; z += .2) { const h = z < PAL ? YP - .2 : Math.floor((Z0 - z) / G + 1) * M - .16; if (h > .2 && (z < .98 || z > 1.82)) pose(mail(new THREE.BoxGeometry(.01, h, .012), '#e5c39d'), X - .004, .13 + h / 2, z, esc); }
  touche(esc, LA, 1.1, Z0, milieu, 1, Z0 / 2);
  const pl = groupe(X, 0, 1.4, 'placard'); pl.userData.fixe = true;
  pose(boite(.05, 1.3, .78, '#fff6e6', .012), -.01, .67, 0, pl); pose(boite(.04, 1.18, .66, '#ee7a94', .012), -.03, .66, 0, pl); pose(boule(.028, '#d9a441'), -.065, .66, .25, pl);
  const c = mail(new THREE.ShapeGeometry(formeCoeur()), '#fff0d8'); c.scale.setScalar(2.3); c.rotation.y = -Math.PI / 2; pose(c, -.0525, .98, 0, pl);

  // trois petits tableaux qui suivent la montée
  const tableau = (z, y, w, h, bois, dessin) => { const g = groupe(L - .03, y, z); g.rotation.y = -Math.PI / 2; pose(boite(w + .1, h + .1, .04, bois, .012), 0, 0, 0, g); pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: toile(128, 160, dessin), roughness: .9 })), 0, 0, .022, g); };
  const fondu = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 128, 160); };
  tableau(2.72, 1.85, .36, .45, '#24757b', g => { fondu(g, '#fff0d8'); g.fillStyle = '#e4825a'; g.beginPath(); g.ellipse(64, 96, 25, 20, 0, 0, 7); g.fill(); for (const [x, y] of [[30, 72], [51, 52], [77, 52], [98, 72]]) { g.beginPath(); g.ellipse(x, y, 10, 13, 0, 0, 7); g.fill(); } });
  tableau(2.14, 2.24, .36, .45, '#d9a441', g => { fondu(g, '#f7b1bf'); g.fillStyle = '#d94d6c'; g.beginPath(); g.moveTo(64, 118); g.bezierCurveTo(8, 80, 32, 34, 64, 62); g.bezierCurveTo(96, 34, 120, 80, 64, 118); g.fill(); });
  tableau(1.56, 2.62, .36, .45, '#fff3e0', g => { fondu(g, '#8fd0d2'); g.fillStyle = '#f2b632'; g.beginPath(); g.arc(64, 78, 24, 0, 7); g.fill(); g.strokeStyle = '#f2b632'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * .628; g.beginPath(); g.moveTo(64 + Math.cos(a) * 33, 78 + Math.sin(a) * 33); g.lineTo(64 + Math.cos(a) * 44, 78 + Math.sin(a) * 44); g.stroke(); } });

  // applique au-dessus de la porte
  const ap = groupe(L, 2.42, 3.87); pose(cyl(.06, .06, .03, '#b9823c', 20), -.015, 0, 0, ap).rotation.z = Math.PI / 2; const br = pose(cyl(.012, .012, .16, '#b9823c', 10), -.09, 0, 0, ap); br.rotation.z = Math.PI / 2;
  const globe = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffb765', emissiveIntensity: 0, roughness: .5 }); pose(boule(.095, globe), -.18, .05, 0, ap).castShadow = false;
  return { eclairer(m) { globe.emissiveIntensity = .15 + 1 * m; } };
}
