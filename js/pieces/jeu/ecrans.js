// Ce qu'on voit sur les écrans : un petit jeu à deux, en gros pixels, dessiné par nous.
// etat : '' (la partie attend), 'envoyee', 'invite' (l'autre propose une partie), 'oui' (l'autre arrive)
import { THREE } from '../../outils.js';

const PERSO = ['.hhhh.', '.hsss.', '.sksk.', '.ssss.', 'cccccc', 's cc s', '.pppp.', '.p..p.'];
const COEUR = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const motif = (g, lignes, x, y, p, tons) => lignes.forEach((l, j) => [...l].forEach((v, i) => { const c = tons[v]; if (c) { g.fillStyle = c; g.fillRect(x + i * p, y + j * p, p + .5, p + .5); } }));
const police = n => `700 ${n}px Fredoka,"Trebuchet MS",sans-serif`;

function decor(g, w, h, soir) {
  const bandes = soir ? ['#2a1c5e', '#4b2f86', '#7d3f9c', '#c14f94', '#f0748a', '#ffa978'] : ['#3b2a7a', '#5d3a9b', '#9a4fb0', '#e2689a', '#ff9a86', '#ffcf8a'];
  bandes.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 6, w, h / 6 + 1); });
  g.fillStyle = '#fff4c9'; for (let i = 0; i < 26; i++) g.fillRect((i * 137) % w, (i * 53) % (h * .42), 5, 5);
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(w * .76, h * .5, h * .15, 0, 7); g.fill();
  for (const [c, base, amp, k] of [['#6b3f8f', .7, 5, 1.1], ['#3f2c6e', .8, 4, 2.3]]) { g.fillStyle = c; for (let x = 0; x < w; x += 24) { const y = h * base - Math.round((Math.sin(x / w * 7 * k) + 1) * amp) * 12; g.fillRect(x, y, 25, h); } }
  g.fillStyle = '#35c18d'; g.fillRect(0, h * .86, w, 14); g.fillStyle = '#8a4f2c'; g.fillRect(0, h * .86 + 14, w, h); g.fillStyle = '#a5642f'; for (let x = 0; x < w; x += 48) g.fillRect(x, h * .86 + 24, 24, 12);
}
const LUI = { h: '#5b3420', s: '#f6cda8', k: '#2b1a20', c: '#2f929b', p: '#3a3560' }, ELLE = { h: '#7a4526', s: '#f9d6b6', k: '#2b1a20', c: '#ee7a94', p: '#fff0d8' };

function bandeau(g, w, h, texte, taille, fond, encre) {
  g.font = police(taille); let t = taille; while (g.measureText(texte).width > w * .84 && t > 20) g.font = police(t -= 4);
  const l = g.measureText(texte).width + t * 1.1, y = h * .29; g.fillStyle = fond; g.beginPath(); g.roundRect((w - l) / 2, y - t * .85, l, t * 1.7, t * .35); g.fill();
  g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, w / 2, y + t * .06);
}

export function ecran(w, h, { elle = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let etat = '';
  const dessiner = () => {
    const T = window.TEXTES.jeu.ecran, p = h / 30, sol = h * .86; decor(g, w, h, elle);
    const pres = etat === 'oui' || etat === 'invite', a = pres ? .4 : .3, b = pres ? .5 : .62;
    motif(g, PERSO, w * a, sol - 8 * p, p, LUI); motif(g, PERSO, w * b, sol - 8 * p, p, ELLE);
    if (pres) motif(g, COEUR, w * .463, sol - 16 * p, p, { '#': '#ff4f78' });
    for (let i = 0; i < 3; i++) motif(g, COEUR, w * .04 + i * p * 8, h * .06, p * .8, { '#': i < 2 || pres ? '#ff4f78' : '#ffffff55' });
    if (etat) bandeau(g, w, h, T[etat], h * .15, etat === 'envoyee' ? '#fff8ec' : '#f2b632', '#43202a'); else bandeau(g, w, h, T.attente, h * .1, '#fff8ec', '#43202a');
    t.needsUpdate = true;
  };
  dessiner(); document.fonts?.ready.then(dessiner);
  return { texture: t, montrer(e) { if (e !== etat) { etat = e; dessiner(); } } };
}

// la borne d'arcade : une fusée en forme de cœur et des étoiles à éviter
export function arcade() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#1d1547'; g.fillRect(0, 0, 384, 320);
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#ffffff', '#8fe0d0', '#ffb870'][i % 3]; g.fillRect((i * 97) % 384, (i * 61) % 320, 3, 3); }
  const bloc = ['.####.', '######', '#.##.#', '######', '.#..#.']; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) motif(g, bloc, 52 + i * 60, 44 + j * 44, 6, { '#': ['#35c18d', '#f2b632', '#ee7a94'][j] });
  motif(g, COEUR, 164, 248, 8, { '#': '#ff4f78' }); g.fillStyle = '#fff4c9'; for (const y of [222, 200, 178]) g.fillRect(189, y, 6, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export { COEUR, motif, police };
