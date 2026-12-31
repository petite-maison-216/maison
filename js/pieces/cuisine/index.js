// La cuisine : verte, avec des citrons au mur. L'entrée est à gauche.
import { THREE, atelier, souder, boite, cyl, boule } from '../../outils.js';
import { PLAN, H } from '../../plan.js';
import { murs, fenetre } from './murs.js';
import { placards, etageres, appareil } from './meubles.js';
import { frigo, fourneau, grillepain, bouilloire, robot, cafetiere, chromeLaNuit } from './electro.js';
import { table, tarte, cookies } from './table.js';
import { affiche, ardoise, buffet, tabliers, gamelles } from './mur-droit.js';
import { ouvrirFrigo, ouvrirRestos } from '../../interface/papiers.js';

export function creerCuisine(maison) {
  const { l: L, x: X0 } = PLAN.cuisine, T = window.TEXTES.cuisine;
  const groupe = new THREE.Group(); groupe.position.x = X0;
  const a = atelier(groupe, 33), { pose } = a, { socle, cote } = murs(a, L);
  const vitre = fenetre(a), four = fourneau(a); placards(a); etageres(a); const app = appareil(a), fri = frigo(a);
  table(a); const tar = tarte(a), coo = cookies(a); affiche(a, L); const ard = ardoise(a, L); const buf = buffet(a, L); tabliers(a, L); gamelles(a, L);
  const petits = { grillepain: grillepain(a), bouilloire: bouilloire(a), robot: robot(a, buf.g, -.02, buf.y, .2), cafe: cafetiere(a) };

  // petit tapis devant l'évier
  { const g = a.groupe(2.5, 0, 1.12); pose(boite(1, .014, .5, '#ee7a94', .006), 0, .012, 0, g); for (const x of [-.36, -.18, 0, .18, .36]) pose(boite(.07, .016, .5, '#fff0d8', .005), x, .0125, 0, g); }
  // la suspension, au-dessus de la table
  const abat = new THREE.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffac4a', emissiveIntensity: 0, roughness: .8, side: THREE.DoubleSide });
  { const g = a.groupe(1.9, 0, 2.72); pose(cyl(.006, .006, .52, '#6b4632', 8), 0, H - .26, 0, g); pose(cyl(.03, .04, .05, '#d9a441', 16), 0, 2.61, 0, g); const s = pose(new THREE.Mesh(new THREE.CylinderGeometry(.04, .2, .17, 40, 1, true), abat), 0, 2.51, 0, g); s.castShadow = false; pose(boule(.04, '#fff6dd'), 0, 2.46, 0, g); g.children.forEach(o => { o.castShadow = false; }); }
  const lum = pose(new THREE.PointLight('#ffcf95', 0, 8, 1.35), 2.1, 2.35, 2.3);
  socle.userData.mobile = cote.userData.mobile = true; souder(groupe);   // eux se cachent ou s'abaissent

  let ncoo = 0, ntar = 0;
  return {
    id: 'cuisine', titre: 'La cuisine', groupe, socle, cote,
    cadrage: { but: [2.3, 1.12, 2.16], l: 6.9, h: 7.3 },
    ombre: { cible: [X0 + 2.2, 0, 1.9], demi: 5 },
    tour: ['cookies', 'tarte', 'grillepain', 'robot', 'affiche', 'ardoise'],
    // ce qui est écrit à deux : les mots du frigo et la liste des restos
    papiers(l) { fri.montrer(l.filter(p => p.genre === 'mot').map(p => p.texte)); ard.montrer(l.filter(p => p.genre === 'resto').sort((x, y) => (x.etat === 'fait') - (y.etat === 'fait')).map(p => ({ texte: p.texte, fait: p.etat === 'fait' }))); },
    boutons: [
      { action: 'cookies', texte: 'Un cookie' },
      { action: 'tarte', texte: 'Une part de tarte' },
      { action: 'frigo', texte: 'Le frigo' },
      { action: 'ardoise', texte: 'Nos restos' },
      { action: 'fenetre', texte: 'La nuit', enfonce: maison.nuit }
    ],
    actions: {
      cookies() { const r = coo.croquer(); if (r < 0) return; if (r) maison.dire(T.cookies[ncoo++ % T.cookies.length]); else { maison.dire(T.plusDeCookies, 4500); setTimeout(coo.remettre, 2600); } },
      tarte() { const r = tar.croquer(); if (r < 0) return; if (r) maison.dire(T.tarte[ntar++ % T.tarte.length]); else { maison.dire(T.plusDeTarte, 4500); setTimeout(tar.remettre, 2600); } },
      appareil() { app.ouvrir(); maison.dire(T.appareil); },
      frigo: ouvrirFrigo, ardoise: ouvrirRestos,
      fenetre: maison.basculerNuit,
      ...Object.fromEntries(Object.keys(petits).map(o => [o, () => { petits[o].lancer(); if (T[o]) maison.dire(T[o]); }])),
      ...Object.fromEntries(['four', 'evier', 'etageres', 'affiche', 'buffet', 'tabliers', 'gamelles', 'table'].map(o => [o, () => maison.dire(T[o])]))
    },
    eclairer(m, veille, fete) {
      lum.intensity = 9 * m * veille + 4.5 * (1 - m) * fete; abat.emissiveIntensity = m * (.35 + .65 * veille); four.eclairer(m, Math.max(veille, .3)); vitre.eclairer(m); chromeLaNuit(m, veille);
    },
    animer(dt, temps, t) { four.animer(temps); app.animer(dt, temps, t); tar.animer(dt); coo.animer(dt, temps); for (const o in petits) petits[o].animer(dt, temps, t); }
  };
}
