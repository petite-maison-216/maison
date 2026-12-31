// La salle de jeu, sous le toit : indigo. Elle prend toute la largeur de la maison ; on y monte depuis le palier.
import { THREE, atelier, souder, doux } from '../../outils.js';
import { PLAN, P, MURET, SOL_TOIT } from '../../plan.js';
import { combles } from './combles.js';
import { bureau, chaises } from './bureau.js';
import { photo, maillot, meuble, voiture } from './vitrine.js';
import { borne, soiree, coffre, escalier, circuit, grenier, guirlande } from './coins.js';

export function creerJeu(maison) {
  const L = PLAN.jeu.l, T = window.TEXTES.jeu;
  const groupe = new THREE.Group(); groupe.position.y = SOL_TOIT;
  const a = atelier(groupe, 64), piece = combles(a, L);
  const bur = bureau(a); chaises(a);
  const cadre = photo(a); maillot(a); meuble(a); const auto = voiture(a);
  const arc = borne(a); soiree(a); coffre(a); escalier(a); grenier(a); const guirl = guirlande(a);
  let nc = 0; const course = circuit(a, () => maison.dire(T.circuit[nc++ % T.circuit.length]));
  const lum = a.pose(new THREE.PointLight('#ffc48a', 0, 13, 1.3), 6.5, 3.1, 2.7), lumE = a.pose(new THREE.PointLight('#c58bff', 0, 5, 1.6), 3.9, 1.6, 1.5);
  let appel = 0; souder(groupe);

  return {
    id: 'jeu', titre: 'La salle de jeu', groupe, socle: piece.socle, cote: piece.cote, hauteurCote: MURET,
    cadrage: { but: [6.2, 1.5, 2.1], l: 7.7, h: 8.8, large: 12.6, el: .46, els: [.3, .95] },
    volume: { x0: -.9, x1: L + 1, y0: SOL_TOIT - .55, y1: SOL_TOIT + 5.4, z1: P + .5 },
    ombre: { cible: [6.4, SOL_TOIT, 2.2], demi: 8 },
    tour: ['ecran', 'photo:saut', 'maillot', 'voiture', 'arcade'],
    boutons: [
      { action: 'ecran', texte: T.bouton, neuf: maison.invite },
      { action: 'photo:saut', texte: 'Le grand saut' },
      { action: 'maillot', texte: 'Le maillot' },
      { action: 'voiture', texte: 'La voiture' },
      { action: 'fenetre', texte: 'La nuit', enfonce: maison.nuit }
    ],
    actions: {
      ecran: () => maison.jouer(), portable: () => maison.jouer(),
      maillot: () => maison.photo('maillot'),
      // un appel de phares, puis la photo de la vraie
      voiture: () => { auto.appel(); setTimeout(() => maison.photo('voiture'), doux ? 0 : 1150); },
      circuit: () => { if (course.depart() && !doux) maison.dire(T.depart); },
      fenetre: maison.basculerNuit, trappe: () => maison.ferme('palier'),
      ...Object.fromEntries(['canette', 'arcade', 'chaise', 'pouf', 'soiree', 'coffre', 'livres', 'valises', 'banquette', 'meuble', 'cheminee'].map(o => [o, () => maison.dire(T[o])]))
    },
    eclairer(m, veille, fete, temps, k) {
      const inv = maison.invite(); appel += ((inv ? 1 : 0) - appel) * k; bur.montrer(maison.etatEcran());
      const bat = appel * (doux ? .5 : .5 + .5 * Math.sin(temps * 3.2));
      lum.intensity = 13 * m * veille + 6 * (1 - m) * fete; lumE.intensity = (3.4 * m * veille + .5 * (1 - m)) * (1 + bat * .5) + bat * 2.5;
      bur.eclairer(m, veille, bat); arc.eclairer(m, veille); cadre.eclairer(m); piece.eclairer(m); auto.eclairer(m); guirl.eclairer(m, fete, temps);
    },
    animer(dt, temps, t, k) { bur.animer(dt, temps, doux); auto.animer(dt, k); course.animer(dt); }
  };
}
