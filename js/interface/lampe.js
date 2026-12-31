// La lampe « Je pense à toi », à deux : je la touche ici, elle s'allume là-bas.
import { dire } from './fenetres.js';
import { fil, penser, lirePensee } from '../drive/fil.js';

export function ilYA(t) {
  const m = Math.round((Date.now() + fil.decalage - t) / 60000), h = Math.round(m / 60), j = Math.round(h / 24);
  return m < 2 ? "à l'instant" : m < 60 ? `il y a ${m} minutes` : h < 24 ? `il y a ${h} heure${h > 1 ? 's' : ''}` : `il y a ${j} jour${j > 1 ? 's' : ''}`;
}
export const remplir = (t, quand = '') => t.replace('{nom}', fil.autre.nom || "Quelqu'un").replace('{quand}', quand);

let dernier = 0;
// coeurs(n) : n petits cœurs montent de la lampe
export function toucherLampe(coeurs) {
  const T = window.TEXTES.lampe;
  // la lampe battait : on lit d'abord la pensée reçue
  if (fil.recue) { coeurs(8); dire(remplir(T.recue, ilYA(fil.pensee)), 4500); lirePensee(); return; }
  if (Date.now() - dernier < 15000) { coeurs(3); dire(T.deja); return; }   // déjà partie : pas la peine de l'envoyer dix fois
  dernier = Date.now(); coeurs(8); dire(T.part, 8000);
  penser().then(() => dire(remplir(T.arrivee)), () => { dernier = 0; dire(T.echec, 4500); });
}
export const annoncerPensee = dansLeSalon => dire(remplir(dansLeSalon ? window.TEXTES.lampe.bat : window.TEXTES.lampe.batAilleurs), 5000);
