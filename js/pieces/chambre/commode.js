// Chambre : la commode, son tiroir de lettres scellées, le bijou sur son buste en velours, et le miroir.
import { THREE, toile, boite, cyl, boule, mail, doux } from '../../outils.js';
import { boudin, oeuf, fondre, sculpter } from '../../sculpture.js';

const BOIS = '#c98548', FONCE = '#a5642f', LAITON = '#d9a441', CREME = '#fff3e6', LILAS = '#c8b9f2', Z = 2.56, W = 1.22, D = .48, HC = .92;

export function commode({ pose, groupe, touche, contact }, L) {
  const g = groupe(L - D / 2 - .04, 0, Z, 'commode'); g.userData.fixe = true; contact(L - .32, Z, 1, 1.6);
  pose(boite(D + .05, .04, W + .06, BOIS, .015), -.01, HC - .02, 0, g); for (const s of [-1, 1]) pose(boite(D, .74, .035, CREME, .01), 0, .53, s * (W / 2 - .018), g); pose(boite(.03, .74, W - .04, CREME, .01), D / 2 - .02, .53, 0, g); pose(boite(D, .03, W - .04, CREME, .01), 0, .175, 0, g); pose(boite(D - .02, .02, W - .06, CREME, .005), 0, .655, 0, g);
  for (const z of [-.52, .52]) for (const x of [-.17, .17]) pose(cyl(.03, .02, .17, FONCE, 12), x, .085, z, g);
  // deux rangées de tiroirs fermés
  for (const y of [.535, .3]) for (const s of [-1, 1]) { pose(boite(.4, .21, W / 2 - .045, LILAS, .012), -.04, y, s * (W / 4 - .008), g); for (const i of [-1, 1]) pose(boule(.017, LAITON), -.255, y, s * W / 4 + i * .13, g); }

  // le tiroir du haut coulisse vers nous
  const t = groupe(g.position.x, .775, Z, 'lettres'); t.userData.fixe = true; const c = groupe(0, 0, 0, null, t); c.userData.mobile = true; const l = W - .06;
  pose(boite(.03, .21, l, LILAS, .012), -.225, 0, 0, c); pose(boite(.4, .015, l - .06, '#e9d3b4', .004), -.02, -.085, 0, c); for (const s of [-1, 1]) pose(boite(.4, .13, .015, '#e9d3b4', .004), -.02, -.03, s * (l / 2 - .035), c); pose(boite(.012, .13, l - .06, '#e9d3b4', .004), .17, -.03, 0, c);
  // une plaque en cœur au milieu, à la place du bouton
  const plaque = boule(.032, '#e2315f', .5, 1, 1); pose(plaque, -.245, 0, 0, c); for (const s of [-1, 1]) pose(boule(.017, LAITON), -.248, 0, s * .36, c);
  // les enveloppes, debout, avec leur cachet de cire
  const env = [['#fff6e6', 0], ['#ffd9e2', .05], ['#e6f4f2', -.04], ['#fff0c4', .06], ['#efe6ff', -.03], ['#fff6e6', .03], ['#ffd9e2', -.05]];
  env.forEach(([col, r], i) => { const e = groupe(-.05 + (i % 3) * .015, .015 + (i % 2) * .012, -.42 + i * .14, null, c); e.rotation.set(-.32, r, 0); pose(boite(.24, .155, .008, col, .003), 0, 0, 0, e); const f = mail(new THREE.ShapeGeometry(new THREE.Shape([[-.118, .076], [.118, .076], [0, -.012]].map(p => new THREE.Vector2(...p)))), i % 2 ? '#ffffff' : '#f3dcc0'); pose(f, 0, 0, .0055, e); const s = pose(cyl(.018, .02, .007, '#c81f3e', 18), 0, -.004, .008, e); s.rotation.x = Math.PI / 2; });
  touche(t, .5, .24, W, 0, 0, 0);

  // sur la commode : le miroir, un coffret, deux flacons, une bougie
  { const m = groupe(L - .035, 1.77, Z, 'miroir'); m.userData.fixe = true; m.rotation.y = -Math.PI / 2; const f = mail(new THREE.TorusGeometry(.335, .032, 12, 56), LAITON); pose(f, 0, 0, .01, m); const v = toile(256, 256, (k) => { const d = k.createLinearGradient(0, 0, 256, 256); d.addColorStop(0, '#f6dbe4'); d.addColorStop(.5, '#e9c3d6'); d.addColorStop(1, '#c9b0dc'); k.fillStyle = d; k.fillRect(0, 0, 256, 256); k.fillStyle = '#ffffff70'; k.beginPath(); k.moveTo(40, 256); k.lineTo(92, 256); k.lineTo(256, 60); k.lineTo(256, 6); k.fill(); k.beginPath(); k.moveTo(112, 256); k.lineTo(126, 256); k.lineTo(256, 102); k.lineTo(256, 84); k.fill(); }); pose(new THREE.Mesh(new THREE.CircleGeometry(.32, 56), new THREE.MeshStandardMaterial({ map: v, roughness: .15 })), 0, 0, .012, m); }
  { const b = groupe(-.03, HC, -.4, null, g); pose(boite(.2, .09, .26, '#e2607a', .015), 0, .046, 0, b); pose(boite(.21, .035, .27, '#ee7a94', .014), 0, .106, 0, b); pose(boule(.014, LAITON), -.107, .085, 0, b); }
  for (const [x, z, h, col] of [[-.1, .33, .09, '#f7b1bf'], [.03, .4, .12, '#a8dcea']]) { pose(boite(.07, h, .06, new THREE.MeshStandardMaterial({ color: col, roughness: .15 }), .02), x, HC + h / 2, z, g); pose(cyl(.013, .013, .025, LAITON, 12), x, HC + h + .01, z, g); pose(boule(.018, LAITON), x, HC + h + .034, z, g); }
  const flamme = new THREE.MeshStandardMaterial({ color: '#ffe3a0', emissive: '#ffb347', emissiveIntensity: .5 }); pose(cyl(.045, .042, .07, '#fffaf0', 24), -.1, HC + .036, .49, g); pose(cyl(.03, .03, .003, '#ffe9b8', 20), -.1, HC + .073, .49, g); const fl = pose(boule(.011, flamme, 1, 1.9, 1), -.1, HC + .098, .49, g); fl.castShadow = false;

  let u = 0, cible = 0, eclat = 0;
  return {
    ouvrir() { cible = 1; }, fermer() { cible = 0; }, get ouvert() { return cible === 1; },
    eclairer(m, neuf, temps) { flamme.emissiveIntensity = .5 + .7 * m; eclat = neuf ? (doux ? .06 : .04 + .04 * Math.sin(temps * 3.2)) : 0; },
    // une lettre attend d'être ouverte : le tiroir s'entrouvre et respire
    animer(dt) { u += ((cible || (eclat ? .22 + eclat * 2 : 0)) - u) * (doux ? 1 : 1 - Math.exp(-dt * 7)); c.position.x = -u * .27; }
  };
}

// Le bijou, dessiné d'après sa photo.
export function bijou({ pose, groupe, touche }, L) {
  const g = groupe(L - .3, HC, Z + .02, 'bijou'); g.rotation.y = -Math.PI / 2 + .42; g.scale.setScalar(1.28);
  pose(cyl(.085, .1, .025, LAITON, 32), 0, .013, 0, g); pose(cyl(.02, .025, .05, LAITON, 16), 0, .045, 0, g);
  const epaules = oeuf(0, .15, -.005, .165, .1, .078), poitrine = oeuf(0, .12, .015, .11, .075, .075), cou = boudin([[0, .18, -.008, .066], [0, .26, -.014, .05], [0, .325, -.016, .05]], 12);
  const f = (x, y, z) => Math.max(fondre(fondre(epaules(x, y, z), poitrine(x, y, z), .04), cou(x, y, z), .07), y - .335), clair = new THREE.Color('#7d4a86'), sombre = new THREE.Color('#5c2f66');
  const b = pose(sculpter(f, [-.2, .03, -.11], [.2, .36, .12], .0105, (x, y, z, c) => c.copy(sombre).lerp(clair, THREE.MathUtils.clamp(.5 + z * 5 + (y - .15) * 1.2, 0, 1))), 0, 0, 0, g); b.material.roughness = 1; pose(cyl(.046, .05, .012, LAITON, 28), 0, .337, -.016, g);
  // la peau du buste, vue de face ; sur le côté du cou, la chaîne passe derrière
  const devant = (x, y) => { let z = .14; for (let i = 0; i < 60 && z > -.02; i++) { const d = f(x, y, z); if (d < .0004) break; z -= d * .75; } return Math.max(z, -.02); };
  const OR = new THREE.MeshStandardMaterial({ color: '#e8bb55', roughness: .25, metalness: .55 }), BAS = .142;
  for (const s of [-1, 1]) { const pts = Array.from({ length: 22 }, (_, i) => { const u = i / 21, x = s * (.008 + .049 * u ** 1.05), y = BAS + .012 + .122 * u ** .95; return new THREE.Vector3(x, y, devant(x, y) + .0035); }); pose(mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .0026, 6), OR), 0, 0, 0, g); }
  const p = groupe(0, BAS, devant(0, BAS) + .006, null, g); p.rotation.x = .1; const pierre = new THREE.MeshStandardMaterial({ color: '#46cbdc', roughness: .12, metalness: .1, emissive: '#2ab4cc', emissiveIntensity: .25 }), pale = new THREE.MeshStandardMaterial({ color: '#c9f6f2', roughness: .2, emissive: '#9fe8e6', emissiveIntensity: .25 });
  const fond = pose(cyl(.0235, .0235, .005, OR, 32), 0, 0, 0, p); fond.rotation.x = Math.PI / 2; pose(boule(.0135, pierre, 1, 1, .6), 0, 0, .004, p); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; pose(boule(.0047, pale), Math.cos(a) * .0197, Math.sin(a) * .0197, .004, p); }
  touche(g, .4, .42, .3, 0, .2, 0);
  let t = 9; return { briller() { t = 0; }, animer(dt, temps) { t += dt; const u = Math.max(0, 1 - t / 1.4); pierre.emissiveIntensity = .25 + u * 1.5 + (doux ? 0 : .12 * Math.sin(temps * 1.4)); pale.emissiveIntensity = .25 + u * .9; } };
}
