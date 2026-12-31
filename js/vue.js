// La caméra et les doigts. Deux niveaux : la maison entière, ou une pièce.
// Un « lieu » décrit comment le regarder :
//   but [x,y,z], l et h (largeur et hauteur à faire tenir à l'écran), az et el (angles), bornes, zoMax,
//   fov : ouverture de l'objectif (plus petit = plus plat, comme une maison de poupée vue de loin),
//   volume { x0, x1, y0, y1, z1 } : ce qui reste visible pendant qu'on y entre,
//   large : largeur de la pièce à l'écran, si elle peut déborder (le doigt la fait alors défiler).
import { THREE, borne, doux } from './outils.js';

const COTES = ['x0', 'x1', 'y0', 'y1', 'z1'];
const melange = (a, b, s) => a + (b - a) * s;
const adoucir = s => s < .5 ? 4 * s * s * s : 1 - (-2 * s + 2) ** 3 / 2;

export function creerVue({ rendu, camera, zone, lieux, depart, voisin, surTouche, surSurvol, pieceSous, surDepart, surArrivee, surFerme }) {
  let lieu = lieux[depart], trajet = null, apres = null, utile = 1, taille = null, nettete = 2;
  const e = { but: new THREE.Vector3(...lieu.but), az: lieu.az, el: lieu.el, l: lieu.l, h: lieu.h, fov: lieu.fov, zo: 1 };   // où on en est
  const butC = e.but.clone(), centre = e.but.clone(); let azC = e.az, elC = e.el, zoC = 1;                     // où on va
  const marge = { h: 0, b: 0 }, margeC = { h: 0, b: 0 }; let vu = 1;                                           // vu : largeur visible, en mètres

  // ---------- cadrage : on garde le sujet entre le titre et les boutons ----------
  function mesurer(net) {
    const r = zone.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (!taille || taille.w !== r.width || taille.h !== r.height) { taille = { w: r.width, h: r.height }; rendu.setPixelRatio(Math.min(devicePixelRatio, nettete)); rendu.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; net = true; }
    // écran large : le titre tient dans son coin, l'image peut monter à côté de lui
    margeC.h = r.width > r.height * 1.25 ? 22 : document.querySelector('header').offsetHeight; margeC.b = document.querySelector('nav').offsetHeight;
    zone.style.setProperty('--bas', margeC.b + 8 + 'px'); if (net) Object.assign(marge, margeC);
  }
  function placer() {
    if (!taille) return;
    camera.fov = e.fov; utile = Math.max(.4, (taille.h - marge.h - marge.b) / taille.h);
    const t = Math.tan(camera.fov * Math.PI / 360) * 2, recul = trajet?.recul ? 1 + trajet.recul * Math.sin(trajet.s * Math.PI) : 1;
    const d = Math.max(e.l / (t * camera.aspect), e.h / (t * utile)) / e.zo * recul; vu = d * t * camera.aspect;
    camera.near = Math.max(1, d - 45); camera.far = Math.max(80, d + 45);
    camera.setViewOffset(taille.w, taille.h, 0, (marge.b - marge.h) / 2, taille.w, taille.h);
    camera.position.set(e.but.x - Math.sin(e.az) * Math.cos(e.el) * d, e.but.y + Math.sin(e.el) * d, e.but.z + Math.cos(e.az) * Math.cos(e.el) * d); camera.lookAt(e.but);
  }
  // la barre grandit aussi toute seule, quand un point rouge fait passer un bouton à la ligne
  const veilleur = new ResizeObserver(() => mesurer()); veilleur.observe(zone); veilleur.observe(document.querySelector('nav'));
  // l'ordinateur peine : une image un peu moins fine, mais qui reste fluide
  function alleger() { const n = Math.min(devicePixelRatio, nettete); if (n <= 1) return; nettete = Math.max(1, n - .35); taille = null; mesurer(); }

  // ---------- la « boîte » qui se referme sur la pièce où l'on entre ----------
  const plans = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1]].map(n => new THREE.Plane(new THREE.Vector3(...n), 0));
  function decouper(v) { plans[0].constant = -v.x0; plans[1].constant = v.x1; plans[2].constant = -v.y0; plans[3].constant = v.y1; plans[4].constant = v.z1; }

  // ---------- changer de lieu ----------
  function aller(id) {
    if (trajet) { apres = id; return false; }   // demandé en chemin : on repart dès qu'on arrive
    if (id === lieu.id || !lieux[id]) return false;
    const de = lieu, vers = lieux[id]; lieu = vers;
    trajet = { t: 0, s: 0, duree: doux ? .01 : de.id === 'maison' || vers.id === 'maison' ? 1.35 : 1.05, recul: de.id === 'maison' || vers.id === 'maison' ? 0 : .12, de, vers, d: { ...e, but: e.but.clone() } };
    centre.set(...vers.but); butC.copy(centre); azC = vers.az; elC = vers.el; zoC = 1; pousse = 0; retrait = 1; verrou = doigts.size > 0;
    document.body.classList.remove('pres');
    decouper(de.volume); rendu.clippingPlanes = plans; surDepart(de, vers); mesurer();
    return true;
  }
  function voyager(dt) {
    const { de, vers, d } = trajet; trajet.t += dt / trajet.duree; const s = trajet.s = adoucir(Math.min(1, trajet.t));
    e.l = d.l * (vers.l / d.l) ** s; e.h = d.h * (vers.h / d.h) ** s; e.zo = d.zo ** (1 - s);
    // le point visé avance au rythme du zoom, pour que la pièce arrive droit sur nous
    const g0 = d.l / d.zo, g1 = vers.l, g = e.l / e.zo, f = Math.abs(g0 - g1) < g1 * .3 ? s : (g0 - g) / (g0 - g1);
    e.but.lerpVectors(d.but, centre, f); e.az = melange(d.az, vers.az, s); e.el = melange(d.el, vers.el, s); e.fov = melange(d.fov, vers.fov, s);
    // les étages du dessus s'effacent en premier quand on entre, et reviennent en dernier quand on sort
    const sh = vers.id === 'maison' ? 1 - Math.min(1, (1 - s) * 1.9) : de.id === 'maison' ? Math.min(1, s * 1.9) : s;
    const v = {}; for (const c of COTES) v[c] = melange(de.volume[c], vers.volume[c], c === 'y1' ? sh : s); decouper(v);
    if (trajet.t >= 1) { trajet = null; rendu.clippingPlanes = []; surArrivee(vers); if (apres) { const id = apres; apres = null; aller(id); } }
  }

  // ---------- doigts et souris ----------
  const toileEl = rendu.domElement, doigts = new Map(); let bouge = 0, ecart = 0, pousse = 0, verrou = false, retrait = 1, dernier = 0;
  const rayon = new THREE.Raycaster(), pt = new THREE.Vector2();
  const vers = (x, y) => { const r = toileEl.getBoundingClientRect(); pt.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); rayon.setFromCamera(pt, camera); return rayon; };

  toileEl.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') { if (ev.button) return; toileEl.style.cursor = 'grabbing'; } toileEl.setPointerCapture(ev.pointerId); doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); if (doigts.size === 1) { bouge = 0; pousse = 0; verrou = !!trajet; } ecart = 0; retrait = 1; });
  toileEl.addEventListener('pointermove', ev => {
    const a = doigts.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); bouge += Math.abs(dx) + Math.abs(dy);
    if (verrou || trajet) return;
    if (doigts.size === 1) {
      const v = azC + dx * (lieu.large ? .003 : .005), b = borne(v, ...lieu.azs); elC = borne(elC + dy * .004, ...lieu.els); azC = b;
      // une pièce plus large que l'écran : le doigt la fait aussi défiler
      if (lieu.large) { const c = Math.cos(e.az), demi = Math.max(0, (lieu.large - vu) / 2) / c; butC.x = borne(butC.x - dx * vu / taille.w / c, centre.x - demi, centre.x + demi); }
      // au bout de la rotation, continuer à glisser emmène dans la pièce voisine
      if (b !== v) pousse += dx; else pousse = 0;
      if (lieu.id !== 'maison' && zoC < 1.15 && Math.abs(pousse) > 75) { const cote = pousse < 0 ? 'droite' : 'gauche', id = voisin(lieu.id, cote); pousse = 0; verrou = true; if (id) { if (lieux[id]) aller(id); else surFerme(id); } }
    } else { const [p, q] = [...doigts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) zoomer(d / ecart, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); ecart = d; bouge = 99; } });

  function zoomer(f, x, y) {
    if (trajet) return;
    const t = performance.now(); if (t - dernier > 600) retrait = 1; dernier = t;
    // dézoomer encore quand la pièce est déjà en entier : on ressort
    if (lieu.id !== 'maison' && zoC <= 1.001 && f < 1) { retrait *= f; if (retrait < .72) aller('maison'); return; }
    const a = zoC; zoC = borne(zoC * f, 1, lieu.zoMax); document.body.classList.toggle('pres', lieu.id !== 'maison' && zoC > 1.15);
    vers(x, y); const n = camera.getWorldDirection(new THREE.Vector3()), p = rayon.ray.intersectPlane(new THREE.Plane(n.clone().negate(), n.dot(e.but)), new THREE.Vector3());
    if (p && zoC > a) butC.lerp(p, 1 - a / zoC); if (zoC < a) butC.lerp(centre, zoC <= 1.02 ? 1 : .12);
    // zoomer franchement sur une pièce de la maison : on y entre
    if (lieu.id === 'maison' && zoC > 1.6 && f > 1) { const id = pieceSous(rayon); if (id && lieux[id]) aller(id); }
  }
  const fin = ev => { if (!doigts.has(ev.pointerId)) return; if (ev.pointerType === 'mouse') toileEl.style.cursor = 'grab'; const seul = doigts.size === 1; doigts.delete(ev.pointerId); ecart = 0; if (!doigts.size) pousse = 0; if (ev.type === 'pointerup' && seul && bouge < 9 && !trajet && !verrou) surTouche(vers(ev.clientX, ev.clientY)); };
  toileEl.addEventListener('pointerup', fin); toileEl.addEventListener('pointercancel', fin);
  toileEl.addEventListener('mousemove', ev => { if (!ev.buttons && !trajet) toileEl.style.cursor = surSurvol(vers(ev.clientX, ev.clientY)) ? 'pointer' : 'grab'; });
  // molette comptée en pixels ou en lignes selon le navigateur ; ctrl = deux doigts écartés sur le pavé tactile, en tout petits pas
  toileEl.addEventListener('wheel', ev => { ev.preventDefault(); const d = borne(ev.deltaY * (ev.deltaMode ? 33 : 1) * (ev.ctrlKey ? 5 : 1), -150, 150); zoomer(Math.exp(-d * .0015), ev.clientX, ev.clientY); }, { passive: false });
  toileEl.addEventListener('dblclick', () => { if (trajet || lieu.id === 'maison') return; zoC = 1; document.body.classList.remove('pres'); azC = lieu.az; elC = lieu.el; butC.copy(centre); });

  mesurer(true); decouper(lieu.volume);
  return {
    aller, plans, mesurer, alleger,
    get lieu() { return lieu; }, get enRoute() { return !!trajet; },
    // part de chaque lieu dans l'image : { maison: 1 } au repos, { maison: .3, salon: .7 } en chemin
    get parts() { return trajet ? { [trajet.de.id]: 1 - trajet.s, [trajet.vers.id]: trajet.s } : { [lieu.id]: 1 }; },
    avancer(dt, k) {
      if (trajet) voyager(dt);
      else { const elan = Math.tanh(pousse / 160) * .14; e.az += (azC + elan - e.az) * k; e.el += (elC - e.el) * k; e.zo += (zoC - e.zo) * k; e.but.lerp(butC, k); }
      marge.h += (margeC.h - marge.h) * k; marge.b += (margeC.b - marge.b) * k; placer();
    }
  };
}
