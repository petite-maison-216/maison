// Cuisine, l'électroménager : tout rond et tout brillant, comme dans les années 50. Émail pastel et chrome.
import { THREE, toile, boite, cyl, boule, mail, mat, borne } from '../../outils.js';
import { H } from '../../plan.js';
import { vapeur, decouper, papierColle } from './meubles.js';

const ROSE = '#f4a3b5', ROSE2 = '#f8b9c6', BLEU = '#9ed4e4', CREME = '#fff1d8', NOIR = '#3a2c3a', PT = .93, PI = Math.PI;
const email = (c, r = .26) => mat(c, { roughness: r });

// Le chrome : le reflet est peint d'avance (ciel clair, ligne sombre, sol chaud), donc rien à calculer.
const CHROME = new THREE.MeshMatcapMaterial({ matcap: toile(128, 128, (c) => {
  const d = c.createLinearGradient(0, 0, 0, 128); for (const [p, k] of [[0, '#ffffff'], [.3, '#eef3f7'], [.52, '#d3dde6'], [.61, '#a3b0bd'], [.655, '#74818f'], [.71, '#aab2ba'], [.83, '#efebe5'], [1, '#c9bdb2']]) d.addColorStop(p, k); c.fillStyle = d; c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#ffffffd0'; c.beginPath(); c.ellipse(46, 30, 24, 10, -.4, 0, 7); c.fill();
}) });
const JOUR = new THREE.Color('#ffffff'), NUIT = new THREE.Color('#8f84a6'), LAMPE = new THREE.Color('#d9b48c');
export const chromeLaNuit = (m, veille) => CHROME.color.copy(JOUR).lerp(NUIT.clone().lerp(LAMPE, veille), m);

// Adoucit les facettes : les coins ronds ont l'air vraiment ronds, les arêtes vives restent vives.
function lisser(g, limite = .55) {
  const p = g.attributes.position, n = g.attributes.normal, faces = [], coins = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const v = b.clone().cross(c); faces.push({ v, u: v.clone().normalize() }); }
  const cle = i => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`;
  for (let i = 0; i < p.count; i++) { const k = cle(i); (coins.get(k) || coins.set(k, []).get(k)).push(i / 3 | 0); }
  for (let i = 0; i < p.count; i++) { const u = faces[i / 3 | 0].u; a.set(0, 0, 0); for (const f of coins.get(cle(i))) if (faces[f].u.dot(u) > limite) a.add(faces[f].v); a.normalize(); n.setXYZ(i, a.x, a.y, a.z); }
  return g;
}
// Deux points presque au même endroit font une encoche dans le bord arrondi : on n'en garde qu'un.
const net = (s, n = 8) => { const p = s.getPoints(n).filter((q, i, l) => q.distanceTo(l[(i || l.length) - 1]) > 1e-5); return new THREE.Shape(p); };
// Une forme bombée, posée sur y = 0 et adossée à z = 0. haut, bas : rayon des coins vus de face ; bombe : l'arrondi du bord, tout autour
function galbe(w, h, d, haut, bas, bombe, c, fin = 5) {
  const W = w / 2 - bombe, y0 = bombe, y1 = h - bombe, r = Math.max(.003, haut - bombe), q = Math.max(.003, bas - bombe), s = new THREE.Shape(), z = Math.min(bombe, d * .48);
  s.moveTo(0, y0); s.lineTo(W - q, y0); s.absarc(W - q, y0 + q, q, -PI / 2, 0); s.lineTo(W, y1 - r); s.absarc(W - r, y1 - r, r, 0, PI / 2); s.lineTo(-W + r, y1); s.absarc(-W + r, y1 - r, r, PI / 2, PI); s.lineTo(-W, y0 + q); s.absarc(-W + q, y0 + q, q, PI, PI * 1.5); s.closePath();
  const g = new THREE.ExtrudeGeometry(net(s), { depth: d - 2 * z, bevelThickness: z, bevelSize: bombe, bevelSegments: fin, curveSegments: 8 }); g.translate(0, 0, z); return mail(lisser(g), c);
}
const tourne = (pts, c, n = 36) => mail(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), c);
const debout = m => { m.rotation.x = PI / 2; return m; }, couche = m => { m.rotation.z = PI / 2; return m; };
const anneau = (r, e, c, arc = PI * 2) => mail(new THREE.TorusGeometry(r, e, 10, 36, arc), c);
// une poignée chromée : une barre un peu bombée, tenue par deux pattes
function poignee({ pose, groupe }, parent, x, y, z, l, e = .017) { const p = groupe(x, y, z, null, parent); pose(couche(mail(new THREE.CapsuleGeometry(e, l - 2 * e, 6, 14), CHROME)), 0, 0, .045, p); for (const s of [-1, 1]) pose(debout(cyl(e * .75, e * 1.15, .045, CHROME, 14)), s * (l / 2 - e * 2.4), 0, .022, p); return p; }
// un petit cœur chromé, là où il y aurait la marque
function coeur({ pose }, parent, x, y, z, k = 1) { const s = new THREE.Shape(); s.moveTo(0, -.045); s.bezierCurveTo(-.09, .01, -.05, .06, 0, .025); s.bezierCurveTo(.05, .06, .09, .01, 0, -.045); const m = pose(mail(lisser(new THREE.ExtrudeGeometry(s, { depth: .004, bevelThickness: .004, bevelSize: .005, bevelSegments: 3, curveSegments: 10 })), CHROME), x, y, z, parent); m.scale.set(k, k, 1); return m; }

// Le frigo. Les petits mots collés dessus sont les vrais : ceux qu'on s'écrit.
const NOTES = [[-.1, 1.13, .05], [.2, 1.1, -.07], [-.11, .84, -.05], [.19, .8, .06]], COULEURS = ['#fff1a8', '#ffc6d4', '#bfe9f2', '#d5f0c4'];
export function frigo(a) {
  const { pose, groupe, contact } = a, g = groupe(3.76, 0, 0, 'frigo'); g.userData.fixe = true; contact(3.76, .45, 1.1, 1);
  for (const x of [-.3, .3]) for (const z of [.14, .54]) pose(cyl(.028, .034, .08, CHROME, 16), x, .04, z, g);
  pose(galbe(.86, 1.83, .6, .21, .09, .05, email(ROSE)), 0, .06, .04, g);
  pose(galbe(.82, 1.77, .05, .19, .07, .02, '#8c5c68'), 0, .09, .61, g);               // l'ombre du joint
  pose(galbe(.86, 1.81, .095, .21, .09, .045, email(ROSE2), 7), 0, .07, .638, g);      // la porte, bombée
  poignee(a, g, -.22, 1.375, .725, .27, .02); { const e = pose(debout(cyl(.034, .038, .016, CHROME, 24)), -.33, 1.375, .735, g); e.scale.set(1, 1, 1.25); }
  coeur(a, g, .2, 1.375, .73, .62); for (const y of [.36, 1.58]) pose(cyl(.016, .016, .11, CHROME, 14), .432, y, .655, g);
  // dessus : une corbeille de pain
  { const c = groupe(0, 1.885, .34, null, g); pose(cyl(.19, .15, .13, '#d9a86a', 28), 0, .065, 0, c); for (const y of [.03, .07, .11]) { const t = anneau(.16 + y * .28, .013, '#c08a4c'); pose(debout(t), 0, y, 0, c); } for (const [x, z, r, i] of [[-.05, 0, .3, 0], [.06, .03, -.4, 1]]) { const p = groupe(x, .15, z, null, c); p.rotation.set(0, r, .25 - i * .5); pose(boule(.07, i ? '#d9954e' : '#cf8840', 2.4, .75, .85), 0, 0, 0, p); for (const k of [-.07, 0, .07]) pose(boite(.012, .012, .08, '#f3d9b0', .004), k, .05, 0, p).rotation.y = .5; } }
  return papierColle(a, g, .735, NOTES, COULEURS);
}

// La cuisinière et sa hotte.
export function fourneau(a) {
  const { pose, groupe, touche } = a, g = groupe(1.4, 0, 0, 'four'), E = email(CREME); g.userData.fixe = true;
  for (const x of [-.3, .3]) for (const z of [.12, .52]) pose(cyl(.026, .032, .08, CHROME, 16), x, .04, z, g);
  pose(galbe(.77, .84, .6, .07, .07, .035, E), 0, .06, .02, g);
  pose(boite(.775, .04, .65, CHROME, .018), 0, PT - .035, .33, g); pose(boite(.71, .024, .57, email(NOIR, .3), .01), 0, PT - .008, .32, g); pose(galbe(.74, .13, .03, .06, .01, .012, CHROME), 0, PT, .012, g);
  for (const x of [-.18, .18]) for (const z of [.19, .46]) {   // les feux : une couronne et sa grille en fonte
    pose(cyl(.045, .05, .014, CHROME, 24), x, PT + .01, z, g); pose(cyl(.03, .034, .012, NOIR, 20), x, PT + .02, z, g); pose(debout(anneau(.095, .007, NOIR)), x, PT + .03, z, g); for (const r of [PI / 4, -PI / 4]) pose(boite(.19, .008, .011, NOIR, .003), x, PT + .031, z, g).rotation.y = r;
  }
  // les boutons, avec une horloge au milieu
  for (const x of [-.285, -.165, .165, .285]) { pose(debout(cyl(.04, .043, .012, CHROME, 28)), x, .81, .622, g); pose(debout(cyl(.026, .032, .035, email(ROSE), 24)), x, .81, .642, g); pose(boite(.007, .03, .008, CREME, .002), x, .814, .66, g).rotation.z = x * 2; }
  { pose(debout(cyl(.054, .058, .014, CHROME, 32)), 0, .81, .624, g); pose(debout(cyl(.045, .045, .006, '#fffaf0', 28)), 0, .81, .633, g); const m = pose(boite(.006, .034, .004, NOIR, .002), 0, .824, .638, g), h = pose(boite(.007, .024, .004, NOIR, .002), .009, .806, .638, g); m.rotation.z = 0; h.rotation.z = 1.05; }
  // la porte du four et le tiroir
  pose(galbe(.69, .47, .05, .06, .06, .022, email('#ffe6c4')), 0, .275, .61, g); poignee(a, g, 0, .7, .652, .56, .015); pose(galbe(.69, .13, .045, .05, .05, .02, email('#ffe6c4')), 0, .115, .61, g); poignee(a, g, 0, .18, .648, .2, .011);
  // derrière la vitre : une plaque de cookies qui cuit
  const vue = toile(256, 160, (c) => {
    const d = c.createRadialGradient(128, 30, 8, 128, 80, 150); d.addColorStop(0, '#ffcf7a'); d.addColorStop(.55, '#e2812f'); d.addColorStop(1, '#6d2a14'); c.fillStyle = d; c.fillRect(0, 0, 256, 160); c.fillStyle = '#5a2513'; c.fillRect(18, 104, 220, 9);
    for (let i = 0; i < 5; i++) { const x = 44 + i * 42; c.fillStyle = '#c9823d'; c.beginPath(); c.ellipse(x, 98, 18, 11, 0, 0, 7); c.fill(); c.fillStyle = '#e0a257'; c.beginPath(); c.ellipse(x - 2, 95, 13, 6, 0, 0, 7); c.fill(); c.fillStyle = '#4a2416'; for (const [dx, dy] of [[-7, -2], [4, -5], [8, 2], [-1, 2]]) { c.beginPath(); c.arc(x + dx, 96 + dy, 2.4, 0, 7); c.fill(); } }
    c.fillStyle = '#ffffff30'; c.beginPath(); c.moveTo(30, 160); c.lineTo(74, 160); c.lineTo(150, 0); c.lineTo(106, 0); c.fill();
  });
  const vitre = new THREE.MeshStandardMaterial({ map: vue, emissiveMap: vue, emissive: '#ffffff', emissiveIntensity: .5, roughness: .25 }); pose(new THREE.Mesh(new THREE.PlaneGeometry(.47, .28), vitre), 0, .465, .663, g);
  { const c = (w, h, r, S = new THREE.Shape()) => { const W = w / 2 - r, Q = h / 2 - r; S.moveTo(0, -Q - r); S.lineTo(W, -Q - r); S.absarc(W, -Q, r, -PI / 2, 0); S.lineTo(W + r, Q); S.absarc(W, Q, r, 0, PI / 2); S.lineTo(-W, Q + r); S.absarc(-W, Q, r, PI / 2, PI); S.lineTo(-W - r, -Q); S.absarc(-W, -Q, r, PI, PI * 1.5); S.closePath(); return S; }, cadre = net(c(.5, .32, .075)); cadre.holes.push(net(c(.45, .265, .055))); pose(mail(lisser(new THREE.ExtrudeGeometry(cadre, { depth: .008, bevelThickness: .008, bevelSize: .008, bevelSegments: 3, curveSegments: 8 })), CHROME), 0, .465, .66, g); }
  // la casserole
  { const c = groupe(-.18, PT + .036, .2, null, g); pose(tourne([[0, 0], [.1, 0], [.112, .012], [.118, .13], [.112, .13]], email('#e2315f')), 0, 0, 0, c); pose(tourne([[.121, .128], [.118, .14], [.07, .158], [0, .163]], email('#c81f4e')), 0, 0, 0, c); pose(boule(.02, CHROME), 0, .178, 0, c); for (const s of [-1, 1]) pose(boite(.05, .02, .05, CHROME, .009), s * .135, .1, 0, c); }
  // la hotte : son conduit rejoint celui de la salle de jeu, tout en haut
  const Y = 1.72, f = new THREE.Shape(); f.moveTo(-.43, .05); f.lineTo(.43, .05); f.lineTo(.43, .1); f.bezierCurveTo(.41, .36, .22, .36, .19, .56); f.lineTo(.19, H - Y - .02); f.lineTo(-.19, H - Y - .02); f.lineTo(-.19, .56); f.bezierCurveTo(-.22, .36, -.41, .36, -.43, .1); f.closePath();
  pose(mail(lisser(new THREE.ExtrudeGeometry(f, { depth: .38, bevelThickness: .04, bevelSize: .02, bevelSegments: 5, curveSegments: 14 })), E), 0, Y, .05, g); pose(boite(.92, .075, .53, CHROME, .034), 0, Y + .04, .265, g); pose(boite(.43, .035, .475, CHROME, .016), 0, Y + .58, .235, g);
  for (const x of [-.07, 0, .07]) pose(debout(cyl(.016, .018, .02, email(ROSE), 16)), x, Y + .04, .535, g);
  touche(g, .8, 1, .7, 0, .5, .33);
  const fumet = groupe(-.18, PT + .22, .2, null, g), souffle = vapeur(a, fumet, 4, .032), lum = pose(new THREE.PointLight('#ff9a4a', 0, 2.6, 1.6), 1.4, .55, 1.05);
  return { eclairer(m, veille) { vitre.emissiveIntensity = .45 + .55 * m; lum.intensity = 1.5 * m * veille; }, animer(temps) { souffle(temps, .55); } };
}

// Les petits appareils se mettent en route quand on les touche, puis s'arrêtent tout seuls.
const minuteur = () => { let fin = 0; return { lancer(ms) { fin = performance.now() + ms; }, marche: t => t < fin }; };
const vers = (u, cible, dt, v) => u + (cible - u) * (1 - Math.exp(-dt * v));

// Le grille-pain : les tartines sautent.
export function grillepain(a) {
  const { pose, groupe, touche } = a, g = groupe(3.06, PT, .3, 'grillepain'), E = email(BLEU); g.rotation.y = -.12; g.scale.setScalar(1.08);
  for (const x of [-.12, .12]) for (const z of [-.05, .05]) pose(cyl(.014, .017, .02, NOIR, 12), x, .01, z, g);
  pose(galbe(.345, .035, .205, .015, .015, .012, CHROME, 3), 0, .014, -.1025, g); pose(galbe(.335, .185, .19, .085, .02, .03, E, 7), 0, .03, -.095, g); pose(boite(.235, .008, .115, CHROME, .003), 0, .214, 0, g);
  for (const z of [-.03, .03]) pose(boite(.205, .008, .03, '#2b1f2e', .003), 0, .216, z, g);
  coeur(a, g, 0, .125, .095, .5); pose(boite(.008, .1, .02, NOIR, .003), .166, .115, 0, g);
  const pain = groupe(0, 0, 0, null, g), levier = groupe(.18, .16, 0, null, g); pain.userData.mobile = levier.userData.mobile = true; pose(boite(.03, .018, .05, CHROME, .008), 0, 0, 0, levier);
  for (const z of [-.03, .03]) { pose(galbe(.165, .15, .02, .045, .02, .006, '#b9732f', 3), 0, 0, z - .01, pain); pose(galbe(.14, .125, .022, .036, .014, .005, '#f0c47e', 2), 0, .012, z - .011, pain); }
  touche(g, .42, .34, .3, 0, .17, 0); const m = minuteur(); let y = .115, v = 0;
  return { lancer() { if (!m.marche(performance.now())) v = 1.55; m.lancer(5200); }, animer(dt, temps, t) { const cible = m.marche(t) ? .155 : .085; v += ((cible - y) * 60 - v * 6.5) * dt; y = borne(y + v * dt, .06, .42); pain.position.y = y; levier.position.y = vers(levier.position.y, m.marche(t) ? .17 : .085, dt, 14); } };
}

// La bouilloire : elle fume.
export function bouilloire(a) {
  const { pose, groupe, touche } = a, g = groupe(1.985, PT, .36, 'bouilloire'), E = email(ROSE); g.rotation.y = -.5;
  pose(tourne([[0, 0], [.092, 0], [.096, .008], [.092, .022], [0, .024]], CHROME), 0, 0, 0, g); pose(tourne([[.09, .024], [.096, .036], [.093, .08], [.076, .16], [.062, .195], [.058, .2]], E, 40), 0, 0, 0, g); pose(tourne([[.062, .196], [.06, .206], [.045, .224], [.02, .234], [0, .236]], CHROME), 0, 0, 0, g); pose(boule(.015, CHROME), 0, .247, 0, g);
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.045, .062); s.lineTo(-.02, .062); s.closePath(); const b = pose(mail(lisser(new THREE.ExtrudeGeometry(s, { depth: .02, bevelThickness: .017, bevelSize: .012, bevelSegments: 5 }), .3), E), -.066, .13, -.015, g); b.scale.x = -1; }
  pose(mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.05, .2], [.105, .212], [.135, .17], [.125, .1], [.09, .055]].map(q => new THREE.Vector3(q[0], q[1], 0))), 26, .0125, 12), CHROME), 0, 0, 0, g); coeur(a, g, 0, .1, .092, .34).rotation.x = -.16;
  touche(g, .32, .32, .26, .01, .14, 0); const n = groupe(-.115, .2, 0, null, g), souffle = vapeur(a, n, 6, .034), m = minuteur(); let u = 0;
  return { lancer() { m.lancer(5000); }, animer(dt, temps, t) { u = vers(u, m.marche(t) ? 1 : 0, dt, 4); souffle(temps, u); } };
}

// Le robot pâtissier : le fouet tourne dans le bol. Il est posé dans la longueur du buffet.
export function robot(a, parent, x, y, z) {
  const { pose, groupe, touche } = a, g = groupe(x, y, z, 'robot', parent), E = email(ROSE); g.rotation.y = PI / 2; g.scale.setScalar(1.12);
  { const s = pose(tourne([[0, 0], [.1, 0], [.108, .01], [.1, .026], [0, .03]], E), .01, 0, 0, g); s.scale.set(1.75, 1, 1); } pose(tourne([[.07, .02], [.052, .06], [.047, .14], [.055, .2]], E), .115, 0, 0, g);
  { const t = pose(couche(mail(new THREE.CapsuleGeometry(.068, .19, 12, 28), E)), .015, .255, 0, g); t.scale.set(1, 1, .98); } pose(couche(cyl(.0695, .0695, .012, CHROME, 36)), .075, .255, 0, g); pose(couche(cyl(.03, .034, .02, CHROME, 24)), -.146, .255, 0, g);
  pose(debout(cyl(.017, .02, .018, CHROME, 18)), .115, .245, .07, g); coeur(a, g, 0, .258, .066, .42); pose(cyl(.022, .028, .03, CHROME, 20), -.075, .185, 0, g);
  pose(tourne([[.03, .03], [.04, .034], [.062, .06], [.078, .1], [.083, .145], [.087, .147], [.08, .147], [.072, .1], [.05, .06], [0, .05]], CHROME, 40), -.075, 0, 0, g); { const p = pose(anneau(.03, .006, CHROME, PI), -.075, .105, .083, g); p.rotation.set(0, -PI / 2, -PI / 2); }
  pose(cyl(.07, .062, .006, '#fff3d6', 28), -.075, .1, 0, g);
  const f = groupe(-.075, .13, 0, null, g); f.userData.mobile = true; pose(cyl(.007, .007, .07, CHROME, 10), 0, .025, 0, f); for (let i = 0; i < 3; i++) { const w = anneau(.028, .0025, CHROME); w.scale.y = 1.35; pose(w, 0, -.012, 0, f).rotation.y = i * PI / 3; }
  touche(g, .44, .38, .28, 0, .18, 0); const m = minuteur(); let u = 0;
  return { lancer() { m.lancer(4600); }, animer(dt, temps, t) { u = vers(u, m.marche(t) ? 1 : 0, dt, 5); if (u < .01) return; f.rotation.y += dt * 17 * u; f.position.set(-.075 + Math.cos(temps * 7) * .022 * u, .13, Math.sin(temps * 7) * .022 * u); } };
}

// La machine à café : il coule dans la tasse.
export function cafetiere(a) {
  const { pose, groupe, touche } = a, g = groupe(.21, PT, .16, 'cafe'), E = email(BLEU); g.rotation.y = .1;
  pose(galbe(.2, .05, .3, .025, .02, .014, E), 0, 0, 0, g); pose(boite(.16, .008, .13, CHROME, .003), 0, .051, .205, g); for (let i = 0; i < 5; i++) pose(boite(.012, .004, .11, NOIR, .001), -.052 + i * .026, .055, .205, g);
  pose(galbe(.2, .31, .14, .05, .02, .02, E), 0, .02, 0, g); pose(galbe(.2, .13, .27, .05, .045, .03, E, 6), 0, .2, 0, g); pose(boite(.17, .01, .17, CHROME, .004), 0, .333, .12, g);
  for (const x of [-.055, .055]) { pose(debout(cyl(.019, .021, .012, CHROME, 20)), x, .272, .272, g); pose(debout(cyl(.012, .012, .008, CREME, 16)), x, .272, .28, g); } coeur(a, g, 0, .272, .27, .28);
  pose(cyl(.038, .042, .03, CHROME, 28), 0, .19, .2, g); pose(cyl(.034, .026, .022, CHROME, 24), 0, .166, .2, g); pose(debout(mail(new THREE.CapsuleGeometry(.0115, .07, 6, 12), NOIR)), 0, .17, .285, g);
  for (const [x, z, c] of [[-.045, .1, '#fff6e6'], [.045, .1, ROSE2]]) { pose(tourne([[0, 0], [.022, 0], [.033, .035], [.034, .045], [.03, .045], [.02, .008], [0, .006]], email(c), 24), x, .338, z, g); }
  { const t = groupe(0, .058, .2, null, g); pose(tourne([[0, 0], [.024, 0], [.036, .032], [.038, .05], [.034, .05], [.03, .036], [0, .034]], email('#ffffff'), 28), 0, 0, 0, t); pose(cyl(.031, .031, .003, '#6b3a1e', 24), 0, .037, 0, t); const h = pose(anneau(.014, .004, email('#ffffff')), .042, .028, 0, t); h.scale.y = 1.1; }
  const filet = pose(mail(new THREE.CylinderGeometry(.0035, .0045, .065, 10), '#5a2f18'), 0, .125, .2, g); filet.userData.mobile = true; filet.visible = false;
  touche(g, .26, .44, .36, 0, .2, .15); const n = groupe(0, .11, .2, null, g), souffle = vapeur(a, n, 4, .018), m = minuteur(); let u = 0;
  return { lancer() { m.lancer(4200); }, animer(dt, temps, t) { filet.visible = m.marche(t - 400) && m.marche(t); u = vers(u, m.marche(t - 1500) ? 1 : 0, dt, 3); souffle(temps, u); } };
}
