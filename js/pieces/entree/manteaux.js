// Entrée : le portemanteau, le t-shirt peint, la laisse, le banc et les chaussures.
import { THREE, mail, boite, cyl, boule, toile } from '../../outils.js';

const YB = 1.74;                                 // hauteur des patères
const gonfle = (f, e, b) => new THREE.ExtrudeGeometry(f, { depth: e, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 14 });

// Moitié droite d'un vêtement, recopiée en miroir.
function vetement(points) {
  const f = new THREE.Shape(), d = points.map(([x, y]) => new THREE.Vector2(x, y)), g = [...d].reverse().map(p => new THREE.Vector2(-p.x, p.y));
  f.moveTo(d[0].x, d[0].y); for (const p of [...d.slice(1), ...g]) f.lineTo(p.x, p.y); return f;
}

export function manteaux({ pose, groupe, touche }) {
  // planche, patères et étagère
  pose(boite(2.2, .15, .04, '#a5642f', .012), 1.28, YB + .06, .045); pose(boite(1.35, .035, .26, '#b87238', .01), .82, 2.06, .14); for (const x of [.3, 1.34]) pose(boite(.03, .14, .2, '#8a5226', .01), x, 1.98, .11);
  for (const x of [.48, 1.2, 1.9, 2.26]) { const p = pose(cyl(.013, .013, .12, '#d9a441', 10), x, YB + .06, .11); p.rotation.x = Math.PI / 2 - .25; pose(boule(.026, '#d9a441'), x, YB + .075, .17); }

  // sur l'étagère : un panier et un bonnet
  { const g = groupe(.5, 2.08, .15); pose(cyl(.14, .12, .15, '#d9a86a', 24), 0, .075, 0, g); for (const y of [.03, .075, .12]) { const t = mail(new THREE.TorusGeometry(.13 + y * .07, .012, 6, 28), '#c08a4c'); t.rotation.x = Math.PI / 2; pose(t, 0, y, 0, g); } pose(boule(.07, '#ee7a94'), -.04, .15, .02, g); pose(boule(.06, '#4a9fa3'), .06, .15, -.02, g); }
  { const g = groupe(1.08, 2.08, .15); pose(boule(.13, '#e2607a', 1, .85, 1), 0, .07, 0, g); pose(cyl(.135, .135, .06, '#fff0d8', 28), 0, .035, 0, g); pose(boule(.045, '#fff0d8'), 0, .2, 0, g); }

  // les deux manteaux
  const deux = groupe(0, 0, 0, 'manteaux'); deux.userData.fixe = true;
  const coupe = (k) => vetement([[.06, -.01], [.1, -.02], [.2, -.09], [.235, -.2], [.29, -.6 * k], [.21, -.63 * k], [.19, -.45 * k], [.235, -1.02 * k]]);
  const manteau = (x, k, c, fonce, doublure) => {
    const g = groupe(x, YB + .02, .12, null, deux);
    pose(mail(gonfle(coupe(k), .06, .03), c), 0, 0, 0, g);
    pose(boite(.012, .84 * k, .012, fonce, .004), 0, -.55 * k, .095, g);
    for (const s of [-1, 1]) { const r = pose(boite(.07, .2, .025, fonce, .01), s * .052, -.11, .1, g); r.rotation.z = -s * .38; pose(boite(.1, .035, .02, fonce, .008), s * .115, -.66 * k, .092, g); }
    for (let i = 0; i < 4; i++) pose(boule(.015, doublure), .035, -.3 * k - i * .16 * k, .1, g);
    return g;
  };
  const m1 = manteau(.48, 1, '#d5704c', '#b4552f', '#fff0d8'), m2 = manteau(1.9, 1.06, '#2f7f88', '#1f6169', '#f2b632');
  // écharpe rose sur le premier
  for (const [x, h, r] of [[-.075, .5, .05], [.085, .62, -.04]]) { const e = pose(boite(.085, h, .035, '#f7b1bf', .015), x, -.04 - h / 2, .125, m1); e.rotation.z = r; for (let i = 0; i < 3; i++) pose(boite(.087, .025, .037, '#d94d6c', .008), 0, -h / 2 + .06 + i * .05, 0, e); }
  touche(m1, .62, 1.05, .24, 0, -.52, .06); touche(m2, .5, 1.1, .14, 0, -.55, .02);

  // le t-shirt blanc, avec la lettre peinte et la trace de bisou, sur son cintre
  const ts = groupe(1.2, YB - .02, .14, 'tshirt');
  { const c = mail(new THREE.TorusGeometry(.028, .006, 8, 18, 4.4), '#d9a441'); c.rotation.z = -.9; pose(c, 0, .03, 0, ts); for (const s of [-1, 1]) { const b = pose(boite(.24, .022, .022, '#a5642f', .008), s * .1, -.035, 0, ts); b.rotation.z = -s * .3; }
    const f = new THREE.Shape(); f.moveTo(-.1, -.03); f.quadraticCurveTo(0, -.14, .1, -.03); for (const [x, y] of [[.2, -.07], [.35, -.27], [.255, -.34], [.215, -.27], [.225, -.74]]) f.lineTo(x, y); f.quadraticCurveTo(0, -.77, -.225, -.74); for (const [x, y] of [[-.215, -.27], [-.255, -.34], [-.35, -.27], [-.2, -.07]]) f.lineTo(x, y); f.lineTo(-.1, -.03);
    pose(mail(gonfle(f, .03, .016), '#fffdf8'), 0, 0, 0, ts);
    const lettre = toile(192, 224, (g) => { g.fillStyle = '#7b1830'; g.fillRect(46, 34, 48, 166); g.beginPath(); g.moveTo(24, 24); g.lineTo(118, 24); g.lineTo(112, 38); g.lineTo(94, 46); g.lineTo(46, 46); g.lineTo(30, 38); g.fill(); g.beginPath(); g.moveTo(24, 206); g.lineTo(98, 206); g.lineTo(98, 190); g.lineTo(46, 186); g.lineTo(30, 194); g.fill();
      g.beginPath(); g.moveTo(106, 206); g.lineTo(106, 192); g.quadraticCurveTo(150, 184, 164, 138); g.lineTo(178, 138); g.lineTo(166, 206); g.fill();
      g.translate(136, 44); g.rotate(-.12); g.fillStyle = '#c4476b'; g.beginPath(); g.moveTo(-34, 0); g.bezierCurveTo(-20, -26, -8, -24, 0, -14); g.bezierCurveTo(8, -24, 20, -26, 34, 0); g.quadraticCurveTo(0, -8, -34, 0); g.fill(); g.beginPath(); g.moveTo(-32, 5); g.quadraticCurveTo(0, 0, 32, 5); g.quadraticCurveTo(0, 38, -32, 5); g.fill();
      g.strokeStyle = '#fffdf8a0'; g.lineWidth = 1.6; for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(i * 6, -18); g.lineTo(i * 7, 20); g.stroke(); } });
    pose(new THREE.Mesh(new THREE.PlaneGeometry(.18, .21), new THREE.MeshStandardMaterial({ map: lettre, transparent: true, roughness: .9 })), .1, -.3, .0475, ts);
    touche(ts, .72, .8, .2, 0, -.38, .03); }

  // la laisse : une boucle, un mousqueton
  const la = groupe(2.26, YB + .04, .15, 'laisse'), v = (x, y, z) => new THREE.Vector3(x, y, z);
  const bride = p => mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 60, .013, 8), '#e2315f');
  pose(bride([v(0, .02, 0), v(-.075, -.2, .01), v(-.06, -.5, .015), v(.01, -.62, .02), v(.07, -.48, .02), v(.06, -.2, .015), v(.004, .015, .01)]), 0, 0, 0, la);
  pose(bride([v(0, .02, .02), v(.03, -.25, .03), v(.015, -.6, .03), v(.03, -.84, .03)]), 0, 0, 0, la);
  { const a = mail(new THREE.TorusGeometry(.026, .008, 8, 18), '#c9ccd2'); pose(a, .03, -.88, .03, la); const o = groupe(.03, -.96, .03, null, la); pose(boite(.07, .032, .014, '#f2b632', .006), 0, 0, 0, o); for (const x of [-.035, .035]) for (const y of [-.012, .012]) pose(boule(.019, '#f2b632', 1, 1, .5), x, y, 0, o); }
  touche(la, .34, 1.2, .4, .02, -.48, .12);   // en avant du manteau, pour passer devant lui

  // le banc et ses coussins
  const banc = groupe(1.12, 0, .32, 'banc'); banc.userData.fixe = true;
  pose(boite(1.86, .06, .42, '#c57d40', .015), 0, .45, 0, banc); for (const x of [-.84, .84]) for (const z of [-.15, .15]) pose(cyl(.03, .022, .43, '#8a5226', 12), x, .215, z, banc); pose(boite(1.7, .03, .34, '#b87238', .01), 0, .17, 0, banc);
  pose(boite(.88, .08, .4, '#4a9fa3', .035), -.46, .515, 0, banc); pose(boite(.88, .08, .4, '#ee7a94', .035), .46, .515, 0, banc);
  // les chaussures : une petite paire, une grande
  const soulier = (x, k, c, semelle) => { const s = groupe(x, .19, .02, null, banc); s.scale.setScalar(k); pose(boite(.1, .035, .27, semelle, .015), 0, .017, 0, s); pose(boule(.052, c, .95, .9, 1.35), 0, .055, .055, s); pose(boite(.092, .1, .13, c, .035), 0, .085, -.06, s); for (const z of [.0, .035]) pose(boite(.055, .012, .014, '#fffaf0', .004), 0, .115 - z * .5, z, s); };
  soulier(-.62, .92, '#f2b632', '#fffaf0'); soulier(-.49, .92, '#f2b632', '#fffaf0'); soulier(.02, 1.12, '#e4825a', '#fff0d8'); soulier(.18, 1.12, '#e4825a', '#fff0d8');
  { const b = groupe(.62, .19, 0, null, banc); pose(boule(.075, '#8fbf6a'), 0, .07, 0, b); const l = mail(new THREE.TorusGeometry(.075, .006, 6, 28), '#fff8ec'); l.rotation.set(.6, .5, 0); pose(l, 0, .07, 0, b); }
}
