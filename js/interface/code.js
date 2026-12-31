// L'écran du code secret. On ne le voit qu'une fois par appareil.
import { souris } from './fenetres.js';
import { appeler, poserCode, retenirCode, oublierCode, aCode } from '../drive/liaison.js';

const MOTIFS = { code: "Ce n'est pas le bon code.", reseau: 'La maison ne répond pas. Vérifie ta connexion et réessaie.', vide: "Le salon n'est pas encore dans le Drive. Envoie-le d'abord depuis le PC." };

// suite(reponse, dire) est appelée quand le code est bon. La promesse se termine quand tout est prêt.
export function demanderCode(boite, suite) {
  return new Promise(fini => {
    boite.innerHTML = `<form id="cle"><h2>Toc toc</h2><label for="cle-code">Le code secret de la maison</label>
      <input id="cle-code" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="24" placeholder="xxxx-xxxx-xxxx" required>
      <button>Entrer</button><p role="status"></p></form>`;
    const f = boite.querySelector('form'), champ = f.querySelector('input'), bouton = f.querySelector('button'), etat = f.querySelector('p'), dire = t => { etat.textContent = t; };
    const essayer = async () => {
      bouton.disabled = champ.disabled = true; f.classList.remove('non'); dire('Je tourne la clé…');
      try { const r = await appeler('ouvrir', {}, 60000); await suite(r, dire); retenirCode(); fini(r); }
      catch (x) {
        const m = x.motif || x.message; if (m === 'code') oublierCode(); if (!MOTIFS[m]) console.warn(x);
        f.classList.add('non'); dire(MOTIFS[m] || "La porte est coincée. Réessaie dans un moment."); bouton.disabled = champ.disabled = false; champ.focus();
      }
    };
    f.addEventListener('submit', e => { e.preventDefault(); if (champ.value.trim()) poserCode(champ.value); if (aCode()) essayer(); });
    if (souris) champ.focus();   // sur un téléphone, ça ferait sortir le clavier trop tôt
    if (aCode()) { champ.required = false; champ.placeholder = 'Code déjà enregistré'; essayer(); }   // venu, mais mémoire effacée : on réessaie seul
  });
}
