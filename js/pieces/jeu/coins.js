// Salle de jeu : tout ce qui la rend vivante. Borne d'arcade, tapis et poufs, circuit, étagère sous la pente, valises, banquette.
import { THREE, toile, boite, cyl, boule, mail, semis, pave, formeCoeur, doux } from '../../outils.js';
import { oeuf, fondre, sculpter } from '../../sculpture.js';
import { CX, LARGEUR, sousPente } from '../../plan.js';
import { arcade as imageArcade, motif, COEUR, police } from './ecrans.js';

export function borne({ pose, groupe, contact, touche }) {
  const g = groupe(9.36, 0, .42, 'arcade'), F = '#ff8f3d', C = '#24808a', N = '#2f2745'; contact(9.36, .5, 1.1, 1.1);
  const profil = new THREE.Shape([[-.34, 0], [.3, 0], [.3, .78], [.4, .86], [.36, .95], [.14, 1.02], [.04, 1.44], [.26, 1.52], [.26, 1.74], [-.34, 1.74]].map(p => new THREE.Vector2(...p)));
  for (const s of [-1, 1]) { const ge = new THREE.ExtrudeGeometry(profil, { depth: .03, bevelThickness: .006, bevelSize: .006, bevelSegments: 2 }); ge.rotateY(-Math.PI / 2); pose(mail(ge, F), s * .35 + .015, 0, 0, g); }
  pose(boite(.66, .78, .58, C, .01), 0, .39, -.04, g); pose(boite(.66, .06, .52, C, .01), 0, 1.7, -.06, g); pose(boite(.66, .9, .05, C, .01), 0, 1.28, -.3, g);
  const ta = pose(boite(.66, .05, .28, N, .012), 0, .9, .23, g); ta.rotation.x = .3; pose(boite(.66, .12, .03, '#ee7a94', .01), 0, .81, .32, g);
  const m = new THREE.MeshBasicMaterial({ map: imageArcade() }), e = groupe(0, 1.23, .085, null, g); e.rotation.x = -.235; pose(boite(.66, .5, .02, N, .008), 0, 0, -.015, e); pose(new THREE.Mesh(new THREE.PlaneGeometry(.54, .45), m), 0, 0, 0, e);
  const ens = toile(384, 128, (c) => { const d = c.createLinearGradient(0, 0, 384, 0); d.addColorStop(0, '#e2315f'); d.addColorStop(1, '#8a3fae'); c.fillStyle = d; c.fillRect(0, 0, 384, 128); motif(c, COEUR, 42, 38, 9, { '#': '#ffd166' }); motif(c, COEUR, 280, 38, 9, { '#': '#ffd166' }); c.fillStyle = '#fff6e6'; c.font = police(76); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1UP', 192, 70); }), me = new THREE.MeshBasicMaterial({ map: ens }); pose(new THREE.Mesh(new THREE.PlaneGeometry(.64, .2), me), 0, 1.63, .262, g); pose(boite(.66, .22, .3, N, .008), 0, 1.63, .105, g);
  for (const [x, c] of [[-.2, '#e2315f'], [.12, '#ffd166']]) { pose(cyl(.008, .008, .08, '#d9d5e6', 8), x, .965, .2, g); pose(boule(.026, c), x, 1.015, .2, g); }
  for (const [x, z, c] of [[-.08, .24, '#6fd6e0'], [-.03, .2, '#ee7a94'], [.22, .24, '#6fd6e0'], [.27, .2, '#ee7a94']]) { const b = pose(cyl(.019, .019, .02, c, 16), x, .93 - (z - .2) * .3, z, g); b.rotation.x = .3; }
  pose(boite(.2, .26, .02, '#1c5d64', .01), 0, .36, .255, g); for (const x of [-.045, .045]) pose(boite(.03, .05, .01, '#ffd166', .003), x, .42, .268, g); touche(g, .8, 1.8, .8, 0, .9, 0);
  return { eclairer(n, veille) { const v = (.82 + .28 * n) * (.6 + .4 * veille); m.color.setScalar(v); me.color.setScalar(v); } };
}

// ---------- le coin des soirées : tapis, table basse, deux poufs ----------
export function soiree(a) {
  const { pose, groupe, contact, touche } = a, X = 6.6, Z = 2.45;
  const motifTapis = toile(768, 768, (g) => { g.translate(384, 384); const rond = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }, fest = (r, n, t, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r, t, 0, 7); g.fill(); } };
    fest(352, 36, 30, '#ff9a5c'); rond(352, '#ff9a5c'); rond(320, '#fff0d8'); rond(296, '#ee7a94'); rond(258, '#fff0d8'); rond(238, '#4a9fa3'); rond(204, '#fff0d8'); rond(186, '#f2b632');
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); motif(g, COEUR, -17, -292, 5, { '#': '#fff0d8' }); g.restore(); } });
  const tp = new THREE.Mesh(new THREE.CircleGeometry(1.35, 64), new THREE.MeshStandardMaterial({ map: motifTapis, transparent: true, roughness: 1 })); tp.receiveShadow = true; tp.rotation.x = -Math.PI / 2; pose(tp, X, .012, Z); tp.renderOrder = 2;
  const t = groupe(X, 0, Z, 'soiree'); pose(cyl(.46, .44, .05, '#c98548', 44), 0, .34, 0, t); for (let i = 0; i < 3; i++) { const r = i * 2.094 + .5, p = pose(cyl(.026, .018, .33, '#8a5226', 12), Math.cos(r) * .3, .165, Math.sin(r) * .3, t); p.rotation.set(Math.sin(r) * .18, 0, -Math.cos(r) * .18); }
  // du pop-corn, et deux manettes
  const raye = toile(128, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e2315f' : '#fff8ec'; g.fillRect(i * 16, 0, 16, 64); } }); raye.wrapS = THREE.RepeatWrapping; raye.repeat.set(2, 1); pose(mail(new THREE.CylinderGeometry(.105, .075, .15, 28, 1, true), new THREE.MeshStandardMaterial({ map: raye, side: THREE.DoubleSide, roughness: .8 })), -.13, .44, -.12, t);
  const mais = []; for (let i = 0; i < 26; i++) { const r = i * 2.4, d = Math.sqrt(i / 26) * .088; mais.push({ x: -.13 + Math.cos(r) * d, y: .52 + (1 - d / .09) * .04, z: -.12 + Math.sin(r) * d, c: i % 3 ? '#fff3cf' : '#ffe09a' }); } pose(semis(new THREE.SphereGeometry(.024, 10, 8), mais), 0, 0, 0, t);
  const manette = (x, z, ry, c) => { const g = groupe(x, .378, z, null, t); g.rotation.y = ry; pose(boite(.15, .03, .075, c, .014), 0, 0, 0, g); for (const s of [-1, 1]) { const p = pose(boule(.032, c, 1, .75, 1.5), s * .062, -.002, .035, g); p.rotation.y = s * .35; pose(cyl(.011, .011, .02, '#2f2745', 12), s * .034, .022, .018, g); pose(cyl(.007, .007, .008, s < 0 ? '#ffd166' : '#6fd6e0', 10), s * .056, .017, -.012, g); } }; manette(.14, .2, .5, '#4a9fa3'); manette(.2, -.1, 1.3, '#ee7a94');
  touche(t, 1, .55, 1, 0, .3, 0);
  // poufs : une seule peau, sans couture
  const corps = oeuf(0, .19, -.02, .47, .2, .45), dos = oeuf(0, .44, .2, .27, .26, .16), f = (x, y, z) => Math.max(fondre(corps(x, y, z), dos(x, y, z), .26), .012 - y);
  const bord = y => { let z = .7; while (f(0, y, z) > 0) z -= .004; return z; }, zc = bord(.4), penche = Math.atan2(bord(.34) - bord(.46), .12);
  const pouf = (x, z, ry, c, c2, couture) => {
    const A = new THREE.Color(c), B = new THREE.Color(c2), S = new THREE.Color(couture), g = groupe(x, 0, z, 'pouf'); g.rotation.y = ry; contact(x, z, 1.25, 1.2);
    // six quartiers cousus ; les coutures se rejoignent en haut du dossier
    g.add(sculpter(f, [-.56, -.04, -.54], [.56, .78, .54], .036, (px, py, pz, k) => { const r = Math.atan2(px, pz - py * .28) / 1.0472, e = Math.abs(r - Math.round(r)) * Math.hypot(px, pz - py * .28); k.copy(A).lerp(B, Math.max(0, Math.min(1, py * 1.5 - .05))).lerp(S, Math.max(0, .75 - e * 26)); }));
    const an = mail(new THREE.TorusGeometry(.045, .012, 8, 20), c); pose(an, 0, .7, .2, g); const h = mail(new THREE.ShapeGeometry(formeCoeur()), '#fff0d8'); h.scale.setScalar(1.5); h.rotation.x = -penche; pose(h, 0, .4, zc + .006, g);
  };
  pouf(5.45, 2.95, -1.15, '#e0567a', '#f595ab', '#b93658'); pouf(7.7, 2.3, 1.71, '#24808a', '#4fb5bb', '#17606a');
}

// ---------- sous la fenêtre ronde : un coffre et ses coussins ----------
export function coffre({ pose, groupe, contact }) {
  const g = groupe(6.62, 0, .34, 'coffre'); contact(6.62, .4, 1.4, .8); pose(boite(1.16, .4, .5, '#4a9fa3', .025), 0, .22, 0, g); pose(boite(1.2, .05, .54, '#c98548', .015), 0, .44, 0, g); pose(boite(1.12, .08, .48, '#f7b1bf', .035), 0, .5, .005, g);
  for (const x of [-.29, .29]) pose(boite(.46, .27, .012, '#57adb0', .008), x, .22, .252, g); for (const [x, c, r] of [[-.34, '#f2b632', .2], [.3, '#fff0d8', -.25]]) { const q = pose(boite(.34, .34, .13, c, .06), x, .69, -.08, g); q.rotation.set(-.22, r, r * .4); }
}

// ---------- l'étagère en escalier, à gauche ----------
export function escalier(a) {
  const { pose, groupe, contact } = a, g = groupe(0, 0, 0, 'livres'), B = '#c98548', F = '#8a5226', D = .38, l = .56, livres = [], tons = ['#e2315f', '#f2b632', '#24808a', '#fff0d8', '#ee7a94', '#35a07a', '#ff8f3d', '#8a86da']; contact(1.45, .3, 2.7, .8);
  let k = 3; for (let i = 0; i < 4; i++) {
    const x0 = .3 + i * l, n = i + 2, h = .1 + n * .36, x = x0 + l / 2; if (h > sousPente(x0) - .1) continue;
    pose(boite(l - .02, h, .02, F, .005), x, h / 2, .06, g); for (const s of [x0, x0 + l]) pose(boite(.035, h, D, B, .008), s, h / 2, D / 2 + .05, g);
    for (let j = 0; j <= n; j++) { const y = .08 + j * .36; if (y < h) pose(boite(l, .035, D, B, .008), x, y, D / 2 + .05, g); }
    pose(boite(l + .05, .04, D + .04, B, .012), x, h, D / 2 + .05, g);
    for (let j = 0; j < n; j++) { const y = .1 + j * .36, q = (i * 3 + j * 2) % 4; if (q === 3) { pose(boite(.44, .22, .3, tons[(i + j) % 8], .02), x, y + .115, .26, g); pose(boite(.1, .03, .01, '#fff6e6', .004), x, y + .15, .413, g); continue; } const m = q === 1 ? 6 : 9; for (let b = 0; b < m; b++) { k = (k * 7 + 3) % 31; livres.push({ x: x0 + .055 + b * .052, y: y + .12, z: .25, s: .9 + (k % 5) * .04, c: tons[k % 8] }); } if (q === 1) pose(boule(.07, ['#ffd166', '#6fd6e0'][i % 2]), x0 + .46, y + .07, .3, g); }
  }
  pose(semis(pave(.044, .23, .27), livres), 0, 0, 0, g);
  // posés dessus : un globe, une plante, un petit robot
  const gl = groupe(1.7, 1.56, .24, null, g); pose(cyl(.06, .07, .02, F, 20), 0, .01, 0, gl); pose(cyl(.01, .01, .07, F, 8), 0, .05, 0, gl); const mer = toile(256, 128, (c) => { c.fillStyle = '#6fc4d6'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#7dbb62'; for (const [x, y, r] of [[40, 45, 20], [60, 62, 16], [66, 90, 13], [130, 40, 22], [142, 76, 17], [185, 42, 26], [210, 54, 16], [222, 92, 12]]) { c.beginPath(); c.ellipse(x, y, r * 1.2, r, x, 0, 7); c.fill(); } }); const te = pose(boule(.105, new THREE.MeshStandardMaterial({ map: mer, roughness: .7 })), 0, .18, 0, gl); te.rotation.z = .4;
  const pl = groupe(.58, .84, .24, null, g); pose(cyl(.075, .055, .11, '#ee7a94', 24), 0, .055, 0, pl); for (let i = 0; i < 9; i++) { const r = i * 2.4, f = pose(boule(.05, i % 2 ? '#5fae58' : '#83bd62', .5, 1.35, .3), Math.cos(r) * .05, .15 + (i % 3) * .02, Math.sin(r) * .06, pl); f.rotation.set(Math.sin(r) * .8, -r, -Math.cos(r) * .8); }
  const ro = groupe(1.12, 1.2, .24, null, g); pose(boite(.13, .12, .1, '#f2b632', .02), 0, .09, 0, ro); pose(boite(.11, .085, .09, '#ff8f3d', .02), 0, .2, 0, ro); for (const s of [-1, 1]) { pose(boule(.014, '#fff8ec'), s * .025, .21, .046, ro); pose(cyl(.014, .014, .1, '#a5642f', 10), s * .078, .09, 0, ro); pose(boite(.045, .03, .06, '#a5642f', .01), s * .035, .015, .01, ro); } pose(cyl(.004, .004, .05, '#a5642f', 6), 0, .265, 0, ro); pose(boule(.013, '#e2315f'), 0, .29, 0, ro);
}

// ---------- le petit circuit : la rouge contre la rose ----------
export function circuit({ pose, groupe, touche }, arrivee) {
  const X = 2.25, Z = 3.05, D = .62, R1 = .36, R2 = .5, g = groupe(X, 0, Z, 'circuit'); g.rotation.y = .1; g.scale.set(1.35, 1.35, 1.35); g.userData.fixe = true;
  const piste = toile(1024, 560, (c, w, h) => { const E = 400, x = w / 2, y = h / 2, ovale = (r, col, l, tirets = []) => { c.strokeStyle = col; c.lineWidth = l; c.setLineDash(tirets); c.beginPath(); c.moveTo(x - D * E, y - r * E); c.lineTo(x + D * E, y - r * E); c.arc(x + D * E, y, r * E, -Math.PI / 2, Math.PI / 2); c.lineTo(x - D * E, y + r * E); c.arc(x - D * E, y, r * E, Math.PI / 2, Math.PI * 1.5); c.stroke(); };
    c.fillStyle = '#8fcf74'; c.beginPath(); c.roundRect(x - D * E, y - .28 * E, D * 2 * E, .56 * E, 0); c.arc(x + D * E, y, .28 * E, 0, 7); c.arc(x - D * E, y, .28 * E, 0, 7); c.fill(); ovale(.43, '#fff6e6', 122); ovale(.43, '#e2315f', 122, [26, 26]); ovale(.43, '#4b4468', 104); ovale(.43, '#fff6e6', 4, [22, 18]);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { c.fillStyle = (i + j) % 2 ? '#fff6e6' : '#2f2745'; c.fillRect(x - 12 + i * 12, y + .43 * E - 52 + j * 13, 12, 13); } motif(c, COEUR, x - 45, y - 36, 13, { '#': '#ee7a94' }); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.4), new THREE.MeshStandardMaterial({ map: piste, transparent: true, roughness: .9 })); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; pose(p, 0, .01, 0, g); p.renderOrder = 2;
  const bolide = (c, c2) => { const v = groupe(0, 0, 0, null, g); v.userData.mobile = true; pose(boite(.2, .035, .085, c, .014), 0, .034, 0, v); pose(boite(.09, .035, .065, c2, .014), -.015, .063, 0, v); pose(boite(.02, .012, .1, c2, .004), -.092, .075, 0, v); for (const x of [-.06, .062]) for (const s of [-1, 1]) { const r = pose(cyl(.02, .02, .018, '#2b1f2e', 14), x, .021, s * .046, v); r.rotation.x = Math.PI / 2; } return v; };
  const autos = [{ v: bolide('#d8262f', '#fff6e6'), r: R2, d: 6.1 }, { v: bolide('#ee7a94', '#fff6e6'), r: R1, d: 5.7 }];
  // s : distance parcourue depuis la ligne ; le tour complet revient à zéro
  const placer = ({ v, r }, s) => { const arc = Math.PI * r, tour = 4 * D + 2 * arc; s = ((s % tour) + tour) % tour; let x, z, cap; if (s < D) { x = s; z = r; cap = 0; } else if (s < D + arc) { const t = (s - D) / r; x = D + Math.sin(t) * r; z = Math.cos(t) * r; cap = t; } else if (s < 3 * D + arc) { x = D - (s - D - arc); z = -r; cap = Math.PI; } else if (s < 3 * D + 2 * arc) { const t = (s - 3 * D - arc) / r; x = -D - Math.sin(t) * r; z = -Math.cos(t) * r; cap = Math.PI + t; } else { x = s - 4 * D - 2 * arc; z = r; cap = 0; } v.position.set(x, .012, z); v.rotation.y = cap; };
  autos.forEach(o => placer(o, -.16)); touche(g, 2.4, .2, 1.3, 0, .06, 0);
  let t = -1;
  return {
    depart() { if (t >= 0) return false; if (doux) { arrivee(); return true; } t = 0; return true; },
    animer(dt) { if (t < 0) return; t += dt; for (const o of autos) { const u = Math.min(1, t / o.d), tour = 4 * D + 2 * Math.PI * o.r; placer(o, -.16 + 3 * tour * (u < .12 ? u * u * 4.817 : u < .85 ? .06936 + (u - .12) * 1.15607 : 1 - (1 - u) ** 2 * 3.8536)); } if (t > 6.1) { t = -1; autos.forEach(o => placer(o, -.16)); arrivee(); } }
  };
}

// ---------- à droite de la cheminée : les valises, les cartons, la banquette ----------
export function grenier({ pose, groupe, contact }) {
  const v = groupe(11.35, 0, .42, 'valises'); contact(11.35, .5, 1.5, .9);
  const valise = (x, z, w, h, d, c, c2, ry) => { const g = groupe(x, 0, z, null, v); g.rotation.y = ry; pose(boite(w, h, d, c, .05), 0, h / 2 + .045, 0, g); for (const s of [-.3, 0, .3]) pose(boite(.03, h - .06, d + .012, c2, .008), s * w, h / 2 + .045, 0, g); for (const s of [-1, 1]) { pose(cyl(.028, .028, .03, '#2f2745', 14), s * w * .36, .028, 0, g).rotation.z = Math.PI / 2; pose(boite(.014, .22, .014, '#b9b3cc', .004), s * .08, h + .14, 0, g); } pose(boite(.19, .024, .03, '#2f2745', .01), 0, h + .25, 0, g);
    const et = mail(new THREE.ShapeGeometry(formeCoeur()), '#fff0d8'); et.scale.setScalar(1.5); pose(et, .02, h * .72, d / 2 + .009, g); };
  valise(-.3, .02, .48, .7, .28, '#24808a', '#2f929b', .12); valise(.28, .1, .4, .54, .24, '#ee7a94', '#f7b1bf', -.16);
  const carton = (x, y, z, w, h, d, ry) => { const g = groupe(x, y, z, null); g.rotation.y = ry; pose(boite(w, h, d, '#d9a566', .012), 0, h / 2, 0, g); pose(boite(.07, h + .004, d + .006, '#f3dcb4', .004), 0, h / 2, 0, g); }; carton(12.55, 0, .42, .62, .42, .5, .06); carton(12.52, .42, .4, .44, .3, .38, -.14);
  const b = groupe(12.58, 0, 2.7, 'banquette'); contact(12.5, 2.7, 1.3, 2.4); pose(boite(.9, .24, 2.1, '#c98548', .03), 0, .16, 0, b); pose(boite(.86, .18, 2.04, '#fff0d8', .07), 0, .35, 0, b); pose(boite(.89, .06, 1.2, '#ff9a5c', .028), -.005, .43, .42, b); for (let i = 0; i < 4; i++) pose(boite(.895, .062, .07, '#fff0d8', .02), -.005, .431, .02 + i * .27, b);
  for (const [z, c, r] of [[-.72, '#8a86da', .2], [-.42, '#f2b632', -.18]]) { const q = pose(boite(.15, .4, .42, c, .065), .28, .6, z, b); q.rotation.set(0, r, .25); }
}

// ---------- la guirlande, le long de la charpente ----------
export function guirlande({ pose, racine }) {
  const fil = [], amp = [], tons = ['#ffd166', '#ff8fa3', '#8fe0d0', '#ffb870'], bord = x => sousPente(x) - .34, n = 5;
  const creux = (x0, x1) => { for (let i = 0; i < 9; i++) { const u = i / 9, x = x0 + (x1 - x0) * u, y = bord(x0) + (bord(x1) - bord(x0)) * u - Math.sin(u * Math.PI) * .2; fil.push(new THREE.Vector3(x, y, .27)); if (i % 2 === 0) amp.push({ x, y: y - .045, z: .27, c: tons[amp.length % 4] }); } };
  for (let i = 0; i < n; i++) creux(.35 + (CX - .35) * i / n, .35 + (CX - .35) * (i + 1) / n); for (let i = 0; i < n; i++) { const d = LARGEUR - .5 - CX; creux(CX + d * i / n, CX + d * (i + 1) / n); }
  const t = mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 240, .008, 5), '#4a3466'); t.castShadow = false; racine.add(t);
  const m = new THREE.MeshBasicMaterial(), s = pose(semis(new THREE.SphereGeometry(.036, 14, 10), amp, m)); s.castShadow = s.receiveShadow = false;
  return { eclairer(n, fete, temps) { m.color.setScalar(.8 + .25 * n + fete * .2 * Math.sin(temps * 3)); } };
}
