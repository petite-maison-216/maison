// L'invitation à jouer : on touche l'écran ici, il s'allume là-bas, et l'autre peut répondre qu'il arrive.
import { $, txt, dire, montrer, fermer } from './fenetres.js';
import { ilYA, remplir } from './lampe.js';
import { fil, inviter, lirePartie } from '../drive/fil.js';

const VIEILLE = 20 * 3600000;                          // passé ce délai, ce n'est plus « ce soir »
let local = { etat: '', fin: 0 }, dernier = 0;
const afficher = (etat, ms) => { local = { etat, fin: Date.now() + ms }; };

// ce que montrent les écrans de la salle de jeu
export const etatEcran = () => fil.relie && fil.invite ? (fil.partie.oui ? 'oui' : 'invite') : Date.now() < local.fin ? local.etat : '';

function envoyer(oui) {
  const T = window.TEXTES.jeu; dernier = Date.now(); afficher(oui ? 'oui' : 'envoyee', 600000); dire(T.part, 8000);
  inviter(oui).then(() => dire(remplir(oui ? T.dit : T.partie)), () => { dernier = 0; local.fin = 0; dire(T.echec, 4500); });
}

// coeurs(n) : n petits cœurs montent de l'écran
export function toucherEcran(coeurs) {
  const T = window.TEXTES.jeu;
  if (fil.relie && fil.invite) {
    // on lit d'abord ce que l'autre a envoyé
    const { t, oui } = fil.partie, vieille = Date.now() + fil.decalage - t > VIEILLE; lirePartie(); coeurs(8);
    if (oui) { afficher('oui', 60000); dire(remplir(T.arrive, ilYA(t)), 5000); return; }
    montrer(`<h2>${txt(T.ecran.invite)}</h2><p>${txt(remplir(vieille ? T.ratee : T.invitation, ilYA(t)))}</p><p><button class="fort" id="partie-va">${txt(vieille ? T.ecran.invite : T.ecran.oui)}</button></p>`);
    $('partie-va').onclick = () => { fermer(); envoyer(!vieille); }; return;
  }
  coeurs(6);
  if (!fil.relie) { afficher('invite', 8000); dire(T.seul); return; }   // pas encore relié au Drive : l'écran joue la scène, rien ne part
  if (Date.now() - dernier < 15000) { dire(T.deja); return; }
  envoyer(false);
}
export const annoncerPartie = dansLaPiece => dire(remplir(fil.partie.oui ? window.TEXTES.jeu.arriveAilleurs : dansLaPiece ? window.TEXTES.jeu.bat : window.TEXTES.jeu.batAilleurs), 5000);
