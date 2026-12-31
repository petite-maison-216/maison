// La fenêtre de la boîte aux lettres.
import { $, txt, montrer, fermer } from './fenetres.js';
import { courrier, premiereVisite } from '../nouveautes.js';

const MOTS = { photo: ['photo', 'photos'], chanson: ['chanson', 'chansons'], objet: ['objet', 'objets'], mot: ['petit mot', 'petits mots'], resto: ['resto', 'restos'], lettre: ['lettre', 'lettres'], ouverte: ['lettre à ouvrir', 'lettres à ouvrir'] };
function compter(ids) {
  const n = {}; ids.forEach(i => { const g = i.split(':')[0]; n[g] = (n[g] || 0) + 1; });
  return Object.entries(n).map(([g, k]) => `${k} ${MOTS[g][k > 1 ? 1 : 0]}`).join(' et ');
}

let partir = () => {};
export function ouvrirCourrier(noms, aller) {
  partir = aller; const T = window.TEXTES.courrier;
  montrer(`<h2>Le courrier</h2><p>${txt(!courrier.length ? T.rien : premiereVisite ? T.premiere : T.nouveau)}</p>
    <ul class="disques">${courrier.map(c => `<li><button data-va="${c.piece}"><span><b>${txt(noms[c.piece])}</b>${compter(c.ids)}</span></button></li>`).join('')}</ul>`);
}
$('d-corps').addEventListener('click', e => { const b = e.target.closest('[data-va]'); if (b) { fermer(); partir(b.dataset.va); } });
