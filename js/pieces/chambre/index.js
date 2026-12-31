// La chambre : rose, au-dessus du salon. La porte donne sur l'escalier de l'entrée.
import { THREE, atelier, souder, doux } from '../../outils.js';
import { PLAN } from '../../plan.js';
import { porte } from '../commun.js';
import { murs, fenetre, tableau, etoiles } from './murs.js';
import { lit, LIT, chevets, peluches, fauteuil, tapis } from './meubles.js';
import { doudou } from './doudou.js';
import { commode, bijou } from './commode.js';
import { ouvrirLettres, lettreALire } from '../../interface/lettres.js';
import { fenetreOuverte } from '../../interface/fenetres.js';

export function creerChambre(maison) {
  const { l: L, x: X0, y: Y0 } = PLAN.chambre, T = window.TEXTES.chambre;
  const groupe = new THREE.Group(); groupe.position.set(X0, Y0, 0);
  const a = atelier(groupe, 51), { socle, cote } = murs(a, L);
  const vitre = fenetre(a), cadre = tableau(a), guirl = etoiles(a, L); lit(a); const chevet = chevets(a); peluches(a, L); fauteuil(a); tapis(a); porte(a, L, 3.85, 'porte');
  const dou = doudou(a, LIT.x + .42, LIT.y, 1.32), com = commode(a, L), bij = bijou(a, L);
  const lum = a.pose(new THREE.PointLight('#ffc4a0', 0, 8, 1.35), 2.6, 2.5, 2.5);
  socle.userData.mobile = cote.userData.mobile = true; souder(groupe);   // eux se cachent ou s'abaissent

  let nl = 0, ouvertA = 0;
  return {
    id: 'chambre', titre: 'La chambre', groupe, socle, cote,
    cadrage: { but: [2.62, 1.1, 2.12], l: 7.35, h: 7.4 },
    ombre: { cible: [X0 + 2.6, Y0, 1.8], demi: 5 },
    tour: ['doudou', 'photo:coeur', 'bijou', 'peluches'],
    boutons: [
      { action: 'doudou', texte: T.boutons.doudou },
      { action: 'bijou', texte: T.boutons.bijou },
      { action: 'lettres', texte: 'Les lettres', neuf: lettreALire },
      { action: 'photo:coeur', texte: T.boutons.coeur },
      { action: 'fenetre', texte: 'La nuit', enfonce: maison.nuit }
    ],
    actions: {
      doudou() { dou.scintiller(); maison.dire(T.doudou[nl++ % T.doudou.length]); },
      bijou() { bij.briller(); setTimeout(() => maison.photo(T.bijou), doux ? 0 : 700); },
      lettres() { com.ouvrir(); ouvertA = performance.now(); setTimeout(() => ouvrirLettres(), doux ? 0 : 650); },
      fenetre: maison.basculerNuit, porte: () => maison.aller('entree'),
      ...Object.fromEntries(['lit', 'chevet', 'reveil', 'peluches', 'fauteuil', 'tapis', 'miroir', 'commode'].map(o => [o, () => maison.dire(T[o])]))
    },
    eclairer(m, veille, fete, temps) {
      lum.intensity = 6.5 * m * veille + 4.5 * (1 - m) * fete; chevet.eclairer(m, veille); guirl.eclairer(m, fete, temps); cadre.eclairer(m); vitre.eclairer(m); com.eclairer(m, lettreALire(), temps);
    },
    animer(dt, temps, t) { if (com.ouvert && t > ouvertA + 1100 && !fenetreOuverte()) com.fermer(); com.animer(dt); dou.animer(dt, temps); bij.animer(dt, temps); }
  };
}
