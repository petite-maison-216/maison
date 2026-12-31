// Chambre : parquet en chevrons, papier peint rose, fenêtre et rideaux, tableau du cœur, étoiles lumineuses.
import { THREE, toile, boite, cyl, boule, mail } from '../../outils.js';
import { coquille, lambrisFond, lambrisCote, fenetreJardin } from '../commun.js';
import { P } from '../../plan.js';

export function murs(a, L) {
  const { alea } = a;
  const chevrons = toile(1024, 1024, (g) => {
    const tons = ['#e6b98a', '#dfae7c', '#ecc499', '#d9a572', '#e2b483'], l = 256, h = 64;
    for (let c = 0; c < 4; c++) for (let i = -5; i < 21; i++) {
      const x = c * l, y = i * h, d = c % 2 ? -l * .5 : l * .5, y0 = d > 0 ? y : y + l * .5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + l, y0 + d); g.lineTo(x + l, y0 + d + h); g.lineTo(x, y0 + h); g.closePath(); g.fillStyle = tons[((i + 16) % 16 * 7 + c * 3) % 5]; g.fill(); g.strokeStyle = '#b07c4c'; g.lineWidth = 2.5; g.stroke();
      g.strokeStyle = '#b8845426'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { const e = k * h / 4 + ((i + 16) % 16 * 5 + k * 3) % 7; g.beginPath(); g.moveTo(x + 6, y0 + e); g.lineTo(x + l - 6, y0 + d + e); g.stroke(); }
    }
  });
  chevrons.wrapS = chevrons.wrapT = THREE.RepeatWrapping; chevrons.repeat.set(L / 1.9, P / 1.9);
  const papier = (n) => { const t = toile(256, 256, (g) => {
    g.fillStyle = '#dc86a6'; g.fillRect(0, 0, 256, 256);
    for (const [x, y, s] of [[64, 70, 1], [192, 198, -1]]) {
      g.save(); g.translate(x, y); g.scale(s, 1); g.strokeStyle = '#efb4c8'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, 46); g.quadraticCurveTo(16, 10, -2, -36); g.stroke(); g.fillStyle = '#efb4c8';
      for (const [px, py, r] of [[-14, 24, -1], [18, 18, .9], [-10, -4, -.9], [16, -10, .8]]) { g.save(); g.translate(px, py); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 6.5, 13, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#fbdde5'; for (let i = 0; i < 5; i++) { const r = i * 1.2566; g.beginPath(); g.arc(-2 + Math.sin(r) * 11, -44 - Math.cos(r) * 11, 8, 0, 7); g.fill(); } g.fillStyle = '#f2b632'; g.beginPath(); g.arc(-2, -44, 5.5, 0, 7); g.fill(); g.restore();
    }
    g.fillStyle = '#efb4c8'; for (const [x, y] of [[192, 60], [64, 188]]) { g.beginPath(); g.moveTo(x, y + 9); g.bezierCurveTo(x - 17, y - 4, x - 9, y - 15, x, y - 6); g.bezierCurveTo(x + 9, y - 15, x + 17, y - 4, x, y + 9); g.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, 3.2); return t; };

  const c = coquille(a, L, { sol: new THREE.MeshStandardMaterial({ map: chevrons, roughness: .6 }), papier });
  lambrisFond(a, 0, L); lambrisCote(a, L, 0, 3.25); lambrisCote(a, L, 4.45, P);
  return c;
}

export function fenetre(a) {
  const { pose } = a, f = fenetreJardin(a, .95, 1.86, .98, 1.16), g = f.groupe, LA = '#d9a441';
  const t = cyl(.02, .02, 1.66, LA); t.rotation.z = Math.PI / 2; pose(t, 0, .78, .14, g);
  for (const s of [-1, 1]) { pose(boule(.04, LA), s * .85, .78, .14, g); for (let i = 0; i < 6; i++) pose(cyl(.036, .052, 1.62, i % 2 ? '#b7a4ea' : '#a38fdf', 12), s * (.5 + i * .058), -.04, .13 + (i % 2) * .02, g); pose(boite(.38, .06, .16, '#f2b632', .02), s * .645, -.3, .145, g); }
  return f;
}

// Le cœur en papier roulé, encadré au-dessus du lit.
export function tableau({ pose, groupe }) {
  const w = 1.04, h = w * .75, g = groupe(3, 2.02, .03, 'photo:coeur');
  pose(boite(w + .2, h + .2, .05, '#d9a441', .018), 0, 0, 0, g); pose(boite(w + .13, h + .13, .052, '#c08a2e', .01), 0, 0, .001, g); pose(mail(new THREE.PlaneGeometry(w + .11, h + .11), '#fffaf0'), 0, 0, .029, g);
  const t = new THREE.TextureLoader().load(window.PHOTOS.coeur); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshBasicMaterial({ map: t, color: '#f4efe8' }); pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), 0, 0, .032, g);
  const jour = new THREE.Color('#ffffff'), nuit = new THREE.Color('#d9c8c0'); return { eclairer(n) { m.color.copy(jour).lerp(nuit, n); } };
}

// Une guirlande d'étoiles, qui passe au-dessus du tableau et court sur le mur de droite.
export function etoiles({ pose, racine }, L) {
  const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .026 : .058, t = i * Math.PI / 5 + Math.PI / 2; f[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } f.closePath();
  const ge = new THREE.ExtrudeGeometry(f, { depth: .012, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 }), fil = [], lampes = [], tons = ['#ffe08a', '#fff3cf', '#ffc6d8'];
  const pan = (p, q, n, ry) => { for (let k = 0; k < n; k++) for (let i = 0; i < 8; i++) { const v = p.clone().lerp(q, (k + i / 8) / n); v.y -= Math.sin(i / 8 * Math.PI) * .13; fil.push(v); if (i % 3 !== 1) continue; const m = new THREE.MeshStandardMaterial({ color: tons[lampes.length % 3], emissive: tons[lampes.length % 3], emissiveIntensity: .3 }), e = mail(ge, m); e.castShadow = false; pose(e, v.x, v.y - .075, v.z); e.rotation.set(0, ry, (lampes.length % 3 - 1) * .22); lampes.push(m); } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z); pan(V(.06, 2.95, .07), V(L - .08, 2.95, .07), 4, 0); pan(V(L - .08, 2.95, .07), V(L - .08, 2.95, P - .06), 3, -Math.PI / 2); fil.push(V(L - .08, 2.95, P - .06));
  const t = mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 150, .006, 5), '#8a5a6a'); t.castShadow = false; racine.add(t);
  return { eclairer(m, fete, temps) { lampes.forEach((e, i) => { e.emissiveIntensity = .3 + 1.3 * m + (.25 * m + fete * .9) * Math.sin(temps * 1.6 + i * 1.9); }); } };
}
