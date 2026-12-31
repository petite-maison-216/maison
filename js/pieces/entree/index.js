// L'entrée : jaune miel. Le salon est à gauche, la cuisine à droite, l'étage au bout de l'escalier.
import { THREE, atelier } from '../../outils.js';
import { PLAN, P } from '../../plan.js';
import { murs } from './murs.js';
import { escalier } from './escalier.js';
import { manteaux } from './manteaux.js';
import { boiteAuxLettres } from './boite-aux-lettres.js';

export function creerEntree(maison) {
  const { l: L, x: X0 } = PLAN.entree, T = window.TEXTES.entree;
  const groupe = new THREE.Group(); groupe.position.x = X0;
  const a = atelier(groupe, 19);
  const { socle, cote, devant } = murs(a, L);
  const esc = escalier(a, L); manteaux(a);
  a.contact(1.15, .36, 2.1, .75); a.contact(1.55, 1.6, 2.2, 3.4, .005, .22);
  const boite = boiteAuxLettres(a, maison.courrier.length > 0);
  const lum = a.pose(new THREE.PointLight('#ffc98a', 0, 7, 1.4), 1.3, 2.5, 2.3), lumP = a.pose(new THREE.PointLight('#ffb765', 0, 4, 1.7), L - .5, 2.4, 3.8);
  let nl = 0;

  return {
    id: 'entree', titre: "L'entrée", groupe, socle, cote, devant, boite: boite.groupe,
    cadrage: { but: [1.95, 1.02, 2.75], l: 7.1, h: 7.5 },
    ombre: { cible: [X0 + 1.7, 0, 2.2], demi: 5 },
    tour: ['courrier', 'tshirt', 'laisse'],
    courrierArrive: boite.remplir,
    boutons: [
      { action: 'courrier', texte: 'Le courrier' },
      { action: 'tshirt', texte: 'Le t-shirt' },
      { action: 'laisse', texte: 'La laisse' },
      { action: 'nuit', texte: 'La nuit', enfonce: maison.nuit }
    ],
    actions: {
      courrier: () => { boite.vider(); maison.ouvrirCourrier(); },
      tshirt: () => maison.photo('tshirt'),
      laisse: () => { maison.coeurs(X0 + 2.26, 1.5, .4, 4); maison.dire(T.laisse[nl++ % T.laisse.length]); },
      nuit: maison.basculerNuit,
      cuisine: () => maison.entrer('cuisine'), escalier: () => maison.entrer('chambre'),
      manteaux: () => maison.dire(T.manteaux), banc: () => maison.dire(T.banc), placard: () => maison.dire(T.placard), paillasson: () => maison.dire(T.paillasson)
    },
    eclairer(m, veille, fete) {
      lum.intensity = 6.5 * m * veille + 4 * (1 - m) * fete; lumP.intensity = 2 * m * veille; esc.eclairer(m * Math.max(veille, .4));
    },
    animer(dt, temps, t, k) { boite.animer(dt, temps, k); }
  };
}
