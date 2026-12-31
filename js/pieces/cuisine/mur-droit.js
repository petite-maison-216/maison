// Cuisine, mur de droite : l'affiche de tacos, l'ardoise des restos, le buffet, les tabliers et les gamelles.
import { THREE, toileEcrite, boite, cyl, boule, mail, semis } from '../../outils.js';
import { decouper } from './meubles.js';

const BOIS = '#c98548', FONCE = '#a5642f', LAITON = '#d9a441';
// un tableau accroché au mur de droite : on le dessine de face, puis on le tourne
const auMur = ({ groupe }, L, y, z, action) => { const g = groupe(L - .03, y, z, action); g.rotation.y = -Math.PI / 2; return g; };

export function affiche(a, L) {
  const { pose } = a, w = .76, h = 1, g = auMur(a, L, 1.98, 1.4, 'affiche');
  const t = toileEcrite(456, 600, (c) => {
    c.fillStyle = '#f7b733'; c.fillRect(0, 0, 456, 600); c.fillStyle = '#fbcb5c'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(228, 330); c.arc(228, 330, 480, i * .5236, i * .5236 + .2618); c.fill(); }
    c.textAlign = 'center'; c.fillStyle = '#c23f3a'; c.font = '600 118px Fredoka, sans-serif'; c.fillText('TACOS', 228, 128);
    c.save(); c.translate(228, 356); c.rotate(-.07);
    // garniture, qui dépasse derrière la galette
    const bosses = (n, r, k, couleur, d) => { c.fillStyle = couleur; for (let i = 0; i < n; i++) { const u = Math.PI + (i + .5) / n * Math.PI; c.beginPath(); c.arc(Math.cos(u) * r, Math.sin(u) * r * .93 + d, k, 0, 7); c.fill(); } };
    bosses(11, 158, 27, '#5fae58', 44); bosses(10, 150, 21, '#83cc62', 44); bosses(7, 146, 19, '#e2453c', 46); bosses(8, 138, 18, '#fff0c0', 48); bosses(9, 134, 20, '#8a4a28', 52);
    c.fillStyle = '#f2c063'; c.beginPath(); c.arc(0, 62, 158, Math.PI, 0); c.quadraticCurveTo(150, 92, 112, 94); c.lineTo(-112, 94); c.quadraticCurveTo(-150, 92, -158, 62); c.fill(); c.fillStyle = '#e0a344'; for (const [x, y, r] of [[-96, 20, 9], [-60, -44, 7], [18, -62, 8], [84, -20, 9], [112, 44, 7], [-118, 60, 6], [52, 70, 7], [-34, 74, 6]]) { c.beginPath(); c.ellipse(x, y, r * 1.3, r, .4, 0, 7); c.fill(); }
    // il est content
    c.fillStyle = '#43202a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 38, 12, 9, 12, 0, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 38 + 3, 8, 3.6, 0, 7); c.fill(); } c.strokeStyle = '#43202a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 24, 18, .25, Math.PI - .25); c.stroke(); c.fillStyle = '#ee7a9499'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 66, 34, 13, 8, 0, 0, 7); c.fill(); } c.restore();
    c.fillStyle = '#c23f3a'; c.font = '600 50px Caveat, cursive'; c.fillText('avec supplément sauce', 228, 544);
  });
  pose(boite(w + .09, h + .09, .045, '#c23f3a', .012), 0, 0, 0, g); pose(mail(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .85 })), 0, 0, .025, g);
}

// L'ardoise montre la vraie liste, celle qu'on remplit à deux.
export function ardoise(a, L) {
  const { pose } = a, w = .94, h = 1.02, g = auMur(a, L, 1.97, 2.62, 'ardoise'); let liste = [];
  const t = toileEcrite(552, 600, (c) => {
    c.fillStyle = '#2f4a44'; c.fillRect(0, 0, 552, 600); c.fillStyle = '#ffffff0c'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(60 + i * 57, 90 + (i * 173) % 440, 90, 26, -.4, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.fillStyle = '#fff6e6'; c.font = '600 70px Caveat, cursive'; c.fillText('Nos restos', 276, 84); c.strokeStyle = '#f7b1bf'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, 106); c.quadraticCurveTo(276, 120, 402, 102); c.stroke();
    c.textAlign = 'left'; const l = liste.length ? liste : [{ texte: 'à remplir à deux…' }];
    l.slice(0, 6).forEach((r, i) => {
      const y = 176 + i * 72; c.strokeStyle = '#fff6e6'; c.lineWidth = 4; if (liste.length) c.strokeRect(44, y - 30, 30, 30); c.fillStyle = r.fait ? '#fff6e6a0' : '#fff6e6'; c.font = '600 50px Caveat, cursive'; let s = decouper(c, r.texte, 400); s = s.length > 1 ? s[0] + '…' : s[0]; c.fillText(s, 94, y);
      if (r.fait) { c.strokeStyle = '#f2b632'; c.lineWidth = 7; c.beginPath(); c.moveTo(48, y - 16); c.lineTo(58, y - 5); c.lineTo(80, y - 38); c.stroke(); }
    });
    // un petit couvert, en bas à droite
    c.strokeStyle = '#8fd8bf'; c.lineWidth = 4; c.beginPath(); c.arc(478, 536, 30, 0, 7); c.stroke(); c.beginPath(); c.arc(478, 536, 19, 0, 7); c.stroke(); c.beginPath(); for (const d of [-7, 0, 7]) { c.moveTo(426 + d, 500); c.lineTo(426 + d, 520); } c.moveTo(419, 520); c.lineTo(433, 520); c.moveTo(426, 520); c.lineTo(426, 572); c.moveTo(526, 572); c.lineTo(526, 500); c.stroke();
  });
  pose(boite(w + .1, h + .1, .05, BOIS, .015), 0, 0, 0, g); pose(mail(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })), 0, 0, .027, g); pose(boite(w * .6, .025, .07, FONCE, .008), 0, -h / 2 - .02, .05, g); for (const [x, c] of [[-.12, '#fffaf0'], [.02, '#f7b1bf'], [.14, '#f7cf4a']]) { const k = pose(cyl(.009, .009, .08, c, 10), x, -h / 2 + .002, .055, g); k.rotation.z = Math.PI / 2; }
  return { montrer(l) { liste = l; t.refaire(); } };
}

export function buffet({ pose, groupe, contact }, L) {
  const J = '#f3c14f', J2 = '#e8b03a', g = groupe(L - .26, 0, 2.05, 'buffet'), D = .44, W = 1.76, HB = .84; g.userData.fixe = true; contact(L - .3, 2.05, .9, 2.1);
  pose(boite(D, .68, W, J, .02), 0, .46, 0, g); pose(boite(D + .05, .045, W + .06, BOIS, .015), -.01, HB - .022, 0, g); for (const z of [-.78, .78]) for (const x of [-.16, .16]) pose(cyl(.028, .02, .13, FONCE, 12), x, .065, z, g);
  for (let i = 0; i < 4; i++) { const z = -.645 + i * .43; pose(boite(.025, .15, .4, J2, .01), -.225, .7, z, g); pose(boite(.025, .42, .4, J2, .01), -.225, .385, z, g); pose(boite(.01, .31, .28, J, .005), -.24, .385, z, g); pose(boule(.017, LAITON), -.25, .7, z, g); pose(boule(.017, LAITON), -.25, .5, z + (i % 2 ? -.15 : .15), g); }
  // le bocal à cookies de secours
  { const b = groupe(-.02, HB, -.52, null, g), l = []; for (let i = 0; i < 13; i++) l.push({ x: Math.cos(i * 2.4) * .045, y: .03 + i * .0165, z: Math.sin(i * 2.4) * .045, rx: .35 * Math.sin(i * 3), rz: .35 * Math.cos(i * 5), c: ['#d1914b', '#c98540', '#d99c58'][i % 3] }); pose(semis(new THREE.CylinderGeometry(.06, .06, .02, 18), l), 0, 0, 0, b); const p = []; l.forEach((e, i) => { for (let k = 0; k < 3; k++) p.push({ x: e.x + Math.cos(k * 2.1 + i) * .054, y: e.y + .004, z: e.z + Math.sin(k * 2.1 + i) * .054, c: '#43200f' }); }); pose(semis(new THREE.SphereGeometry(.011, 8, 6), p), 0, 0, 0, b);
    const v = pose(new THREE.Mesh(new THREE.CylinderGeometry(.125, .125, .27, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#dff3f5', transparent: true, opacity: .32, roughness: .08, side: THREE.DoubleSide })), 0, .135, 0, b); v.renderOrder = 3; pose(cyl(.13, .13, .035, '#e2315f', 32), 0, .285, 0, b); pose(boule(.028, '#e2315f'), 0, .32, 0, b); pose(cyl(.125, .125, .01, '#dff3f5', 32), 0, .005, 0, b); }
  // la coupe de fruits
  { const b = groupe(-.02, HB, .08, null, g); pose(cyl(.2, .09, .1, '#24808a', 36), 0, .055, 0, b); pose(cyl(.185, .185, .004, '#1b626a', 36), 0, .1, 0, b); for (const [x, z, y, c, s] of [[-.07, -.05, .13, '#f7cf4a', 1.25], [.08, -.04, .13, '#ff9b3d', 1], [0, .085, .13, '#f7cf4a', 1.25], [.01, 0, .19, '#e2453c', 1], [-.09, .06, .14, '#ff9b3d', 1]]) { const f = pose(boule(.062, c, s, 1, 1), x, y, z, b); f.rotation.y = x * 14; } pose(cyl(.004, .004, .04, '#6b4632', 6), .01, .255, 0, b); }
  // un petit poste de radio
  { const b = groupe(-.02, HB, .58, null, g); b.rotation.y = -Math.PI / 2; pose(boite(.32, .2, .13, '#ee7a94', .035), 0, .105, 0, b); for (let i = 0; i < 5; i++) pose(boite(.12, .01, .008, '#fff0d8', .003), -.07, .06 + i * .022, .066, b); const d = pose(cyl(.045, .045, .012, '#fff6e6', 28), .08, .115, .066, b); d.rotation.x = Math.PI / 2; const k = pose(cyl(.014, .014, .02, LAITON, 14), .08, .115, .074, b); k.rotation.x = Math.PI / 2; const an = pose(cyl(.004, .004, .26, '#c9ccd2', 8), .12, .31, -.03, b); an.rotation.z = -.45; }
}

export function tabliers(a, L) {
  const { pose, groupe } = a, g = auMur(a, L, 1.62, 3.78, 'tabliers'); g.userData.fixe = true;
  pose(boite(.92, .1, .035, FONCE, .012), 0, .42, 0, g);
  const s = new THREE.Shape(); s.moveTo(-.09, 0); s.lineTo(.09, 0); s.quadraticCurveTo(.1, -.16, .2, -.22); s.lineTo(.215, -.68); s.quadraticCurveTo(0, -.72, -.215, -.68); s.lineTo(-.2, -.22); s.quadraticCurveTo(-.1, -.16, -.09, 0);
  const ge = new THREE.ExtrudeGeometry(s, { depth: .02, bevelThickness: .012, bevelSize: .01, bevelSegments: 3, curveSegments: 10 });
  for (const [x, c, d, k] of [[-.23, '#e4825a', '#fff0d8', 1.04], [.23, '#7a6fd0', '#f7cf4a', .94]]) {
    const t = groupe(x, .3, .03, null, g); t.scale.setScalar(k); pose(mail(ge, c), 0, 0, 0, t); pose(boite(.24, .15, .014, d, .008), 0, -.42, .036, t); const l = mail(new THREE.TorusGeometry(.078, .008, 6, 22, Math.PI), c); pose(l, 0, .005, .01, t); const p = pose(cyl(.011, .011, .08, LAITON, 10), 0, .1, .02, t); p.rotation.x = Math.PI / 2; pose(boule(.02, LAITON), 0, .1, .06, t);
    for (const z of [-1, 1]) { const b = pose(boite(.016, .3, .008, c, .003), z * .212, -.36, -.004, t); b.rotation.z = z * .1; }
  }
}

export function gamelles({ pose, groupe, contact }, L) {
  const g = groupe(L - .44, 0, 3.86, 'gamelles'); contact(L - .44, 3.86, .6, .95, .007, .4); pose(boite(.4, .014, .74, '#f7b1bf', .006), 0, .01, 0, g);
  for (const [z, c, d] of [[-.18, '#24808a', '#9b5a34'], [.18, '#f2b632', '#a8dcea']]) { pose(cyl(.115, .145, .075, c, 32), 0, .055, z, g); pose(cyl(.1, .1, .006, d, 28), 0, .09, z, g); }
  const l = []; for (let i = 0; i < 22; i++) { const r = Math.sqrt(i / 22) * .085; l.push({ x: Math.cos(i * 2.4) * r, y: .098 + (i % 3) * .004, z: -.18 + Math.sin(i * 2.4) * r, c: i % 2 ? '#a5643a' : '#8a4a28' }); } l.push({ x: -.17, y: .024, z: -.03, c: '#a5643a' }, { x: -.14, y: .024, z: .02, c: '#8a4a28' }); pose(semis(new THREE.SphereGeometry(.013, 8, 6), l), 0, 0, 0, g);
}
