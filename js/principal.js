// Assemble la maison : le décor, les pièces ouvertes, la caméra et les boutons.
// Pour ouvrir une pièce : écrire js/pieces/<nom>/index.js sur le modèle du salon, puis l'ajouter à CREATEURS.
import { THREE, doux } from './outils.js';
import { PLAN, H, P } from './plan.js';
import { creerLumiere } from './lumiere.js';
import { creerEffets } from './effets.js';
import { creerMaison } from './maison.js';
import { creerVue } from './vue.js';
import { creerSalon } from './pieces/salon/index.js';
import { creerEntree } from './pieces/entree/index.js';
import { creerJeu } from './pieces/jeu/index.js';
import { creerCuisine } from './pieces/cuisine/index.js';
import { creerChambre } from './pieces/chambre/index.js';
import { dire, photo, montrer, fenetreOuverte, souris } from './interface/fenetres.js';
import { ouvrirCourrier } from './interface/courrier.js';
import { montrerBarre, majBarre, brancherBarre } from './interface/barre.js';
import { courrier, nouveau, marquerVu, arriver as arrivage, premiereVisite } from './nouveautes.js';
import { fil, quand, aujourdhui } from './drive/fil.js';
import { possible } from './drive/liaison.js';
import { majAlbum } from './interface/album.js';
import { ouvrirDepot, accepterGlisser } from './interface/deposer.js';
import { toucherLampe, annoncerPensee } from './interface/lampe.js';
import { toucherEcran, etatEcran, annoncerPartie } from './interface/partie.js';
import { socleARanger, ouvrirSocle } from './interface/socle.js';
import { demanderCode } from './interface/code.js';
import { majPapiers } from './interface/papiers.js';
import { majLettres, lettreALire } from './interface/lettres.js';

// Une pièce reste dans le noir tant que ses textes ne sont pas arrivés du Drive.
const CREATEURS = [creerSalon, creerEntree, ...(window.TEXTES.cuisine ? [creerCuisine] : []), ...(window.TEXTES.chambre ? [creerChambre] : []), ...(window.TEXTES.jeu ? [creerJeu] : [])];
const T = window.TEXTES, zone = document.getElementById('scene');

const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true });
rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 1, 80);

// ---------- jour et nuit ----------
const h = new Date().getHours(); let nuit = h < 8 || h >= 18, mel = nuit ? 1 : 0;
const decor = () => document.body.classList.toggle('nuit', nuit);

// ---------- ce que les pièces peuvent demander à la maison ----------
let nf = 0;
const services = {
  nuit: () => nuit,
  basculerNuit() { nuit = !nuit; decor(); dire(nuit ? T.nuit.tombe : T.nuit.leve); },
  aller: id => vue.aller(id),
  ferme: () => dire(T.noir[nf++ % T.noir.length]),
  // entrer dans une pièce si elle est ouverte, sinon rester devant la porte
  entrer: id => lieux[id] ? vue.aller(id) : services.ferme(id),
  coeurs: (...o) => effets.coeurs(...o),
  dire, photo, courrier,
  // la lampe à deux
  relie: () => fil.relie, penseeRecue: () => fil.relie && fil.recue, penser: () => { toucherLampe(coeursLampe); majBarre(); },
  // l'invitation à jouer
  invite: () => fil.relie && fil.invite, etatEcran, jouer: () => { toucherEcran(n => effets.coeurs(3.85, PLAN.jeu.y + 1.6, .8, n)); majBarre(); },
  ouvrirCourrier: () => ouvrirCourrier(Object.fromEntries(pieces.map(p => [p.id, p.titre])), id => { if (lieu().id !== id) vue.aller(id); })
};

const coeursLampe = n => effets.coeurs(1.6, 1.85, .7, n);

const lumiere = creerLumiere(scene);
const pieces = CREATEURS.map(c => c(services)); pieces.forEach(p => scene.add(p.groupe));
const parId = Object.fromEntries(pieces.map(p => [p.id, p]));
const coque = creerMaison(scene, Object.keys(parId));
const effets = creerEffets(scene);

const objets = {}; for (const p of pieces) p.groupe.traverse(o => { const a = o.userData.action; if (a) (objets[p.id + a] ||= o); });

// une pièce appelle : du nouveau, la lampe qui bat, ou une invitation à jouer
const appelle = id => nouveau(id) || (id === 'salon' && services.penseeRecue()) || (id === 'jeu' && services.invite()) || (id === 'chambre' && lettreALire());

// ---------- les lieux qu'on peut regarder ----------
const lieux = {
  maison: {
    id: 'maison', titre: 'Notre maison', aide: souris ? 'Clique sur une pièce pour y entrer.' : 'Touche une pièce pour y entrer.',
    but: [6.65, 5.7, 2.3], l: 16.2, h: 14.8, fov: 13, az: .2, el: .075, azs: [-.12, .5], els: [.03, .45], zoMax: 2.4,
    volume: { x0: -6, x1: 20, y0: -2.5, y1: 16, z1: 11 }, ombre: { cible: [6.6, 1, 3], demi: 11 },
    get boutons() {
      return [...pieces.map(p => ({ action: 'aller:' + p.id, texte: p.titre, neuf: () => appelle(p.id) })),
        ...(fil.relie ? [{ action: 'deposer', texte: 'Déposer une photo' }] : possible ? [{ action: 'relier', texte: 'Relier au Drive' }] : []),
        ...(socleARanger() ? [{ action: 'socle', texte: 'Envoyer la maison' }] : []), { action: 'nuit', texte: 'La nuit', enfonce: () => nuit }];
    },
    actions: { nuit: services.basculerNuit, deposer: ouvrirDepot, socle: () => ouvrirSocle(() => rafraichirBarre()), relier, ...Object.fromEntries(pieces.map(p => ['aller:' + p.id, () => vue.aller(p.id)])) }
  }
};
for (const p of pieces) {
  const { x, y, l } = PLAN[p.id], { but, ...taille } = p.cadrage;
  lieux[p.id] = {
    id: p.id, titre: p.titre, fov: 20, az: .8, el: .5, azs: [.22, 1.34], els: [.2, .95], zoMax: 3.4, ...taille, but: [but[0] + x, but[1] + y, but[2]],
    volume: p.volume || { x0: x - .15, x1: x + l + .16, y0: y - .47, y1: y + H + .01, z1: P + .36 + (p.devant || 0) }, ombre: p.ombre, boutons: p.boutons, actions: p.actions
  };
}
// sur le PC, la maison s'ouvre sans code ; on le demande seulement pour la relier au Drive
function relier() { montrer('<div id="relier"></div>'); demanderCode(document.getElementById('relier'), async () => {}).then(() => location.reload()); }
const voisinOuvert = (id, cote) => lieux[PLAN[id]?.[cote]];

// ---------- agir ----------
const lieu = () => vue.lieu;
function agir(a) {
  effets.sauter(objets[lieu().id + a]);
  a.startsWith('photo:') ? photo(a.slice(6)) : lieu().actions[a]?.(); majBarre();
}
const remonter = o => { while (o && !o.userData.action) o = o.parent; return o; };
const objetSous = (rayon, groupe) => { for (const i of rayon.intersectObject(groupe, true)) if (!i.object.isSprite) return remonter(i.object); };
const volumes = Object.entries(PLAN).map(([id, { x, y, l }]) => ({ id, b: new THREE.Box3(new THREE.Vector3(x, y, 0), new THREE.Vector3(x + l, y + (id === 'jeu' ? 4.6 : H), P)) }));
function pieceSous(rayon) {
  let mieux, d = Infinity; const p = new THREE.Vector3();
  for (const v of volumes) if (rayon.ray.intersectBox(v.b, p)) { const e = p.distanceTo(rayon.ray.origin); if (e < d) { d = e; mieux = v.id; } }
  return mieux;
}
const boiteSous = rayon => rayon.intersectObject(parId.entree.boite, true).length > 0;

// ---------- montrer ou cacher selon l'endroit ----------
function reposer(l) {
  const seul = l.id !== 'maison'; coque.groupe.visible = !seul;
  for (const p of pieces) { p.groupe.visible = !seul || p.id === l.id; p.socle.visible = p.id === l.id; p.cote.castShadow = p.id === l.id; p.cote.scale.y = 1; p.cote.position.y = (p.hauteurCote || H) / 2; }
}
const faits = new Set();
function arriver(l) {
  reposer(l); if (l.id === 'maison') return;
  marquerVu(l.id);
  // petit tour des objets à toucher, la première fois
  if (!faits.has(l.id)) { faits.add(l.id); parId[l.id].tour.forEach((a, i) => setTimeout(() => { if (lieu().id === l.id) effets.sauter(objets[l.id + a]); }, 500 + i * 380)); }
}
function annoncer(l) { montrerBarre(l, { gauche: voisinOuvert(l.id, 'gauche'), droite: voisinOuvert(l.id, 'droite') }); }

const depart = lieux[location.hash.slice(1)] ? location.hash.slice(1) : 'maison';
annoncer(lieux[depart]);
const vue = creerVue({
  rendu, camera, zone, lieux, depart, pieceSous,
  voisin: (id, cote) => PLAN[id][cote],
  surFerme: services.ferme,
  surTouche(rayon) {
    if (lieu().id === 'maison') {
      if (boiteSous(rayon)) { parId.entree.actions.courrier(); return; }
      const id = pieceSous(rayon); if (id) lieux[id] ? vue.aller(id) : services.ferme(id); return;
    }
    const o = objetSous(rayon, parId[lieu().id].groupe); if (o) { effets.sauter(o); agir(o.userData.action); }
  },
  surSurvol: rayon => lieu().id === 'maison' ? boiteSous(rayon) || !!pieceSous(rayon) : !!objetSous(rayon, parId[lieu().id].groupe),
  surDepart(de, vers) { coque.groupe.visible = true; for (const p of pieces) { p.groupe.visible = true; p.socle.visible = false; p.cote.castShadow = false; } annoncer(vers); },
  surArrivee: arriver
});
brancherBarre({ agir, aller: id => vue.aller(id) });

// ---------- ce qui arrive du Drive ----------
const rafraichirBarre = () => { annoncer(lieu()); vue.mesurer(); };
let premierTour = true;
function souvenirsArrives() {
  let n = 0; for (const s of fil.souvenirs) if (s.de !== fil.moi.id && arrivage('salon', 'photo:' + s.id)) n++;
  parId.salon.photosDeposees(fil.souvenirs.map(s => ({ id: s.id, url: window.PHOTOS[s.id] }))); majAlbum();
  if (n) {
    parId.entree.courrierArrive(); if (lieu().id === 'salon' && !vue.enRoute) marquerVu('salon');
    if (!(premierTour && premiereVisite)) dire(n > 1 ? T.depot.arrivees.replace('{n}', n) : T.depot.arrivee, 5000);
    majBarre();
  }
}
// les mots du frigo, les restos et les lettres
const PIECE = { mot: 'cuisine', resto: 'cuisine', lettre: 'chambre' };
function papiersArrives() {
  if (!fil.papiers) return; const n = {};
  for (const p of fil.papiers) {
    const ou = PIECE[p.genre]; if (p.de === fil.moi.id || !parId[ou]) continue;
    if (arrivage(ou, `${p.genre}:${p.id}`)) n[p.genre] = (n[p.genre] || 0) + 1;
    if (p.genre === 'lettre' && !p.ferme && p.ouvre <= aujourdhui() && arrivage(ou, `ouverte:${p.id}`)) n.ouverte = 1;
  }
  parId.cuisine?.papiers([...fil.papiers].sort((a, b) => b.quand - a.quand)); majPapiers(); majLettres();
  const quoi = ['ouverte', 'lettre', 'mot', 'resto'].find(g => n[g]);
  if (quoi) { parId.entree.courrierArrive(); if (!vue.enRoute && nouveau(lieu().id)) marquerVu(lieu().id); if (!(premierTour && premiereVisite)) dire(T.papiers[quoi], 5000); }
  majBarre();
}
quand('papiers', papiersArrives);
quand('souvenirs', souvenirsArrives);
quand('pensee', () => { annoncerPensee(lieu().id === 'salon'); majBarre(); });
quand('partie', () => { if (parId.jeu) annoncerPartie(lieu().id === 'jeu'); majBarre(); });
quand('envoye', () => { premierTour = false; dire(T.depot.arrive); rafraichirBarre(); });
quand('envoiRate', motif => dire(motif === 'image' || motif === 'envoi' ? T.depot.refus : T.depot.attente, 5000));
quand('relie', rafraichirBarre);
setTimeout(() => { premierTour = false; }, 20000);
accepterGlisser(() => fil.relie);
addEventListener('keydown', e => {
  if (fenetreOuverte() || lieu().id === 'maison') return;
  if (e.key === 'Escape') vue.aller('maison');
  const cote = { ArrowLeft: 'gauche', ArrowRight: 'droite' }[e.key], v = cote && voisinOuvert(lieu().id, cote); if (v) vue.aller(v.id);
});

// ---------- boucle ----------
let avant = performance.now(), temps = 0, attenteCoeur = 1, lent = 0, comptees = 0; const cible = new THREE.Vector3(), v = new THREE.Vector3();
function image(t) {
  requestAnimationFrame(image); if (document.hidden) return; const ecart = t - avant, dt = Math.min(.05, ecart / 1000); avant = t; temps += dt;
  // en dessous de 35 images par seconde, on allège
  if (temps > 3 && ecart < 250) { lent += ecart; if (++comptees === 80) { if (lent > 80 * 28.5) vue.alleger(); lent = comptees = 0; } }
  const k = 1 - Math.exp(-dt * 9);
  vue.avancer(dt, k); mel += ((nuit ? 1 : 0) - mel) * (1 - Math.exp(-dt * 3));
  const parts = vue.parts; eclairer(parts, k);
  for (const p of pieces) if (p.groupe.visible) p.animer(dt, temps, t, k);
  // en entrant dans une pièce, le mur de la voisine de gauche s'abaisse
  if (vue.enRoute) for (const p of pieces) { const g = parId[PLAN[p.id].gauche]; if (!g) continue; const s = 1 - THREE.MathUtils.smoothstep(parts[p.id] || 0, .5, .94); g.cote.scale.y = Math.max(.001, s); g.cote.position.y = H / 2 * s; g.groupe.visible = s > 0; }
  if (vue.enRoute) coque.soulever(THREE.MathUtils.smoothstep(parts.jeu || 0, .04, .8));
  // la lampe attend qu'on la touche : un cœur s'envole de temps en temps
  if (services.penseeRecue() && !doux && (attenteCoeur -= dt) < 0 && parId.salon.groupe.visible) { attenteCoeur = 3.4; coeursLampe(2); }
  effets.avancer(dt);
  rendu.render(scene, camera);
}
function eclairer(parts, k) {
  const loin = parts.maison || 0; cible.set(0, 0, 0); let demi = 0;
  for (const id in parts) { const o = lieux[id].ombre; cible.addScaledVector(v.set(...o.cible), parts[id]); demi += o.demi * parts[id]; }
  lumiere.viser(cible, demi); lumiere.eclairer(mel);
  // de loin : pleine lumière s'il y a du nouveau, veilleuse sinon
  for (const p of pieces) { const neuf = nouveau(p.id) || (p.id === 'jeu' && services.invite()) || (p.id === 'chambre' && lettreALire()); p.eclairer(mel, (parts[p.id] || 0) + loin * (neuf ? 1 : .4), neuf ? loin : 0, temps, k); }
  coque.eclairer(mel, temps);
}

zone.prepend(rendu.domElement); decor();
// On prépare les deux façons de dessiner (avec et sans découpe) pour que le premier zoom soit fluide.
eclairer({ [depart]: 1 }, 1); vue.avancer(0, 1); rendu.clippingPlanes = vue.plans; rendu.render(scene, camera); rendu.clippingPlanes = []; rendu.render(scene, camera);
reposer(lieux[depart]); if (depart !== 'maison') arriver(lieux[depart]);
document.getElementById('attente').remove(); requestAnimationFrame(image);
