// La maison vue en entier : le toit, le jardin, et les pièces encore dans le noir.
import { THREE, atelier, boite, cyl, boule, mail, semis, toile, doux } from './outils.js';
import { PLAN, H, P, E, LARGEUR, PENTE, MURET, CX, SOL_TOIT, FAITE, CHEMINEE, TUILES } from './plan.js';

// Une teinte de nuit par pièce : on devine sa couleur, pas son contenu.
const TEINTES = { cuisine: '#3a6b56', chambre: '#8a4868', palier: '#6b4d85', bain: '#38658a', jeu: '#4b4a94' };

export function creerMaison(scene, ouvertes) {
  const racine = new THREE.Group(); scene.add(racine);
  const a = atelier(racine, 77), { pose, groupe } = a;
  const jardin = creerJardin(a);
  const maison = groupe(0, 0, 0);

  // ---------- pièces dans le noir ----------
  const noirs = [], ciels = [];
  const noir = (c, f = 1, o = {}) => { const m = new THREE.MeshBasicMaterial({ ...o }); noirs.push({ m, c: new THREE.Color(c).multiplyScalar(f) }); return m; };
  const voile = toile(128, 128, (g) => { const d = g.createRadialGradient(64, 84, 10, 64, 70, 96); d.addColorStop(0, '#ffffff'); d.addColorStop(1, '#8c8c8c'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const plan = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  const vitre = () => { const m = new THREE.MeshBasicMaterial(); ciels.push(m); return m; };

  function pieceNoire(id) {
    const { x, y, l } = PLAN[id], t = TEINTES[id], g = groupe(x, y, 0, null, maison), sousToit = id === 'jeu';
    pose(boite(l + .3, .3, P + .3, '#fff1dc', .04), l / 2, -.155, P / 2, g);
    const s = plan(l, P, noir(t, .62)); s.rotation.x = -Math.PI / 2; pose(s, l / 2, .001, P / 2, g);
    if (!sousToit) {
      pose(mail(new THREE.BoxGeometry(l + E, H, E), '#fff1dc'), (l + E) / 2, H / 2, -E / 2, g); pose(mail(new THREE.BoxGeometry(E, H, P), '#fff1dc'), l + E / 2, H / 2, P / 2, g);
      pose(plan(l, H, noir(t, 1, { map: voile })), l / 2, H / 2, .003, g);
      const c = plan(P, H, noir(t, .8, { map: voile })); c.rotation.y = -Math.PI / 2; pose(c, l - .003, H / 2, P / 2, g);
    }
    // silhouettes : dessus un peu plus clair que les côtés
    const devant = noir(t, .4), dessus = noir(t, .5), flanc = noir(t, .33), faces = [flanc, flanc, dessus, flanc, devant, devant];
    const bloc = (w, h, d, bx, by, bz) => pose(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), faces), bx, by + h / 2, bz, g);
    const rond = (r1, r2, h, bx, by, bz) => pose(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), [devant, dessus, devant]), bx, by + h / 2, bz, g);
    const bulle = (r, bx, by, bz, sy = 1) => { const m = pose(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), devant), bx, by, bz, g); m.scale.y = sy; return m; };
    const fenetre = (w, h, bx, by) => { pose(plan(w + .16, h + .16, noir(t, .4)), bx, by, .02, g); pose(plan(w, h, vitre()), bx, by, .03, g); pose(plan(.05, h, noir(t, .4)), bx, by, .04, g); pose(plan(w, .05, noir(t, .4)), bx, by + h * .12, .04, g); };
    return { g, l, t, bloc, rond, bulle, fenetre, dessus, devant };
  }

  const dessins = {
    chambre({ bloc, rond, bulle, fenetre }) {
      fenetre(.95, 1.15, 1, 1.85);
      bloc(2, 1.05, .1, 3, 0, .06); bloc(1.9, .42, 2, 3, 0, 1.1); for (const x of [2.55, 3.45]) bloc(.7, .16, .4, x, .42, .4);
      bloc(.5, .5, .45, 1.72, 0, .3); rond(.1, .17, .22, 1.72, .72, .3); rond(.02, .02, .24, 1.72, .5, .3);
      bloc(.5, 1.95, 1.2, 4.7, 0, 2.4); bulle(.09, 4.7, 2.03, 2.1);
    },
    palier({ bloc, rond, bulle, fenetre }) {
      fenetre(.7, .95, 1.7, 1.85);
      bloc(.06, 2.05, .95, 3.36, 0, 2.6);
      rond(.16, .12, .3, .5, 0, .5); for (const [x, y, s] of [[.5, .62, 1.3], [.36, .5, 1], [.64, .52, 1]]) bulle(.16, x, y, .5, s);
      for (let i = 0; i < 8; i++) bloc(.04, .8, .04, 1.5 + i * .24, 0, 1.2); bloc(1.9, .06, .08, 2.35, .8, 1.2);
    },
    bain({ bloc, rond, fenetre, g, devant }) {
      fenetre(.7, .7, 3.3, 2.1);
      const b = rond(.95, .8, .55, 1.5, .08, 1.1); b.scale.z = .48; for (const x of [.9, 2.1]) rond(.05, .03, .1, x, 0, 1.1);
      rond(.02, .02, 1, .75, .55, .55); rond(.12, .12, .03, .9, 1.55, .6);
      bloc(.55, .8, .9, 4.1, 0, 2); rond(.2, .14, .14, 4.05, .8, 2);
      const m = pose(new THREE.Mesh(new THREE.CircleGeometry(.36, 32), devant), 4.38, 1.75, 2, g); m.rotation.y = -Math.PI / 2;
    },
    cuisine({ bloc, rond, bulle, fenetre }) {
      fenetre(1, .8, 1.75, 1.95);
      bloc(2.7, .88, .6, 1.75, 0, .32); bloc(2.76, .06, .66, 1.75, .88, .34);
      bloc(.78, 1.9, .7, 3.65, 0, .37);
      rond(.14, .12, .18, .8, .94, .35); rond(.02, .02, .3, 1.75, .94, .16);
      bloc(.4, .05, 1.5, 4.18, 1.6, 2.4); for (const z of [1.95, 2.3, 2.75]) rond(.09, .07, .2, 4.18, 1.65, z);
      rond(.62, .62, .05, 2, .72, 2.7); rond(.06, .1, .72, 2, 0, 2.7); for (const x of [1.05, 2.95]) { rond(.2, .2, .05, x, .45, 2.8); rond(.03, .03, .45, x, 0, 2.8); } bulle(.13, 2, .87, 2.7, .7);
    },
    jeu({ bloc, rond, bulle }) {
      bloc(2.6, .07, .85, 3.4, .74, .5); for (const x of [2.2, 4.6]) bloc(.07, .74, .75, x, 0, .5);
      bloc(.6, .5, .6, 3.4, 0, 1.25); bloc(.6, .75, .1, 3.4, .5, 1.55);
      bloc(1.9, .4, .9, 9.6, 0, .75); bloc(1.9, .5, .25, 9.6, .4, .4);
      bulle(.42, 7, .26, 2.6, .68); bulle(.36, 7.85, .22, 3, .68);
      bloc(1.1, 1.5, .4, 11.4, 0, .3); rond(.3, .3, .5, 1.1, 0, 2.6);
    }
  };
  for (const id of Object.keys(TEINTES)) if (!ouvertes.includes(id)) {
    const p = pieceNoire(id); dessins[id](p);
    if (id === 'jeu') combles(p);
  }

  // ---------- sous le toit ----------
  function combles({ g, t }) {
    const f = new THREE.Shape([[0, 0], [LARGEUR, 0], [LARGEUR, MURET], [CX, FAITE - SOL_TOIT], [0, MURET]].map(p => new THREE.Vector2(...p)));
    pose(mail(new THREE.ExtrudeGeometry(f, { depth: E, bevelEnabled: false }), '#fff1dc'), 0, 0, -E, g);
    const ge = new THREE.ShapeGeometry(f), uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / LARGEUR, uv.getY(i) / (FAITE - SOL_TOIT));
    pose(new THREE.Mesh(ge, noir(t, 1, { map: voile })), 0, 0, .003, g);
    const jeu = E * Math.tan(PENTE) + .03, petit = new THREE.BoxGeometry(E, MURET, P), pp = petit.attributes.position; for (let i = 0; i < pp.count; i++) if (pp.getY(i) > 0) pp.setY(i, MURET / 2 + (pp.getX(i) < 0 ? jeu : .03));   // le haut du petit mur suit le toit
    pose(mail(petit, '#fff1dc'), LARGEUR - E / 2, MURET / 2, P / 2, g);
    const m = plan(P, MURET + jeu, noir(t, .66)); m.rotation.y = -Math.PI / 2; pose(m, LARGEUR - E - .003, (MURET + jeu) / 2, P / 2, g);
    // œil-de-bœuf
    const o = groupe(CX, 2.65, .02, null, g); pose(new THREE.Mesh(new THREE.CircleGeometry(.62, 48), vitre()), 0, 0, .01, o);
    pose(mail(new THREE.TorusGeometry(.64, .07, 12, 48), '#fff6e6'), 0, 0, .02, o); pose(boite(1.24, .05, .05, '#fff6e6', .01), 0, 0, .03, o); pose(boite(.05, 1.24, .05, '#fff6e6', .01), 0, 0, .03, o);
  }

  // ---------- toit ----------
  const toit = groupe(0, 0, 0, null, maison), PT = P + .75, ZT = P / 2 + .1, LT = CX / Math.cos(PENTE) + .8;
  const dessous = ouvertes.includes('jeu') ? new THREE.MeshStandardMaterial({ color: '#fbe6cb', roughness: .95 }) : noir(TEINTES.jeu, .55);
  const festonGeo = new THREE.CylinderGeometry(.135, .135, .05, 20); festonGeo.rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const t = groupe(CX, FAITE, ZT, null, toit); t.rotation.z = -s * PENTE;
    pose(boite(LT, .14, PT - .1, '#fff1dc', .03), s * LT / 2, .07, 0, t);
    const sous = plan(LT, PT - .1, dessous); sous.rotation.x = Math.PI / 2; pose(sous, s * LT / 2, -.004, 0, t);
    const n = 14, pas = LT / n; for (let i = 0; i < n; i++) pose(boite(pas + .1, .1, PT, TUILES[(i * 2 + (s > 0 ? 1 : 0)) % 3], .045), s * (i + .5) * pas, .2, 0, t).rotation.z = s * .075;
    pose(boite(LT, .2, .07, '#fff6e6', .02), s * LT / 2, .03, PT / 2 - .02, t);
    pose(semis(festonGeo, Array.from({ length: 31 }, (_, i) => ({ x: s * (.2 + i * .272), y: -.07, z: 0, c: '#fff6e6' }))), 0, 0, PT / 2 - .03, t);
  }
  const fa = cyl(.17, .17, PT + .12, '#b93658', 24); fa.rotation.x = Math.PI / 2; pose(fa, CX, FAITE + .22, ZT, toit);

  // ---------- cheminée et fumée ----------
  const briques = toile(128, 256, (g) => { g.fillStyle = '#f0c9a8'; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 12; i++) for (let j = -1; j < 4; j++) { g.fillStyle = ['#d9795a', '#cf6b4c', '#e08a68'][(i * 3 + j * 2 + 5) % 3]; g.fillRect(j * 42 + (i % 2) * 21 + 2, i * 21.4 + 2, 38, 17.4); } });
  const CHX = CHEMINEE.x, CHY = FAITE - (CHX - CX) * Math.tan(PENTE);
  const fut = new THREE.BoxGeometry(.8, 1.8, .7), fp = fut.attributes.position; for (let i = 0; i < fp.count; i++) if (fp.getY(i) < 0) fp.setY(i, -.85 - fp.getX(i) * Math.tan(PENTE));   // le pied suit la pente
  pose(mail(fut, new THREE.MeshStandardMaterial({ map: briques, roughness: .9 })), CHX, CHY + .95, 1.6, toit);
  pose(boite(1, .16, .9, '#fff1dc', .04), CHX, CHY + 1.85, 1.6, toit); for (const x of [-.2, .2]) pose(cyl(.12, .14, .26, '#c9603f', 20), CHX + x, CHY + 2.04, 1.6, toit);
  const fumee = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 14), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); pose(m, 0, 0, 0, toit); m.userData.d = i / 5; return m; });

  // La maison ne fait pas d'ombre dans ses propres pièces : elles restent claires, comme de près.
  maison.traverse(o => { o.castShadow = false; });

  const jour = new THREE.Color('#bfe9f2'), nuit = new THREE.Color('#4a43a0');
  return {
    groupe: racine,
    // quand on entre sous les combles, le toit se soulève comme un couvercle. u : 0 posé, 1 levé
    soulever(u) { toit.position.y = u * 7; },
    eclairer(m, temps) {
      for (const n of noirs) n.m.color.copy(n.c).multiplyScalar(1 - .38 * m);
      for (const c of ciels) c.color.copy(jour).lerp(nuit, m);
      for (const f of fumee) { const u = doux ? f.userData.d : (temps * .11 + f.userData.d) % 1; f.position.set(CHX + .2 + Math.sin(u * 5 + f.userData.d * 9) * .16 + u * .5, CHY + 2.2 + u * 1.7, 1.6); f.scale.setScalar(.45 + u * 1.5); f.material.opacity = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (.6 - .3 * m); }
      jardin.eclairer(m);
    }
  };
}

// ---------- le jardin ----------
function creerJardin({ pose, groupe, contact, alea }) {
  const g = groupe(0, 0, 0), SOL = -.3;
  const ile = (w, d, r, h, c, y) => {
    const f = new THREE.Shape(), x = w / 2, z = d / 2; f.moveTo(-x + r, -z); f.lineTo(x - r, -z); f.quadraticCurveTo(x, -z, x, -z + r); f.lineTo(x, z - r); f.quadraticCurveTo(x, z, x - r, z); f.lineTo(-x + r, z); f.quadraticCurveTo(-x, z, -x, z - r); f.lineTo(-x, -z + r); f.quadraticCurveTo(-x, -z, -x + r, -z);
    const m = mail(new THREE.ExtrudeGeometry(f, { depth: h - .1, bevelThickness: .05, bevelSize: .06, bevelSegments: 3, curveSegments: 20 }), c); m.rotation.x = -Math.PI / 2; return pose(m, CX, y - h + .05, 3.45, g);
  };
  ile(18.6, 9.2, 2.6, .16, '#8fbf6a', SOL); ile(18, 8.6, 2.5, .34, '#c98a56', SOL - .15);
  contact(CX, 2.3, 17, 8, SOL + .012, .5);

  // allée de pas japonais, depuis la marche de l'entrée
  for (let i = 0; i < 4; i++) { const p = pose(cyl(.36 - (i % 2) * .05, .38 - (i % 2) * .05, .05, i % 2 ? '#fbe6cb' : '#f3d9b8', 28), 6.85 + Math.sin(i * 1.9) * .12, SOL + .02, 6 + i * .55, g); p.scale.z = .62; }

  // barrière
  const pieux = [], lattes = []; const rang = (x0, x1, z) => { for (let x = x0; x <= x1 + .01; x += .27) pieux.push({ x, y: SOL + .27, z, c: '#fff8ec' }); for (const y of [.18, .38]) lattes.push([(x0 + x1) / 2, SOL + y, z, x1 - x0 + .12]); };
  rang(-.9, 5.7, 7.72); rang(8.1, 14.2, 7.72);
  const pieu = new THREE.Shape([[-.055, -.27], [.055, -.27], [.055, .2], [0, .29], [-.055, .2]].map(p => new THREE.Vector2(...p)));
  pose(semis(new THREE.ExtrudeGeometry(pieu, { depth: .035, bevelEnabled: false }), pieux), 0, 0, 0, g); for (const [x, y, z, l] of lattes) pose(boite(l, .055, .03, '#fff8ec', .01), x, y, z - .02, g);

  // arbres et buissons
  const arbre = (x, z, h, tons) => { const t = groupe(x, SOL, z, null, g); pose(cyl(.1, .16, h * .5, '#a5642f', 14), 0, h * .25, 0, t); [[0, .78, 0, .3], [-.2, .6, .08, .23], [.2, .62, .05, .24], [.02, .56, .2, .22], [.05, .96, -.02, .19]].forEach(([bx, by, bz, r], i) => pose(boule(r * h, tons[i % tons.length]), bx * h, by * h, bz * h, t)); };
  arbre(-1.75, .3, 3.3, ['#6fae57', '#83bd62', '#5f9e4c']); arbre(15.35, .9, 4, ['#f08fa4', '#ee7a94', '#f7b1bf']); arbre(14.9, 4.6, 2.1, ['#83bd62', '#6fae57']);
  const buisson = (x, z, r, c) => { for (const [dx, dz, k] of [[0, 0, 1], [-.8, .1, .75], [.85, .05, .7]]) pose(boule(r * k, c, 1, .85, 1), x + dx * r, SOL + r * k * .6, z + dz * r, g); };
  buisson(-.9, 5.4, .36, '#5f9e4c'); buisson(.6, 5.3, .27, '#76b45c'); buisson(4.4, 5.35, .25, '#5f9e4c'); buisson(9.7, 5.35, .28, '#76b45c'); buisson(12.4, 5.3, .33, '#5f9e4c'); buisson(13.9, 6.3, .3, '#83bd62');

  // fleurs
  const tiges = [], coeurs = [], petales = [], tons = ['#ee7a94', '#f2b632', '#fff8ec', '#e2315f', '#ffb870', '#a98be0'];
  for (let i = 0; i < 90; i++) {
    const x = -2 + alea() * 17.2, z = 5.15 + alea() * 2.35, h = .13 + alea() * .13, c = tons[alea() * tons.length | 0]; if (Math.abs(x - 6.6) < 2.1) continue;
    tiges.push({ x, y: SOL + h / 2, z, s: h, c: '#5f9e4c' }); coeurs.push({ x, y: SOL + h + .012, z, c: c === '#f2b632' ? '#fff8ec' : '#f2b632' });
    for (let k = 0; k < 5; k++) petales.push({ x: x + Math.cos(k * 1.2566) * .045, y: SOL + h, z: z + Math.sin(k * 1.2566) * .045, c });
  }
  pose(semis(new THREE.CylinderGeometry(.06, .06, 1, 5), tiges), 0, 0, 0, g); pose(semis(new THREE.SphereGeometry(.032, 10, 8), coeurs), 0, 0, 0, g); pose(semis(new THREE.SphereGeometry(.036, 10, 8), petales), 0, 0, 0, g);

  return { eclairer() {} };
}
