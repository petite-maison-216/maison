// Salle de jeu : le grand bureau à deux places. À gauche la tour et le grand écran, à droite le PC portable.
import { THREE, toile, boite, cyl, boule, mail, semis, pave, formeCoeur } from '../../outils.js';
import { ecran } from './ecrans.js';

const TOUR = '#fff6e6';                                // la couleur de la tour : à changer ici
const NOIR = '#2f2745', BOIS = '#d99a5b', H = .78;     // H : hauteur du plateau
const lueur = c => new THREE.MeshBasicMaterial({ color: c });

export function bureau(a) {
  const { pose, groupe, touche, contact } = a, X = 4.35, Z = .52, b = groupe(X, 0, Z);
  contact(X, .6, 3.6, 1.4);

  // ---------- plateau, tiroirs, pieds ----------
  pose(boite(3.1, .06, .84, BOIS, .02), 0, H - .03, 0, b); pose(boite(3.02, .1, .03, '#b87238', .01), 0, H - .11, -.36, b);
  pose(boite(.52, .68, .72, '#fff0d8', .02), -1.24, .36, -.02, b); for (let i = 0; i < 3; i++) { pose(boite(.46, .19, .03, ['#ee7a94', '#f2b632', '#4a9fa3'][i], .015), -1.24, .15 + i * .215, .35, b); pose(boule(.022, '#fff6e6'), -1.24, .15 + i * .215, .38, b); }
  for (const z of [-.34, .34]) pose(boite(.07, H - .06, .07, '#a5642f', .015), 1.48, (H - .06) / 2, z, b); pose(boite(.05, .05, .62, '#a5642f', .015), 1.48, .12, 0, b);

  // un ruban lumineux derrière le bureau
  const halo = toile(256, 128, (g) => { const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, '#ff7ab400'); d.addColorStop(.82, '#ff7ab4cc'); d.addColorStop(1, '#c98bff'); g.fillStyle = d; g.fillRect(0, 0, 256, 128); g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 256, 0); e.addColorStop(0, '#0000'); e.addColorStop(.3, '#000'); e.addColorStop(.66, '#000'); e.addColorStop(1, '#0000'); g.fillStyle = e; g.fillRect(0, 0, 256, 128); });
  const ruban = new THREE.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); pose(new THREE.Mesh(new THREE.PlaneGeometry(3.8, .75), ruban), 0, 1.16, -Z + .055, b);

  // ---------- la tour ----------
  const t = groupe(-1.36, H, -.06, null, b); const verre = toile(256, 256, (g) => {
    g.fillStyle = '#241b46'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#332860'; g.fillRect(70, 24, 160, 208); g.strokeStyle = '#4d3f85'; g.lineWidth = 5; for (const [x, y] of [[90, 210], [120, 218], [200, 210]]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, y); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = ['#ff7ab4', '#b98bff', '#6fd6e0', '#ffd166'][i]; g.fillRect(186 + i * 11, 48, 7, 74); }
    g.fillStyle = '#17112f'; g.fillRect(56, 150, 176, 40); g.fillStyle = '#ff7ab4'; g.fillRect(56, 150, 176, 6); g.fillStyle = '#b98bff'; g.fillRect(74, 166, 60, 8);
    const rond = (x, y, r) => { const d = g.createConicGradient(0, x, y);['#ff7ab4', '#b98bff', '#6fd6e0', '#ffd166', '#ff7ab4'].forEach((c, i) => d.addColorStop(i / 4, c)); g.strokeStyle = d; g.lineWidth = 9; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = '#4d3f85'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 9, i * .9, i * .9 + .5); g.fill(); } g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(x, y, r * .22, 0, 7); g.fill(); }; rond(136, 86, 36); rond(34, 66, 25); rond(34, 128, 25); rond(34, 190, 25);
  });
  pose(boite(.26, .54, .52, TOUR, .025), 0, .29, 0, t); const cadreV = pose(boite(.012, .48, .46, NOIR, .005), -.129, .29, 0, t); cadreV.castShadow = false;
  const vit = new THREE.MeshBasicMaterial({ map: verre }), pv = pose(new THREE.Mesh(new THREE.PlaneGeometry(.44, .46), vit), -.137, .29, 0, t); pv.rotation.y = -Math.PI / 2;
  pose(boite(.2, .48, .012, NOIR, .02), 0, .29, .259, t); const anneaux = [0, 1, 2].map(i => { const m = lueur('#ff7ab4'); pose(new THREE.Mesh(new THREE.TorusGeometry(.062, .009, 8, 32), m), 0, .14 + i * .15, .268, t); const ailes = pose(new THREE.Mesh(new THREE.CircleGeometry(.052, 5), lueur('#5b4a94')), 0, .14 + i * .15, .267, t); ailes.userData.mobile = true; return { m, ailes }; });
  for (const [x, z] of [[-.09, -.2], [.09, -.2], [-.09, .2], [.09, .2]]) pose(cyl(.02, .02, .03, NOIR, 10), x, .012, z, t); pose(boule(.012, '#ffd166'), .08, .565, .2, t);

  // ---------- le grand écran ----------
  const ec = groupe(-.5, H, -.14, 'ecran', b); ec.rotation.y = .05; const image = ecran(1024, 576), LE = 1, HE = .5625, dalleE = new THREE.MeshBasicMaterial({ map: image.texture });
  pose(boite(.42, .018, .24, NOIR, .009), 0, .01, .02, ec); pose(boite(.06, .26, .04, NOIR, .012), 0, .13, -.03, ec);
  pose(boite(LE + .04, HE + .05, .045, NOIR, .018), 0, .47, 0, ec); pose(new THREE.Mesh(new THREE.PlaneGeometry(LE, HE), dalleE), 0, .475, .0245, ec);
  touche(ec, 1.1, .8, .2, 0, .42, .04);

  // clavier : toutes les touches d'un coup. l : largeur, n : colonnes
  const clavier = (x, z, l, n, corps, tons, parent, y = 0) => { const g = groupe(x, y, z, null, parent), p = l / n, d = p * 4 + .03; pose(boite(l + .03, .022, d, corps, .01), 0, .011, 0, g);
    const k = []; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) k.push({ x: (i - (n - 1) / 2) * p, y: .025, z: (j - 1.5) * p, c: tons[(i * 3 + j * 5) % 11 === 0 ? 1 : (i + j) % 13 === 0 ? 2 : 0] }); const s = semis(pave(p * .82, .014, p * .82, .004), k); s.castShadow = false; pose(s, 0, 0, 0, g); return g; };
  const tapis = (x, l, c, bord) => { pose(boite(l + .02, .008, .36, bord, .004), x, H + .004, .2, b); pose(boite(l, .01, .34, c, .004), x, H + .006, .2, b); };
  const souris = (x, z, c) => { const s = pose(boule(.034, c, .8, .62, 1.25), x, H + .026, z, b); return s; };
  tapis(-.42, .98, '#24808a', '#7fd0d2'); clavier(-.55, .2, .54, 15, NOIR, ['#4a3f6e', '#ee7a94', '#f2b632'], b, H + .01); souris(-.08, .21, NOIR);
  tapis(.93, .3, '#f7b1bf', '#fff0d8'); souris(.93, .21, '#fff6e6');

  // ---------- son PC portable, juste à côté ----------
  const po = groupe(.52, H, .1, 'portable', b); po.rotation.y = -.1; const CORPS = '#e4def0', image2 = ecran(640, 400, { elle: true });
  pose(boite(.5, .024, .34, CORPS, .012), 0, .018, .02, po); clavier(0, -.015, .42, 13, '#cfc6e2', ['#fff8ec', '#ee7a94', '#f7b1bf'], po, .012); pose(boite(.15, .004, .09, '#cfc6e2', .002), 0, .031, .13, po);
  const rabat = groupe(0, .03, -.15, null, po); rabat.rotation.x = -.24; pose(boite(.5, .335, .018, CORPS, .012), 0, .17, 0, rabat); pose(boite(.47, .305, .004, NOIR, .002), 0, .17, .009, rabat); const dalleP = new THREE.MeshBasicMaterial({ map: image2.texture }); pose(new THREE.Mesh(new THREE.PlaneGeometry(.45, .281), dalleP), 0, .172, .0125, rabat);
  touche(po, .56, .42, .46, 0, .18, 0);

  // ---------- casques ----------
  const casque = (x, y, z, ry, c, mousse, parent, couche) => { const g = groupe(x, y, z, null, parent); g.rotation.set(couche ? -1.25 : 0, ry, 0); const arc = pose(mail(new THREE.TorusGeometry(.098, .016, 10, 28, Math.PI), c), 0, .02, 0, g); arc.scale.set(1, 1.12, 1.3); for (const s of [-1, 1]) { const o = pose(cyl(.052, .052, .036, c, 22), s * .1, .005, 0, g); o.rotation.z = Math.PI / 2; const m = pose(cyl(.044, .048, .03, mousse, 22), s * .078, .005, 0, g); m.rotation.z = Math.PI / 2; } const br = pose(cyl(.006, .006, .1, NOIR, 8), -.085, -.045, .045, g); br.rotation.set(.9, 0, -.5); return g; };
  pose(cyl(.055, .06, .014, NOIR, 20), .2, H + .007, -.22, b); pose(cyl(.01, .01, .27, NOIR, 10), .2, H + .14, -.22, b); casque(.2, H + .165, -.22, .35, '#24808a', '#1c5d64', b); casque(1.27, H + .05, -.05, -.5, '#ee7a94', '#fff0d8', b, true);

  // ---------- la canette, entre les deux ----------
  const can = groupe(.13, H, .2, 'canette', b), deco = toile(256, 128, (g) => { g.fillStyle = '#ff8f3d'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffd166'; for (const x of [0, 128]) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 64, 40); g.lineTo(x + 128, 128); g.fill(); } g.fillStyle = '#fff8ec'; for (const x of [64, 192]) { g.beginPath(); for (let i = 0; i < 10; i++) { const u = i * Math.PI / 5, r = i % 2 ? 12 : 28; g.lineTo(x + Math.sin(u) * r, 62 - Math.cos(u) * r); } g.fill(); } });
  pose(mail(new THREE.CylinderGeometry(.043, .043, .13, 28, 1, true), new THREE.MeshStandardMaterial({ map: deco, roughness: .35, metalness: .15 })), 0, .076, 0, can); pose(cyl(.036, .043, .014, '#d9d5e6', 28), 0, .148, 0, can); pose(cyl(.043, .036, .012, '#d9d5e6', 28), 0, .006, 0, can); pose(boite(.018, .004, .032, '#b9b3cc', .002), 0, .157, .006, can);
  touche(can, .17, .26, .17, 0, .1, 0);

  // une petite plante, des carnets
  pose(cyl(.055, .042, .09, '#ee7a94', 20), 1.36, H + .045, -.24, b); for (let i = 0; i < 8; i++) { const r = i * 2.4, f = pose(boule(.04, i % 2 ? '#5fae58' : '#83bd62', .5, 1.5, .3), 1.36 + Math.cos(r) * .03, H + .13 + (i % 3) * .02, -.24 + Math.sin(r) * .03, b); f.rotation.set(Math.sin(r) * .7, -r, -Math.cos(r) * .7); }

  // ---------- le néon : une manette et son cœur ----------
  const ne = groupe(X - .52, 1.98, .05), courbe = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', .5), 90, .017, 8, true), nRose = lueur('#ff8fc0'), nJaune = lueur('#ffd166'), nBleu = lueur('#8fe9f0');
  pose(new THREE.Mesh(courbe([[-.28, .17], [0, .15], [.28, .17], [.42, .06], [.47, -.14], [.41, -.22], [.31, -.18], [.2, -.08], [0, -.07], [-.2, -.08], [-.31, -.18], [-.41, -.22], [-.47, -.14], [-.42, .06]]), nBleu), 0, 0, 0, ne);
  pose(new THREE.Mesh(courbe([[0, .035], [.045, .075], [.085, .06], [.085, .015], [0, -.055], [-.085, .015], [-.085, .06], [-.045, .075]].map(([x, y]) => [x * .9, y * .9 + .035])), nRose), 0, 0, 0, ne);
  for (const [w, h] of [[.12, .03], [.03, .12]]) pose(new THREE.Mesh(boite(w, h, .03, '#fff', .014).geometry, nJaune), -.26, .05, 0, ne); for (const [x, y] of [[.26, .1], [.26, 0], [.21, .05], [.31, .05]]) pose(new THREE.Mesh(new THREE.SphereGeometry(.02, 12, 10), nRose), x, y, 0, ne);
  const auraT = toile(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, '#c58bffaa'); d.addColorStop(1, '#c58bff00'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }), aura = new THREE.MeshBasicMaterial({ map: auraT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); pose(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), aura), 0, 0, -.035, ne);

  const teinte = new THREE.Color();
  return {
    centre: [X - .5, H + .62, Z],
    // etat : ce qu'affichent les deux écrans ; appel : 1 quand ils clignotent doucement pour qu'on les touche
    montrer(etat) { image.montrer(etat); image2.montrer(etat); },
    eclairer(m, veille, appel) {
      const v = .55 + .45 * veille, n = (.8 + .3 * m) * v; dalleE.color.setScalar(n * (1 + appel * .35)); dalleP.color.copy(dalleE.color); vit.color.setScalar(n);
      ruban.opacity = (.18 + .72 * m) * veille; aura.opacity = (.12 + .5 * m) * veille; for (const x of [nRose, nJaune, nBleu]) x.color.set(x === nRose ? '#ff8fc0' : x === nJaune ? '#ffd166' : '#8fe9f0').multiplyScalar(.82 + .18 * m);
    },
    animer(dt, temps, immobile) { anneaux.forEach(({ m, ailes }, i) => { m.color.copy(teinte.setHSL(((immobile ? 0 : temps * .04) + .88 + i * .09) % 1, .9, .7)); if (!immobile) ailes.rotation.z -= dt * 7; }); }
  };
}

// ---------- les deux chaises ----------
export function chaises({ pose, groupe, contact }) {
  const chaise = (x, z, ry, c, c2, corps) => {
    const g = groupe(x, 0, z, 'chaise'); g.rotation.y = ry; contact(x, z, 1, 1);
    for (let i = 0; i < 5; i++) { const r = i * 1.2566 + .3, p = pose(boite(.3, .035, .05, corps, .015), Math.cos(r) * .16, .075, Math.sin(r) * .16, g); p.rotation.y = -r; pose(boule(.034, corps), Math.cos(r) * .3, .036, Math.sin(r) * .3, g); }
    pose(cyl(.03, .03, .34, '#b9b3cc', 14), 0, .24, 0, g); pose(boite(.54, .13, .54, c, .055), 0, .46, 0, g); for (const s of [-1, 1]) pose(boite(.1, .1, .5, c2, .045), s * .235, .515, .01, g);
    // le dossier est du côté opposé au bureau
    const d = groupe(0, .5, .25, null, g); d.rotation.x = .16; pose(boite(.48, .78, .12, c, .055), 0, .42, 0, d); for (const s of [-1, 1]) pose(boite(.09, .6, .15, c2, .04), s * .225, .38, -.02, d); pose(boite(.32, .16, .07, c2, .035), 0, .68, -.08, d); pose(boite(.3, .15, .06, c2, .03), 0, .18, -.08, d);
    const co = mail(new THREE.ShapeGeometry(formeCoeur()), '#fff0d8'); co.scale.setScalar(2.1); pose(co, 0, .5, .062, d);
    for (const s of [-1, 1]) { pose(boite(.04, .2, .05, corps, .012), s * .31, .57, .05, g); pose(boite(.075, .035, .28, corps, .015), s * .31, .68, .02, g); }
    return g;
  };
  chaise(3.95, 1.42, .5, '#24808a', '#2f929b', '#2f2745'); chaise(5.15, 1.5, -.32, '#ee7a94', '#f7b1bf', '#fff6e6');
}
