// Cuisine : damier vert et crème, papier peint aux citrons, carreaux au-dessus du plan de travail.
import { THREE, toile, boite, cyl, boule, mail } from '../../outils.js';
import { coquille, lambrisCote, fenetreJardin } from '../commun.js';
import { P } from '../../plan.js';

export function murs(a, L) {
  const { pose, alea } = a;
  const damier = toile(512, 512, (g) => {
    for (let i = 0; i < 4; i++) {
      const x = i % 2 * 256, y = (i >> 1) * 256, clair = (i % 2) === (i >> 1); g.fillStyle = clair ? '#fff1d8' : '#86c2a0'; g.fillRect(x, y, 256, 256);
      g.fillStyle = clair ? '#f3dfbd80' : '#74b39080'; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(x + alea() * 256, y + alea() * 256, 4 + alea() * 9, 2 + alea() * 4, alea() * 3, 0, 7); g.fill(); }
      g.strokeStyle = '#d3bf98'; g.lineWidth = 5; g.strokeRect(x, y, 256, 256);
    }
  });
  damier.wrapS = damier.wrapT = THREE.RepeatWrapping; damier.repeat.set(L / .92, P / .92);
  const papier = (n) => { const t = toile(256, 256, (g) => {
    g.fillStyle = '#9ed6b6'; g.fillRect(0, 0, 256, 256);
    for (const [x, y, r] of [[64, 64, .5], [192, 192, -.6]]) {
      g.save(); g.translate(x, y); g.rotate(r);
      g.fillStyle = '#3f9a70'; for (const s of [-1, 1]) { g.save(); g.translate(-20, -20); g.rotate(s * .55 - .8); g.beginPath(); g.ellipse(0, -14, 8, 18, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#f7cf4a'; g.beginPath(); g.ellipse(0, 0, 29, 21, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(28, 0, 9, 7, 0, 0, 7); g.fill(); g.fillStyle = '#fce695'; g.beginPath(); g.ellipse(-6, -8, 12, 5, -.3, 0, 7); g.fill(); g.restore();
    }
    for (const [x, y] of [[192, 64], [64, 192]]) { g.fillStyle = '#fffaf0'; for (let i = 0; i < 5; i++) { const r = i * 1.2566; g.beginPath(); g.arc(x + Math.sin(r) * 9, y - Math.cos(r) * 9, 6.5, 0, 7); g.fill(); } g.fillStyle = '#f7cf4a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, 3.2); return t; };

  const c = coquille(a, L, { sol: new THREE.MeshStandardMaterial({ map: damier, roughness: .5 }), papier });
  lambrisCote(a, L, .1, P);
  // carreaux au mur, entre le plan de travail et la fenêtre
  const faience = toile(256, 256, (g) => { g.fillStyle = '#e6d3ae'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g.fillStyle = ['#fffaf0', '#fff3de', '#f7ecd2', '#e3f2e6'][alea() * 4 | 0]; g.fillRect(i % 4 * 64 + 2, (i >> 2) * 64 + 2, 60, 60); g.fillStyle = '#ffffff66'; g.fillRect(i % 4 * 64 + 7, (i >> 2) * 64 + 7, 32, 6); } });
  faience.wrapS = faience.wrapT = THREE.RepeatWrapping; faience.repeat.set(3.28 / .44, .66 / .44);
  pose(mail(new THREE.PlaneGeometry(3.28, .66), new THREE.MeshStandardMaterial({ map: faience, roughness: .35 })), 1.64, 1.24, .008); pose(boite(3.28, .035, .04, '#fff6e6', .01), 1.64, 1.58, .02);
  return c;
}

export function fenetre(a) {
  const { pose } = a, f = fenetreJardin(a, 2.5, 2.1, .96, .84), g = f.groupe, L = '#d9a441';
  // petits rideaux de bistrot : un volant en haut, deux pans courts en bas
  const tringle = (y) => { const t = cyl(.012, .012, 1.16, L, 10); t.rotation.z = Math.PI / 2; pose(t, 0, y, .15, g); for (const s of [-1, 1]) pose(boule(.024, L), s * .59, y, .15, g); }; tringle(.5); tringle(-.02);
  for (let i = 0; i < 19; i++) pose(cyl(.027, .036, .2, i % 2 ? '#ee7a94' : '#fff6e6', 10), -.54 + i * .06, .41, .145 + (i % 2) * .012, g);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) pose(cyl(.024, .032, .4, i % 2 ? '#ee7a94' : '#fff6e6', 10), s * (.53 - i * .052), -.22, .145 + (i % 2) * .012, g);
  // deux herbes sur le rebord
  for (const [x, c] of [[-.2, '#d5704c'], [.2, '#f2b632']]) { pose(cyl(.055, .042, .09, c, 20), x, -.375, .15, g); for (let i = 0; i < 9; i++) { const t = i * 2.4, r = .012 + (i % 3) * .018; pose(boule(.028, i % 2 ? '#5fae58' : '#83bd62', 1, 1.1, 1), x + Math.cos(t) * r, -.3 + (i % 4) * .018, .15 + Math.sin(t) * r, g); } }
  return f;
}
