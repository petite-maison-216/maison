// Cuisine, mur du fond : placards, four et hotte, évier, étagères, appareil à gâteaux, frigo.
import { THREE, toile, toileEcrite, boite, cyl, boule, mail, doux } from '../../outils.js';
import { H } from '../../plan.js';

const VERT = '#2f8f72', PANNEAU = '#3da383', PIED = '#256f59', BOIS = '#c98548', FONCE = '#a5642f', LAITON = '#d9a441', CREME = '#fff6e6';
const PT = .93;   // hauteur du plan de travail

// De la vapeur : des petits nuages qui montent. force : 0 rien, 1 beaucoup
export function vapeur({ pose }, parent, n = 6, r = .05) {
  const l = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.userData = { d: i / n, mobile: true }; m.renderOrder = 4; return pose(m, 0, 0, 0, parent); });
  return (temps, force) => { for (const m of l) { const u = doux ? m.userData.d : (temps * .42 + m.userData.d) % 1; m.position.set(Math.sin(u * 5 + m.userData.d * 19) * r * 1.1, u * r * 9, Math.cos(m.userData.d * 23) * r * .7); m.scale.setScalar(.5 + u * 1.3); m.material.opacity = Math.sin(u * Math.PI) * .5 * force; m.visible = force > .01; } };
}

export function placards({ pose, groupe, contact }) {
  const g = groupe(0, 0, 0, 'evier'); g.userData.fixe = true; contact(1.7, .5, 3.7, 1.2);
  const bas = (x0, x1, n) => {
    const w = x1 - x0, m = (x0 + x1) / 2, l = w / n; pose(boite(w, .78, .56, VERT, .012), m, .49, .3, g); pose(boite(w, .12, .48, PIED, .01), m, .06, .27, g); pose(boite(w + .02, .05, .66, BOIS, .015), m, PT - .025, .33, g);
    for (let i = 0; i < n; i++) { const x = x0 + l * (i + .5); pose(boite(l - .035, .15, .03, PANNEAU, .01), x, .785, .585, g); pose(boite(l - .035, .52, .03, PANNEAU, .01), x, .425, .585, g); pose(boite(l - .14, .4, .012, VERT, .006), x, .425, .602, g); pose(boule(.018, LAITON), x, .785, .615, g); pose(boule(.018, LAITON), x + (i % 2 ? -1 : 1) * (l / 2 - .06), .6, .615, g); }
  };
  bas(.06, 1.01, 2); bas(1.79, 3.28, 3);
  // évier en céramique
  pose(boite(.66, .27, .58, '#ffffff', .035), 2.5, .815, .36, g);
  const cuve = toile(128, 96, (c) => { const d = c.createRadialGradient(64, 58, 6, 64, 48, 76); d.addColorStop(0, '#8fb3b0'); d.addColorStop(.6, '#b4cfcc'); d.addColorStop(1, '#e2f0ee'); c.fillStyle = d; c.fillRect(0, 0, 128, 96); c.fillStyle = '#6d8f8c'; c.beginPath(); c.arc(64, 50, 7, 0, 7); c.fill(); });
  const f = pose(mail(new THREE.PlaneGeometry(.54, .42), new THREE.MeshStandardMaterial({ map: cuve, roughness: .3 })), 2.5, .952, .37, g); f.rotation.x = -Math.PI / 2;
  const v = (y, z) => new THREE.Vector3(0, y, z); pose(mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(0, 0), v(.2, 0), v(.31, .06), v(.29, .16), v(.23, .175)]), 24, .015, 10), LAITON), 2.5, .93, .11, g); for (const s of [-1, 1]) { pose(cyl(.018, .022, .05, LAITON, 12), 2.5 + s * .11, .97, .11, g); pose(boite(.05, .014, .014, LAITON, .005), 2.5 + s * .11, 1, .115, g); }
  // savon, éponge, torchon
  pose(cyl(.032, .036, .12, '#ee7a94', 16), 2.98, PT + .06, .16, g); pose(cyl(.008, .008, .05, CREME, 8), 2.98, PT + .14, .16, g); pose(boite(.05, .012, .016, CREME, .004), 2.97, PT + .165, .17, g); pose(boite(.1, .035, .07, '#f2b632', .012), 2.95, PT + .018, .3, g);
  pose(boite(.2, .3, .02, '#fff0d8', .008), 2.5, .74, .663, g); for (const y of [.63, .67]) pose(boite(.202, .018, .022, '#e2315f', .004), 2.5, y, .664, g);
  // bocal d'ustensiles
  { const b = groupe(1.95, PT, .17, null, g); pose(cyl(.062, .055, .15, '#f2b632', 24), 0, .075, 0, b); for (const [x, z, c, r] of [[-.02, 0, BOIS, .16], [.025, .01, '#e2315f', -.14], [0, -.025, '#e0a568', .03]]) { const m = groupe(x, .1, z, null, b); m.rotation.z = r; pose(cyl(.008, .008, .24, c, 8), 0, .1, 0, m); pose(boule(.028, c, 1, 1.35, .4), 0, .23, 0, m); } }
}

export function fourneau(a) {
  const { pose, groupe, touche } = a, g = groupe(1.4, 0, 0, 'four'); g.userData.fixe = true;
  pose(boite(.75, .84, .6, CREME, .03), 0, .47, .32, g); pose(boite(.68, .06, .5, '#6b4a52', .01), 0, .04, .3, g); pose(boite(.77, .045, .66, '#4b3742', .015), 0, PT - .02, .33, g);
  for (const x of [-.18, .18]) for (const z of [.2, .47]) { const t = mail(new THREE.TorusGeometry(.085, .012, 8, 28), '#2b1f2e'); t.rotation.x = Math.PI / 2; pose(t, x, PT + .012, z, g); pose(cyl(.035, .035, .014, '#6f5866', 18), x, PT + .008, z, g); }
  for (let i = 0; i < 5; i++) { const b = pose(cyl(.026, .03, .035, '#e2315f', 16), -.26 + i * .13, .79, .632, g); b.rotation.x = Math.PI / 2; }
  pose(boite(.62, .48, .035, '#f6e2c2', .02), 0, .42, .628, g); const p = pose(cyl(.013, .013, .5, LAITON, 12), 0, .7, .672, g); p.rotation.z = Math.PI / 2; for (const s of [-1, 1]) pose(boite(.02, .02, .05, LAITON, .005), s * .22, .7, .65, g);
  // derrière la vitre : une plaque de cookies qui cuit
  const vue = toile(256, 160, (c) => {
    const d = c.createRadialGradient(128, 30, 8, 128, 80, 150); d.addColorStop(0, '#ffcf7a'); d.addColorStop(.55, '#e2812f'); d.addColorStop(1, '#6d2a14'); c.fillStyle = d; c.fillRect(0, 0, 256, 160); c.fillStyle = '#5a2513'; c.fillRect(18, 104, 220, 9);
    for (let i = 0; i < 5; i++) { const x = 44 + i * 42; c.fillStyle = '#c9823d'; c.beginPath(); c.ellipse(x, 98, 18, 11, 0, 0, 7); c.fill(); c.fillStyle = '#e0a257'; c.beginPath(); c.ellipse(x - 2, 95, 13, 6, 0, 0, 7); c.fill(); c.fillStyle = '#4a2416'; for (const [dx, dy] of [[-7, -2], [4, -5], [8, 2], [-1, 2]]) { c.beginPath(); c.arc(x + dx, 96 + dy, 2.4, 0, 7); c.fill(); } }
    c.fillStyle = '#ffffff30'; c.beginPath(); c.moveTo(30, 160); c.lineTo(74, 160); c.lineTo(150, 0); c.lineTo(106, 0); c.fill();
  });
  pose(boite(.5, .33, .012, '#6b4a52', .01), 0, .41, .647, g); const vitre = new THREE.MeshStandardMaterial({ map: vue, emissiveMap: vue, emissive: '#ffffff', emissiveIntensity: .5, roughness: .25 }); pose(new THREE.Mesh(new THREE.PlaneGeometry(.45, .28), vitre), 0, .41, .655, g);
  // casserole et bouilloire
  { const c = groupe(-.18, PT + .02, .2, null, g); pose(cyl(.115, .105, .13, '#e2315f', 32), 0, .07, 0, c); pose(cyl(.12, .12, .018, '#c81f4e', 32), 0, .14, 0, c); pose(boule(.02, LAITON), 0, .165, 0, c); for (const s of [-1, 1]) pose(boite(.05, .02, .05, '#c81f4e', .008), s * .13, .1, 0, c); }
  { const c = groupe(.18, PT + .02, .47, null, g); pose(boule(.095, '#f2b632', 1, .82, 1), 0, .075, 0, c); pose(cyl(.045, .05, .02, '#d99a1f', 20), 0, .15, 0, c); pose(boule(.014, '#6b4a52'), 0, .17, 0, c); const b = pose(cyl(.012, .022, .09, '#f2b632', 12), -.1, .1, 0, c); b.rotation.z = .8; const an = mail(new THREE.TorusGeometry(.07, .009, 8, 20, Math.PI), '#6b4a52'); pose(an, 0, .13, 0, c); }
  // la hotte : son conduit rejoint celui de la salle de jeu, tout en haut
  const f = new THREE.Shape([[-.42, 0], [.42, 0], [.42, .13], [.2, .5], [.2, H - 1.74], [-.2, H - 1.74], [-.2, .5], [-.42, .13]].map(q => new THREE.Vector2(...q))); pose(mail(new THREE.ExtrudeGeometry(f, { depth: .42, bevelThickness: .012, bevelSize: .012, bevelSegments: 2 }), CREME), 0, 1.74, .012, g); pose(boite(.9, .07, .5, BOIS, .015), 0, 1.76, .235, g);
  touche(g, .8, 1, .7, 0, .5, .33);
  const fumet = groupe(-.18, PT + .19, .2, null, g), souffle = vapeur(a, fumet, 4, .032), lum = pose(new THREE.PointLight('#ff9a4a', 0, 2.6, 1.6), 1.4, .55, 1.05);
  return { eclairer(m, veille) { vitre.emissiveIntensity = .45 + .55 * m; lum.intensity = 1.5 * m * veille; }, animer(temps) { souffle(temps, .55); } };
}

export function etageres({ pose, groupe }) {
  const g = groupe(.52, 0, .12, 'etageres'); g.userData.fixe = true;
  for (const y of [1.78, 2.2]) { pose(boite(.9, .035, .22, BOIS, .01), 0, y, 0, g); for (const x of [-.36, .36]) pose(boite(.025, .1, .16, FONCE, .008), x, y - .06, -.02, g); }
  // bocaux
  [['#fff6e6', .15], ['#e8c48a', .13], ['#5b2f1c', .16]].forEach(([c, h], i) => { const x = -.34 + i * .15; pose(cyl(.052, .052, h, c, 24), x, 1.798 + h / 2, .01, g); pose(cyl(.055, .055, .025, FONCE, 24), x, 1.81 + h, .01, g); pose(boite(.055, .045, .006, CREME, .002), x, 1.798 + h * .5, .061, g); });
  // deux tasses, côte à côte
  for (const [x, c] of [[.16, '#ee7a94'], [.31, '#24808a']]) { pose(cyl(.045, .038, .085, c, 24), x, 1.842, .02, g); pose(mail(new THREE.TorusGeometry(.024, .008, 8, 18), c), x + .05, 1.842, .02, g); }
  // assiettes debout, saladier
  for (const [i, c] of ['#ffffff', '#f7b1bf', '#ffffff', '#8fd8bf'].entries()) { const p = pose(cyl(.115, .115, .012, c, 36), -.32 + i * .05, 2.333, 0, g); p.rotation.set(0, 0, Math.PI / 2 - .12); }
  pose(cyl(.13, .07, .1, '#f2b632', 32), .08, 2.268, .01, g); pose(cyl(.118, .118, .004, '#c98a1f', 32), .08, 2.318, .01, g); pose(cyl(.07, .05, .1, '#e2607a', 24), .33, 2.268, 0, g); for (let i = 0; i < 8; i++) { const t = i * 2.4; const f = pose(boule(.04, i % 2 ? '#5fae58' : '#83bd62', .5, 1.4, .3), .33 + Math.cos(t) * .04, 2.36 + (i % 3) * .02, Math.sin(t) * .04, g); f.rotation.set(Math.sin(t) * .7, -t, -Math.cos(t) * .7); }
}

// L'appareil à gâteaux : on soulève le couvercle, ça fume, et les gâteaux sont prêts. Le livre de recettes est derrière.
export function appareil(a) {
  const { pose, groupe, touche } = a, R = '#e2315f', R2 = '#c81f4e', g = groupe(.52, PT, .37, 'appareil'); g.rotation.y = .12;
  { const l = groupe(-.05, 0, -.23, null, g); l.rotation.x = -.2; pose(boite(.3, .36, .035, '#24808a', .01), 0, .18, 0, l); const t = toileEcrite(240, 288, (c) => { c.fillStyle = '#2f929b'; c.fillRect(0, 0, 240, 288); c.strokeStyle = '#fff0d8'; c.lineWidth = 5; c.strokeRect(14, 14, 212, 260); c.fillStyle = '#fff0d8'; c.textAlign = 'center'; c.font = '600 46px Fredoka, sans-serif'; c.fillText('Recettes', 120, 82);
    c.fillStyle = '#f7cf4a'; c.beginPath(); c.moveTo(70, 200); c.lineTo(170, 200); c.lineTo(156, 244); c.lineTo(84, 244); c.fill(); c.fillStyle = '#ee7a94'; for (const [x, y, r] of [[88, 184, 24], [120, 170, 30], [152, 184, 24]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = R; c.beginPath(); c.arc(120, 136, 11, 0, 7); c.fill(); });
    pose(mail(new THREE.PlaneGeometry(.285, .345), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })), 0, .18, .0185, l); }
  for (const x of [-.17, .17]) for (const z of [-.09, .11]) pose(cyl(.02, .024, .02, '#43303a', 12), x, .01, z, g);
  pose(boite(.46, .085, .32, R, .04), 0, .06, .01, g); pose(boite(.4, .012, .26, '#4b3742', .005), 0, .1, .01, g);
  const gateaux = []; for (let i = 0; i < 6; i++) { const b = pose(boule(.048, i % 2 ? '#e8b066' : '#dd9c50', 1, .55, 1), -.125 + (i % 3) * .125, .108, -.045 + (i > 2 ? .115 : 0), g); gateaux.push(b); pose(boule(.012, '#5b2f1c', 1, .5, 1), b.position.x + .012, .134, b.position.z, g); }
  const co = groupe(0, .105, -.145, null, g); co.userData.mobile = true; pose(boite(.46, .08, .32, R, .038), 0, .045, .155, co); pose(boite(.4, .01, .26, '#4b3742', .004), 0, .006, .155, co); pose(boite(.16, .025, .05, R2, .012), 0, .035, .33, co); pose(boite(.3, .006, .16, '#f7698d', .003), 0, .086, .155, co);
  const voyant = new THREE.MeshStandardMaterial({ color: '#ffe3a0', emissive: '#ffb347', emissiveIntensity: .3 }); pose(boule(.012, voyant), .15, .065, .172, g);
  touche(g, .56, .3, .46, 0, .13, .03);
  const nuage = groupe(0, .13, 0, null, g), souffle = vapeur(a, nuage, 9, .055); let u = 0, cible = 0, fin = 0;
  return {
    ouvrir() { cible = 1; fin = performance.now() + 5200; },
    animer(dt, temps, t) { if (cible && t > fin) cible = 0; u += (cible - u) * (1 - Math.exp(-dt * 6)); co.rotation.x = -u * 1.25; voyant.emissiveIntensity = .3 + u * 1.6; souffle(temps, u); }
  };
}

// Le frigo. Les petits mots collés dessus sont les vrais : ceux qu'on s'écrit.
const NOTES = [[-.09, 1.14, .05], [.2, 1.1, -.07], [-.1, .85, -.05], [.19, .8, .06]], COULEURS = ['#fff1a8', '#ffc6d4', '#bfe9f2', '#d5f0c4'];
export function decouper(g, texte, large) {
  const lignes = []; let l = '';
  for (let mot of String(texte).split(/\s+/)) { while (g.measureText(mot).width > large && mot.length > 1) { let n = mot.length - 1; while (n > 1 && g.measureText(mot.slice(0, n)).width > large) n--; if (l) { lignes.push(l); l = ''; } lignes.push(mot.slice(0, n)); mot = mot.slice(n); } const e = l ? l + ' ' + mot : mot; if (g.measureText(e).width > large && l) { lignes.push(l); l = mot; } else l = e; }
  if (l) lignes.push(l); return lignes;
}
export function frigo({ pose, groupe, contact }) {
  const R = '#f3a0b1', C = '#dfe3e8', g = groupe(3.76, 0, 0, 'frigo'); g.userData.fixe = true; contact(3.76, .45, 1.1, 1);
  pose(boite(.82, 1.84, .62, R, .1), 0, .97, .36, g); for (const x of [-.32, .32]) pose(cyl(.03, .025, .06, '#6b4a52', 12), x, .03, .58, g);
  pose(boite(.8, .46, .07, '#f7b1bf', .035), 0, 1.62, .69, g); pose(boite(.8, 1.2, .07, '#f7b1bf', .035), 0, .765, .69, g);
  for (const [y, h] of [[1.55, .2], [1.12, .3]]) { const p = pose(cyl(.014, .014, h, C, 12), -.335, y, .765, g); for (const s of [-1, 1]) pose(boite(.02, .02, .05, C, .005), -.335, y + s * h * .42, .742, g); }
  pose(boite(.12, .02, .01, C, .004), .22, 1.8, .727, g);
  // dessus : une corbeille de pain
  { const c = groupe(.06, 1.89, .36, null, g); pose(cyl(.2, .16, .13, '#d9a86a', 28), 0, .065, 0, c); for (const y of [.03, .07, .11]) { const t = mail(new THREE.TorusGeometry(.17 + y * .28, .013, 6, 32), '#c08a4c'); t.rotation.x = Math.PI / 2; pose(t, 0, y, 0, c); } for (const [x, z, r, i] of [[-.05, 0, .3, 0], [.06, .03, -.4, 1]]) { const p = groupe(x, .15, z, null, c); p.rotation.set(0, r, .25 - i * .5); pose(boule(.07, i ? '#d9954e' : '#cf8840', 2.4, .75, .85), 0, 0, 0, p); for (const k of [-.07, 0, .07]) pose(boite(.012, .012, .08, '#f3d9b0', .004), k, .05, 0, p).rotation.y = .5; } }

  const papier = (x, y, r, w, h, t, aimant) => { const p = groupe(x, y, .73, null, g); p.rotation.z = r; p.userData.mobile = true; pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })), 0, 0, 0, p).receiveShadow = true; pose(boule(.016, aimant, 1, 1, .5), 0, h / 2 - .022, .006, p); return p; };
  // deux dessins : le chien, et la maison sous le soleil
  const crayon = (c, couleur, l, pts) => { c.strokeStyle = couleur; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  papier(-.13, 1.61, .05, .28, .22, toile(280, 220, (c) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 280, 220); c.fillStyle = '#fff4df'; c.strokeStyle = '#6b4632'; c.lineWidth = 5; c.beginPath(); c.ellipse(120, 130, 58, 30, 0, 0, 7); c.fill(); c.stroke(); for (const x of [78, 98, 146, 164]) crayon(c, '#6b4632', 6, [[x, 154], [x - 2, 184]]); crayon(c, '#6b4632', 6, [[64, 118], [44, 88]]);
    c.fillStyle = '#fff4df'; c.beginPath(); c.arc(196, 92, 30, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#d8955a'; c.beginPath(); c.moveTo(174, 74); c.lineTo(172, 42); c.lineTo(194, 62); c.fill(); c.stroke(); c.fillStyle = '#43202a'; for (const [x, y, r] of [[190, 86, 4], [208, 86, 4], [201, 99, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } crayon(c, '#e2315f', 5, [[200, 108], [200, 120]]); crayon(c, '#6fae57', 7, [[20, 188], [260, 188]]);
  }), '#24808a');
  papier(.2, 1.6, -.06, .2, .26, toile(200, 260, (c) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 200, 260); c.fillStyle = '#f7cf4a'; c.beginPath(); c.arc(156, 46, 20, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const r = i * .785; crayon(c, '#f7cf4a', 4, [[156 + Math.cos(r) * 27, 46 + Math.sin(r) * 27], [156 + Math.cos(r) * 37, 46 + Math.sin(r) * 37]]); }
    crayon(c, '#c23f5c', 7, [[34, 140], [94, 84], [154, 140]]); crayon(c, '#24808a', 6, [[48, 134], [48, 218], [140, 218], [140, 134]]); crayon(c, '#a5642f', 6, [[84, 218], [84, 176], [106, 176], [106, 218]]); c.fillStyle = '#ee7a94'; c.beginPath(); c.moveTo(95, 160); c.bezierCurveTo(68, 142, 80, 122, 95, 135); c.bezierCurveTo(110, 122, 122, 142, 95, 160); c.fill(); crayon(c, '#6fae57', 7, [[12, 222], [188, 222]]);
  }), '#f2b632');

  let textes = []; const notes = NOTES.map(([x, y, r], i) => {
    const t = toileEcrite(256, 256, (c) => {
      c.fillStyle = COULEURS[i]; c.fillRect(0, 0, 256, 256); const s = textes[i]; if (!s) return; c.fillStyle = '#43202a'; c.textAlign = 'center'; c.textBaseline = 'middle';
      let taille = 62, l; do { taille -= 5; c.font = `600 ${taille}px Caveat, cursive`; l = decouper(c, s, 222); } while (l.length * taille * .92 > 200 && taille > 22); l.forEach((x, k) => c.fillText(x, 128, 138 + (k - (l.length - 1) / 2) * taille * .92));
    }), p = papier(x, y, r, .25, .25, t, ['#e2315f', '#24808a', '#f2b632', '#6b4d85'][i]); p.visible = false; return { p, t };
  });
  return { montrer(l) { textes = l.slice(0, NOTES.length); notes.forEach((n, i) => { n.p.visible = !!textes[i]; if (textes[i]) n.t.refaire(); }); } };
}
