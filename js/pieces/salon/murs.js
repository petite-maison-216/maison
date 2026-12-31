// Salon : parquet, papier peint terracotta, fenêtre et cadres.
import { THREE, toile, boite, cyl, boule, mail } from '../../outils.js';
import { coquille, lambrisFond, lambrisCote } from '../commun.js';
import { P } from '../../plan.js';

export function murs(a, L) {
  const { alea } = a;
  const parquet = toile(1024, 1024, (g, w, h) => {
    const tons = ['#d99a5b', '#cf8d4e', '#e0a568', '#c98548', '#d6955a'];
    for (let i = 0; i < 12; i++) { let x = -alea() * 300; while (x < w) { const l = 220 + alea() * 260; g.fillStyle = tons[alea() * 5 | 0]; g.fillRect(x, i * h / 12, l, h / 12);
      g.strokeStyle = '#9c5a2a40'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const y = (i + .15 + alea() * .7) * h / 12; g.beginPath(); g.moveTo(x + 8, y); g.bezierCurveTo(x + l / 3, y + 5, x + l / 2, y - 5, x + l - 8, y); g.stroke(); }
      g.strokeStyle = '#8a4b20'; g.lineWidth = 2.5; g.strokeRect(x, i * h / 12, l, h / 12); x += l; } }
  });
  const papier = (n) => { const t = toile(256, 256, (g) => {
    g.fillStyle = '#e4825a'; g.fillRect(0, 0, 256, 256);
    for (const [x, y] of [[64, 64], [192, 192]]) { g.strokeStyle = g.fillStyle = '#f3a981'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x, y - 8); g.stroke();
      for (const [a, b, r] of [[-15, 12, -.7], [15, 12, .7], [-13, -8, -.6], [13, -8, .6], [0, -24, 0]]) { g.save(); g.translate(x + a, y + b); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 7, 14, 0, 0, 7); g.fill(); g.restore(); } }
    }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, 3.2); return t; };

  const c = coquille(a, L, { sol: new THREE.MeshStandardMaterial({ map: parquet, roughness: .6 }), papier });
  lambrisFond(a, 0, L);
  lambrisCote(a, L, 0, 3.05); lambrisCote(a, L, 4.25, P);
  return c;
}

export function fenetre({ pose, groupe, alea }) {
  const fen = groupe(.84, 1.78, 0, 'fenetre');
  const vue = (nuit) => toile(256, 320, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); if (nuit) { d.addColorStop(0, '#171142'); d.addColorStop(1, '#5a3f8f'); } else { d.addColorStop(0, '#7cc9ea'); d.addColorStop(1, '#ffe9c4'); }
    g.fillStyle = d; g.fillRect(0, 0, w, h);
    if (nuit) { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = .4 + alea() * .6; g.fillRect(alea() * w, alea() * 190, 2.5, 2.5); } g.globalAlpha = 1; g.fillStyle = '#fff4c9'; g.beginPath(); g.arc(185, 70, 26, 0, 7); g.fill(); g.fillStyle = '#231a55'; g.beginPath(); g.arc(174, 63, 22, 0, 7); g.fill(); }
    else { g.fillStyle = '#ffffffd0'; for (const [x, y, r] of [[60, 70, 20], [84, 62, 26], [110, 72, 18], [180, 120, 16], [200, 114, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    g.fillStyle = nuit ? '#382a6b' : '#7fb0a8'; g.beginPath(); g.moveTo(0, 220); g.lineTo(60, 160); g.lineTo(110, 205); g.lineTo(170, 140); g.lineTo(256, 215); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
    g.fillStyle = nuit ? '#231a4d' : '#79ae5d'; g.beginPath(); g.moveTo(0, 250); g.quadraticCurveTo(90, 205, 256, 262); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  });
  const vues = [vue(false), vue(true)];
  const vitre = new THREE.Mesh(new THREE.PlaneGeometry(.98, 1.2), new THREE.MeshBasicMaterial({ map: vues[0] })); pose(vitre, 0, 0, .03, fen);
  for (const [w, h, x, y] of [[1.1, .08, 0, .62], [1.24, .1, 0, -.64], [.08, 1.26, -.52, 0], [.08, 1.26, .52, 0], [.045, 1.2, 0, 0], [1, .045, 0, .12]]) pose(boite(w, h, .1, '#fff6e6', .015), x, y, .06, fen);
  const tringle = cyl(.02, .02, 1.6, '#b9823c'); tringle.rotation.z = Math.PI / 2; pose(tringle, 0, .8, .14, fen);
  for (const s of [-1, 1]) { pose(boule(.04, '#b9823c'), s * .82, .8, .14, fen); for (let i = 0; i < 5; i++) { const r = cyl(.04, .055, 1.62, i % 2 ? '#f08fa4' : '#ee7a94', 12); pose(r, s * (.52 + i * .062), -.03, .13 + (i % 2) * .02, fen); } }
  return { eclairer(m) { vitre.material.map = vues[m > .5 ? 1 : 0]; } };
}

export function cadres({ pose, groupe }) {
  const charge = new THREE.TextureLoader();
  function cadre(cle, w, h, x, y, bois = '#a5642f') {
    const g = groupe(x, y, .03, 'photo:' + cle), m = Math.min(w, h) * .07;
    pose(boite(w + m * 2 + .08, h + m * 2 + .08, .05, bois, .015), 0, 0, 0, g);
    pose(mail(new THREE.PlaneGeometry(w + m * 2, h + m * 2), '#fffaf0'), 0, 0, .027, g);
    const t = charge.load(window.PHOTOS[cle]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: '#f4efe8' })), 0, 0, .03, g);
    return g.children[2].material;
  }
  const photos = [cadre('regard', 1.38, .92, 3.22, 2.12, '#d9a441'), cadre('mer', .48, .36, 2.06, 2.5, '#fff3e0'), cadre('feuilles', .52, .39, 4.47, 2.52, '#24757b'), cadre('rouge', .35, .47, 4.47, 1.88)];
  const jour = new THREE.Color('#ffffff'), nuit = new THREE.Color('#d9c8c0');
  return { eclairer(m) { for (const p of photos) p.color.copy(jour).lerp(nuit, m); } };
}
