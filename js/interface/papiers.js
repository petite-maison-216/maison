// Les papiers de la cuisine : les petits mots du frigo et la liste des restos, écrits à deux.
import { $, txt, montrer } from './fenetres.js';
import { fil, ecrire, classer, nouveauPapier } from '../drive/fil.js';

export const nomDe = de => de === fil.moi.id ? 'Toi' : fil.autre.nom || "L'autre";
export const pret = () => fil.relie && !!fil.papiers;
export const RATE = "Ça n'est pas parti. Vérifie la connexion et réessaie.";
// pas encore relié au Drive, ou script plus ancien : on ne peut rien écrire pour l'instant
export const attente = () => `<p>${txt(fil.relie ? "Cette partie s'ouvrira à la prochaine mise à jour de la maison." : "Relie d'abord la maison au Drive pour écrire ici.")}</p>`;

const tries = genre => (fil.papiers || []).filter(p => p.genre === genre).sort((a, b) => b.quand - a.quand);
const jour = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');

const listes = {
  mot: () => tries('mot').map((p, i) => `<li style="--i:${i % 4}"><p class="mot">${txt(p.texte)}</p><p class="signe">${txt(nomDe(p.de))}, le ${jour(p.quand)}</p><button data-range="${p.id}">Décoller</button></li>`).join('') || `<li class="rien">Aucun mot pour l'instant. À toi de coller le premier.</li>`,
  resto() {
    const l = tries('resto'), ligne = p => `<li><button class="coche" data-fait="${p.id}" aria-pressed="${p.etat === 'fait'}"><i aria-hidden="true"></i><span>${txt(p.texte)}</span></button><button class="oter" data-range="${p.id}" aria-label="Enlever ${txt(p.texte)} de la liste">✕</button></li>`;
    const faits = l.filter(p => p.etat === 'fait'), reste = l.filter(p => p.etat !== 'fait');
    return (reste.map(ligne).join('') || `<li class="rien">${faits.length ? 'Tout est coché. Il en faut un nouveau.' : 'La liste est vide. Quel sera le premier ?'}</li>`) + (faits.length ? `<li class="titre">Déjà essayés</li>${faits.map(ligne).join('')}` : '');
  }
};
const dessiner = genre => { const u = $('papiers'); if (u && u.dataset.genre === genre) u.innerHTML = listes[genre](); };

function ouvrir(genre, titre, intro, champ, bouton) {
  if (!pret()) { montrer(`<h2>${txt(titre)}</h2>${attente()}`); return; }
  montrer(`<h2>${txt(titre)}</h2><p>${txt(intro)}</p>
    <form id="papier" class="formulaire"><label for="papier-texte">${txt(champ)}</label>${genre === 'mot' ? '<textarea id="papier-texte" rows="2" maxlength="160"></textarea>' : '<input id="papier-texte" type="text" maxlength="80" autocomplete="off" enterkeyhint="done">'}
    <button class="fort">${txt(bouton)}</button><p role="status"></p></form><ul id="papiers" data-genre="${genre}"></ul>`);
  dessiner(genre);
  const f = $('papier'), c = $('papier-texte'), etat = f.querySelector('[role=status]'), b = f.querySelector('button'); let id = nouveauPapier();
  f.addEventListener('submit', async e => {
    e.preventDefault(); const texte = c.value.trim(); if (!texte || b.disabled) return; b.disabled = true; etat.textContent = 'Un instant…';
    // le même numéro tant que l'envoi n'a pas réussi : réessayer ne crée pas de double
    try { await ecrire({ id, genre, texte }); id = nouveauPapier(); c.value = ''; etat.textContent = ''; } catch (x) { console.warn(x); etat.textContent = RATE; }
    b.disabled = false;
  });
}
export const ouvrirFrigo = () => { const T = window.TEXTES.cuisine.frigo; ouvrir('mot', T.titre, T.intro, 'Un petit mot', 'Coller sur le frigo'); };
export const ouvrirRestos = () => { const T = window.TEXTES.cuisine.restos; ouvrir('resto', T.titre, T.intro, 'Un resto à essayer', 'Ajouter'); };
// l'autre vient d'écrire pendant que la fenêtre est ouverte
export const majPapiers = () => { dessiner('mot'); dessiner('resto'); };

$('d-corps').addEventListener('click', async e => {
  const b = e.target.closest('[data-range],[data-fait]'); if (!b || !$('papiers')?.contains(b)) return;
  const { range, fait } = b.dataset, etat = $('papier').querySelector('[role=status]'); b.disabled = true;
  try { await classer(range || fait, range ? 'range' : b.getAttribute('aria-pressed') === 'true' ? '' : 'fait'); etat.textContent = ''; } catch (x) { console.warn(x); b.disabled = false; etat.textContent = RATE; }
});
