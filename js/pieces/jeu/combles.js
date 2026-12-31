// Salle de jeu : la pièce elle-même. Plancher et trappe, pignon indigo, charpente, œil-de-bœuf, conduit de cheminée.
import { THREE, toile, boite, cyl, boule, mail, semis } from '../../outils.js';
import { P, E, LARGEUR, PENTE, MURET, CX, FAITE, SOL_TOIT, CHEMINEE, TUILES, sousPente } from '../../plan.js';

const HAUT = FAITE - SOL_TOIT, POUTRE = '#b87238', POUTRE2 = '#a5642f';
const TRAPPE = { x0: 8, x1: 9.05, z0: 3.3, z1: 4.2 };   // l'escalier qui vient du palier

export function combles(a, L) {
  const { pose, groupe, alea } = a;
  const V = (x, y) => new THREE.Vector2(x, y), repeter = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
  const troue = (s, m = 0) => { s.holes.push(new THREE.Path([V(TRAPPE.x0 - m, -TRAPPE.z0 + m), V(TRAPPE.x1 + m, -TRAPPE.z0 + m), V(TRAPPE.x1 + m, -TRAPPE.z1 - m), V(TRAPPE.x0 - m, -TRAPPE.z1 - m)])); return s; };

  // ---------- plancher ----------
  const lattes = toile(1024, 1024, (g, w, h) => {
    const tons = ['#e6b277', '#dda669', '#ecbd86', '#d9a062', '#e3ad70'];
    for (let i = 0; i < 14; i++) { let x = -alea() * 260; while (x < w) { const l = 200 + alea() * 240; g.fillStyle = tons[alea() * 5 | 0]; g.fillRect(x, i * h / 14, l, h / 14);
      g.strokeStyle = '#b3743c3a'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const y = (i + .15 + alea() * .7) * h / 14; g.beginPath(); g.moveTo(x + 8, y); g.bezierCurveTo(x + l / 3, y + 4, x + l / 2, y - 4, x + l - 8, y); g.stroke(); }
      g.strokeStyle = '#a4642f'; g.lineWidth = 2; g.strokeRect(x, i * h / 14, l, h / 14); x += l; } }
  });
  const sol = mail(new THREE.ShapeGeometry(troue(new THREE.Shape([V(0, 0), V(L, 0), V(L, -P), V(0, -P)]))), new THREE.MeshStandardMaterial({ map: repeter(lattes, 1 / 6.55, 1 / P), roughness: .6 }));
  sol.rotation.x = -Math.PI / 2; pose(sol, 0, 0, 0);
  const dalle = mail(new THREE.ExtrudeGeometry(troue(new THREE.Shape([V(-.12, .12), V(L + .12, .12), V(L + .12, -P - .12), V(-.12, -P - .12)]), .03), { depth: .24, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }), '#fff1dc');
  dalle.rotation.x = -Math.PI / 2; pose(dalle, 0, -.275, 0);

  // ce qu'on ne voit que de près : une corniche sous le plancher et le bas de la trappe
  const socle = groupe(0, 0, 0); socle.userData.mobile = true;
  pose(boite(L + .7, .16, P + .7, '#ee7a94', .06), L / 2, -.38, P / 2, socle);
  const feston = new THREE.CylinderGeometry(.13, .13, .05, 20); feston.rotateX(Math.PI / 2);
  pose(semis(feston, [...Array.from({ length: 53 }, (_, i) => ({ x: -.27 + i * .2625, y: 0, z: 0, c: '#fff6e6' }))]), 0, -.46, P + .33, socle);

  // ---------- trappe et garde-corps ----------
  const { x0, x1, z0, z1 } = TRAPPE, lx = x1 - x0, lz = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const trappe = groupe(mx, 0, mz, 'trappe'); trappe.userData.fixe = true;
  const bas = groupe(mx, 0, mz, null, socle), puits = (w, x, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, .66), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.rotation.y = ry; m.receiveShadow = true; pose(m, x, -.33, z, bas); };
  puits(lx, 0, -lz / 2, 0, '#8f6a9e'); puits(lz, lx / 2, 0, -Math.PI / 2, '#7d5a8c'); puits(lz, -lx / 2, 0, Math.PI / 2, '#6b4d85'); puits(lx, 0, lz / 2, Math.PI, '#6b4d85');
  const fond = new THREE.Mesh(new THREE.PlaneGeometry(lx, lz), new THREE.MeshBasicMaterial({ color: '#2e2148' })); fond.rotation.x = -Math.PI / 2; pose(fond, 0, -.66, 0, bas);
  for (let i = 0; i < 3; i++) { pose(boite(.27, .045, lz - .06, '#c57d40', .012), lx / 2 - .15 - i * .25, -.14 - i * .19, 0, bas); pose(boite(.12, .012, lz - .3, '#ee7a94', .004), lx / 2 - .15 - i * .25, -.112 - i * .19, 0, bas); }
  for (const [w, d, x, z] of [[lx + .16, .08, 0, -lz / 2 - .04], [lx + .16, .08, 0, lz / 2 + .04], [.08, lz, -lx / 2 - .04, 0], [.08, lz, lx / 2 + .04, 0]]) pose(boite(w, .05, d, POUTRE2, .015), x, .015, z, trappe);
  const barreaux = []; for (let i = 1; i < 7; i++) for (const z of [-lz / 2 - .04, lz / 2 + .04]) barreaux.push({ x: -lx / 2 + i * lx / 7, y: .4, z, c: '#fff6e6' }); for (let i = 1; i < 6; i++) barreaux.push({ x: -lx / 2 - .04, y: .4, z: -lz / 2 + i * lz / 6, c: '#fff6e6' });
  pose(semis(new THREE.CylinderGeometry(.014, .014, .74, 8), barreaux), 0, 0, 0, trappe);
  for (const x of [-lx / 2 - .04, lx / 2 + .04]) for (const z of [-lz / 2 - .04, lz / 2 + .04]) { pose(boite(.075, .86, .075, '#fff6e6', .015), x, .43, z, trappe); pose(boule(.05, '#d9a441'), x, .9, z, trappe); }
  for (const z of [-lz / 2 - .04, lz / 2 + .04]) pose(boite(lx + .06, .05, .07, POUTRE, .02), 0, .79, z, trappe); pose(boite(.07, .05, lz + .06, POUTRE, .02), -lx / 2 - .04, .79, 0, trappe);

  // ---------- pignon ----------
  const pignon = () => new THREE.Shape([V(0, 0), V(LARGEUR, 0), V(LARGEUR, MURET), V(CX, HAUT), V(0, MURET)]);
  pose(mail(new THREE.ExtrudeGeometry(pignon(), { depth: E, bevelEnabled: false }), '#fff1dc'), 0, 0, -E);
  // papier peint indigo, semé d'étoiles et de petits cœurs en pixels
  const papier = toile(512, 512, (g) => {
    g.fillStyle = '#7a77d4'; g.fillRect(0, 0, 512, 512);
    const etoile = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, k = i % 2 ? r * .38 : r; g.lineTo(x + Math.sin(t) * k, y - Math.cos(t) * k); } g.fill(); };
    const coeur = (x, y, p, c) => { g.fillStyle = c; ['01010', '11111', '11111', '01110', '00100'].forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') g.fillRect(x + (i - 2.5) * p, y + (j - 2.5) * p, p + .5, p + .5); })); };
    for (const [x, y] of [[96, 96], [352, 352]]) etoile(x, y, 34, '#a6a3ee'); for (const [x, y] of [[352, 96], [96, 352]]) coeur(x, y, 11, '#9592e6');
    for (const [x, y] of [[224, 224], [480, 224], [224, 480], [480, 480]]) { g.fillStyle = '#f6c96b'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  });
  const mur = new THREE.Mesh(new THREE.ShapeGeometry(pignon()), new THREE.MeshStandardMaterial({ map: repeter(papier, 1 / 1.05, 1 / 1.05), roughness: .95 })); mur.receiveShadow = true; pose(mur, 0, 0, .002);

  // lambris crème, comme au salon
  const LH = .8; pose(boite(L, LH, .04, '#fbe6cb', .01), L / 2, LH / 2, .02); pose(boite(L, .06, .09, '#fff3e0', .02), L / 2, LH, .04); pose(boite(L, .13, .07, '#fff3e0', .02), L / 2, .065, .04);
  pose(semis(new THREE.BoxGeometry(.012, LH - .2, .01), Array.from({ length: 64 }, (_, i) => ({ x: .2 + i * .2, y: LH / 2 + .03, z: .042, c: '#e5c39d' }))));

  // petit mur de droite : son dessus suit le toit
  const petit = new THREE.BoxGeometry(E, MURET, P), pp = petit.attributes.position; for (let i = 0; i < pp.count; i++) if (pp.getY(i) > 0 && pp.getX(i) < 0) pp.setY(i, MURET / 2 + E * Math.tan(PENTE));
  const cote = pose(mail(petit, '#fff1dc'), LARGEUR - E / 2, MURET / 2, P / 2); cote.userData.mobile = true;
  pose(boite(.04, LH, P, '#fbe6cb', .01), L - .02, LH / 2, P / 2); pose(boite(.09, .06, P, '#fff3e0', .02), L - .04, LH, P / 2); pose(boite(.07, .13, P, '#fff3e0', .02), L - .04, .065, P / 2);
  pose(semis(new THREE.BoxGeometry(.01, LH - .2, .012), Array.from({ length: 22 }, (_, i) => ({ x: L - .042, y: LH / 2 + .03, z: .2 + i * .2, c: '#e5c39d' }))));

  // ---------- charpente contre le pignon ----------
  const LT = CX / Math.cos(PENTE);
  for (const s of [-1, 1]) {
    const g = groupe(CX, HAUT, .11); g.rotation.z = -s * PENTE; pose(boite(LT - .12, .2, .19, POUTRE, .03), s * (LT / 2 - .02), -.12, 0, g);
    const x = CX + s * 3.2, pan = pose(boite(.17, .19, .52, POUTRE2, .03), x, sousPente(x) - .3, .28); pan.rotation.z = -s * PENTE;
  }
  const yE = 3.62, le = 2 * (CX - (yE - MURET) / Math.tan(PENTE)); pose(boite(le - .1, .18, .17, POUTRE, .03), CX, yE, .11);
  pose(boite(.18, HAUT - yE - .2, .16, POUTRE, .03), CX, (HAUT + yE) / 2 - .06, .11); pose(boite(.19, .2, .56, POUTRE2, .03), CX, HAUT - .24, .28);

  // un morceau de toit, coupé net : de loin il est caché dans le vrai
  const LS = LT + .74, n = 14, pas = LS / n, tuiles = [];
  for (const s of [-1, 1]) {
    const g = groupe(CX, HAUT, .08); g.rotation.z = -s * PENTE; pose(boite(LS, .12, .6, '#fff1dc', .03), s * LS / 2, .07, 0, g);
    const t = []; for (let i = 0; i < n; i++) t.push({ x: s * (i + .5) * pas, y: .175, z: 0, rz: s * .075, c: TUILES[(i * 2 + (s > 0 ? 1 : 0)) % 3] }); tuiles.push(t); pose(semis(boite(pas + .08, .085, .62, '#fff', .04).geometry, t), 0, 0, 0, g);
  }
  const fa = cyl(.15, .15, .66, '#b93658', 24); fa.rotation.x = Math.PI / 2; pose(fa, CX, HAUT + .2, .08);

  // ---------- conduit de cheminée ----------
  const briques = repeter(toile(256, 256, (g) => { g.fillStyle = '#f3d3b4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = -1; j < 4; j++) { g.fillStyle = ['#d9795a', '#cf6b4c', '#e08a68', '#d5704c'][(i * 3 + j * 2 + 8) % 4]; g.beginPath(); g.roundRect(j * 85.33 + (i % 2) * 42.67 + 4, i * 32 + 4, 77, 24, 5); g.fill(); } }), 1, 3.4);
  const { x: cx, z: cz, l: cl, p: cp } = CHEMINEE, hc = sousPente(cx), fut = new THREE.BoxGeometry(cl, hc, cp), fp = fut.attributes.position; for (let i = 0; i < fp.count; i++) if (fp.getY(i) > 0) fp.setY(i, hc / 2 - fp.getX(i) * Math.tan(PENTE));
  const conduit = groupe(cx, 0, cz, 'cheminee'); conduit.userData.fixe = true; pose(mail(fut, new THREE.MeshStandardMaterial({ map: briques, roughness: .9 })), 0, hc / 2, 0, conduit); pose(boite(cl + .1, .14, cp + .1, '#fff1dc', .03), 0, .07, 0, conduit);

  // ---------- œil-de-bœuf ----------
  const fen = groupe(CX, 2.65, 0, 'fenetre'), R = .62;
  const vue = (nuit) => toile(320, 320, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); if (nuit) { d.addColorStop(0, '#171142'); d.addColorStop(1, '#5a3f8f'); } else { d.addColorStop(0, '#7cc9ea'); d.addColorStop(1, '#ffe9c4'); } g.fillStyle = d; g.fillRect(0, 0, w, h);
    if (nuit) { g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.globalAlpha = .4 + alea() * .6; g.fillRect(alea() * w, alea() * 230, 2.5, 2.5); } g.globalAlpha = 1; g.fillStyle = '#fff4c9'; g.beginPath(); g.arc(215, 105, 34, 0, 7); g.fill(); g.fillStyle = '#241a55'; g.beginPath(); g.arc(201, 96, 29, 0, 7); g.fill(); }
    else { g.fillStyle = '#ffffffd8'; for (const [x, y, r] of [[70, 110, 22], [98, 100, 30], [130, 112, 20], [215, 170, 18], [238, 162, 24], [262, 172, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#43536b'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y] of [[190, 90], [215, 76]]) { g.beginPath(); g.moveTo(x - 9, y - 5); g.quadraticCurveTo(x - 3, y - 7, x, y); g.quadraticCurveTo(x + 3, y - 7, x + 9, y - 5); g.stroke(); } }
    g.fillStyle = nuit ? '#382a6b' : '#7fb0a8'; g.beginPath(); g.moveTo(0, 280); g.lineTo(80, 226); g.lineTo(140, 262); g.lineTo(220, 214); g.lineTo(320, 272); g.lineTo(320, 320); g.lineTo(0, 320); g.fill();
  });
  const vues = [vue(false), vue(true)], vitre = pose(new THREE.Mesh(new THREE.CircleGeometry(R, 56), new THREE.MeshBasicMaterial({ map: vues[0] })), 0, 0, .012, fen);
  pose(mail(new THREE.TorusGeometry(R + .02, .075, 14, 56), '#fff6e6'), 0, 0, .03, fen); pose(boite(R * 2, .05, .05, '#fff6e6', .012), 0, 0, .035, fen); pose(boite(.05, R * 2, .05, '#fff6e6', .012), 0, 0, .035, fen);

  return { socle, cote, eclairer(m) { vitre.material.map = vues[m > .5 ? 1 : 0]; } };
}
