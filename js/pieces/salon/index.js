// Le salon. Mur du fond en z = 0, mur de droite en x = L (l'entrée est derrière).
import { THREE, atelier, doux } from '../../outils.js';
import { PLAN } from '../../plan.js';
import { porte } from '../commun.js';
import { murs, fenetre, cadres } from './murs.js';
import { canape, tapisEtTable, album, rosesEtTasse, lampe, etagere, plante, guirlande } from './meubles.js';
import { musique } from './musique.js';
import { chien } from './chien.js';
import { paquet, paquetOuvert } from './paquet.js';
import { corde } from './corde.js';
import { ouvrirAlbum } from '../../interface/album.js';
import { ouvrirDisques } from '../../interface/disques.js';

export function creerSalon(maison) {
  const L = PLAN.salon.l, T = window.TEXTES;
  const groupe = new THREE.Group();
  // L'ordre compte : le hasard (parquet, étoiles, poils) est tiré à la suite.
  const a = atelier(groupe, 42);
  const { socle, cote } = murs(a, L);
  const vitre = fenetre(a), photos = cadres(a);
  canape(a); tapisEtTable(a); album(a); rosesEtTasse(a);
  const lam = lampe(a), platine = musique(a);
  etagere(a); porte(a, L, 3.65, 'porte'); plante(a); paquet(a);
  const toutou = chien(a), guirl = guirlande(a, L), cordePhotos = corde(a, L);
  const lumG = a.pose(new THREE.PointLight('#ffc07a', 0, 8, 1.4), 3.3, 2.75, 1.7);
  const lumB = a.pose(new THREE.PointLight('#ff9f6b', 0, 4, 1.6), 1.3, 1.6, 3.9);

  let allumee = maison.nuit(), lu = allumee ? 1 : 0, nc = 0, bat = 0;

  return {
    id: 'salon', titre: 'Le salon', groupe, socle, cote,
    cadrage: { but: [2.62, 1.12, 2.16], l: 7.35, h: 7.4 },
    ombre: { cible: [2.6, 0, 1.8], demi: 5 },
    tour: ['chien', 'album', 'platine', 'lampe', 'paquet'],
    photosDeposees: cordePhotos.montrer,
    boutons: [
      { action: 'album', texte: "L'album" },
      { action: 'platine', texte: 'Musique' },
      { action: 'chien', texte: T.chien.nom },
      { action: 'lampe', texte: 'Je pense à toi', enfonce: () => allumee, neuf: maison.penseeRecue },
      { action: 'fenetre', texte: 'La nuit', enfonce: maison.nuit }
    ],
    actions: {
      album: ouvrirAlbum,
      platine: () => ouvrirDisques(c => platine.disque(c)),
      chien: () => { toutou.caresser(); maison.coeurs(1, .75, 3.45); maison.dire(T.chien.caresses[nc++ % T.chien.caresses.length]); },
      lampe: () => {
        // reliée au Drive, la lampe s'allume chez l'autre ; sinon c'est une simple lampe
        if (maison.relie()) { allumee = true; maison.penser(); return; }
        allumee = !allumee; if (allumee) maison.coeurs(1.6, 1.85, .7, 8); maison.dire(allumee ? T.lampe.allumee : T.lampe.eteinte);
      },
      fenetre: maison.basculerNuit,
      porte: () => maison.aller('entree'),
      paquet: () => maison.dire(paquetOuvert() ? T.paquet.ouvert : T.paquet.ferme),
      roses: () => maison.dire(T.roses), canape: () => maison.dire(T.canape), plante: () => maison.dire(T.plante)
    },
    // m : 0 le jour, 1 la nuit. veille : 1 dans la pièce, moins vue de loin. fete : 1 s'il y a du nouveau.
    eclairer(m, veille, fete, temps, k) {
      // l'autre a pensé à toi : la lampe bat comme un cœur jusqu'à ce qu'on la touche
      const recue = maison.penseeRecue(); lu += ((allumee || recue ? 1 : 0) - lu) * k; bat += ((recue ? 1 : 0) - bat) * k;
      const u = temps % 1.7, coup = doux ? .25 : Math.exp(-(((u - .25) / .1) ** 2)) + .75 * Math.exp(-(((u - .55) / .12) ** 2));
      lumG.intensity = 7 * m * veille + 5 * (1 - m) * fete; lumB.intensity = 2.2 * m * veille;
      lam.eclairer(m, lu * (1 + bat * (coup * .9 - .15)), Math.max(veille, bat)); cordePhotos.eclairer(m); guirl.eclairer(m, fete, temps); photos.eclairer(m); vitre.eclairer(m);
    },
    animer(dt, temps, t, k) { toutou.animer(dt, temps, t); platine.animer(dt, k); cordePhotos.animer(temps); }
  };
}
