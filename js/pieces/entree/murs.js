// Entrée : carreaux de ciment, papier peint jaune miel, marche et paillasson, porte de la cuisine.
import { THREE, toile, boite, cyl, boule, mail } from '../../outils.js';
import { coquille, lambrisFond, porte } from '../commun.js';
import { P } from '../../plan.js';

const DEVANT = 1.25;   // ce qui dépasse devant la maison : la marche et la boîte aux lettres

export function murs(a, L) {
  const { pose, groupe, alea } = a;
  const carreaux = toile(256, 256, (g) => {
    g.fillStyle = '#fff3dc'; g.fillRect(0, 0, 256, 256);
    const rond = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { rond(x, y, 92, '#4a9fa3'); rond(x, y, 70, '#fff3dc'); rond(x, y, 50, '#e4825a'); rond(x, y, 24, '#fff3dc'); }
    g.save(); g.translate(128, 128); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#24808a' : '#f2b632'; g.beginPath(); g.ellipse(0, -36, 13, 30, 0, 0, 7); g.fill(); } g.restore(); rond(128, 128, 13, '#e4825a');
    g.strokeStyle = '#d8bf9a'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
  });
  carreaux.wrapS = carreaux.wrapT = THREE.RepeatWrapping; carreaux.repeat.set(L / .57, P / .57);
  const papier = (n) => { const t = toile(256, 256, (g) => {
    g.fillStyle = '#f0b545'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4c05a'; g.fillRect(0, 0, 64, 256); g.fillRect(128, 0, 64, 256);
    for (const [x, y] of [[32, 64], [160, 192]]) { g.fillStyle = '#fbdc9a'; for (let i = 0; i < 5; i++) { const r = i * 1.2566; g.beginPath(); g.arc(x + Math.sin(r) * 12, y - Math.cos(r) * 12, 8.5, 0, 7); g.fill(); } g.fillStyle = '#e4825a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, 3.2); return t; };

  const c = coquille(a, L, { sol: new THREE.MeshStandardMaterial({ map: carreaux, roughness: .55 }), papier, devant: DEVANT });
  lambrisFond(a, 0, 2.5);
  porte(a, L, 3.87, 'cuisine');

  // devant la maison : la marche, le paillasson, deux pots
  pose(boite(1.7, .15, .42, '#f3d9b8', .03), 1.7, -.225, P + .36);
  const pail = groupe(1.7, .012, 4.18, 'paillasson');
  pose(boite(1, .024, .52, '#b9793f', .01), 0, 0, 0, pail);
  const dessus = toile(256, 128, (g) => { g.fillStyle = '#cf9352'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#b9793f55'; for (let i = 0; i < 500; i++) { const x = alea() * 256, y = alea() * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 5); g.stroke(); } g.strokeStyle = '#7d3b2a'; g.lineWidth = 5; g.strokeRect(12, 12, 232, 104);
    // une petite maison avec un cœur
    g.fillStyle = '#7d3b2a'; g.beginPath(); g.moveTo(92, 66); g.lineTo(128, 32); g.lineTo(164, 66); g.fill(); g.fillRect(101, 64, 54, 36); g.fillStyle = '#ee7a94'; g.beginPath(); g.moveTo(128, 93); g.bezierCurveTo(104, 77, 114, 62, 128, 72); g.bezierCurveTo(142, 62, 152, 77, 128, 93); g.fill(); });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(.96, .48), new THREE.MeshStandardMaterial({ map: dessus, roughness: 1 })); d.receiveShadow = true; d.rotation.x = -Math.PI / 2; pose(d, 0, .0135, 0, pail);
  for (const [x, tons] of [[.55, ['#ee7a94', '#f7b1bf']], [2.85, ['#fff8ec', '#f2b632']]]) {
    const pot = groupe(x, -.3, P + .42); pose(cyl(.17, .12, .26, '#c9603f', 28), 0, .13, 0, pot); pose(cyl(.185, .185, .05, '#d5704c', 28), 0, .26, 0, pot); pose(boule(.17, '#5f9e4c', 1, .75, 1), 0, .33, 0, pot);
    for (let i = 0; i < 11; i++) { const t = i * 2.4, r = .06 + (i % 4) * .035; pose(boule(.042, tons[i % 2]), Math.cos(t) * r, .43 - r * .35 + (i % 3) * .012, Math.sin(t) * r, pot); }
  }
  return { ...c, devant: DEVANT };
}
