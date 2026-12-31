// Le titre en haut, les boutons en bas, le bouton maison et les flèches vers les pièces voisines.
import { $, txt, souris } from './fenetres.js';

let boutons = [], ici = '', change = 0;
const fleche = (cote, voisin) => { const b = $(cote); b.hidden = !voisin; if (voisin) { b.dataset.va = voisin.id; b.querySelector('span').textContent = voisin.titre; } };

export function montrerBarre(lieu, voisins) {
  if (lieu.id !== ici) { ici = lieu.id; change = performance.now(); }
  document.body.classList.toggle('dehors', lieu.id === 'maison');
  $('titre').textContent = lieu.titre; $('aide').textContent = lieu.aide || (souris ? 'Clique sur les objets. Garde le clic appuyé pour tourner, la molette pour zoomer.' : 'Touche les objets, fais glisser pour tourner.');
  boutons = lieu.boutons;
  const nav = document.querySelector('nav'); nav.setAttribute('aria-label', lieu.id === 'maison' ? 'Les pièces' : 'Les objets de la pièce');
  nav.innerHTML = boutons.map((b, i) => `<button data-i="${i}">${txt(b.texte)}</button>`).join('');
  $('retour').hidden = lieu.id === 'maison';
  fleche('gauche', voisins.gauche); fleche('droite', voisins.droite);
  majBarre();
}
export function majBarre() {
  document.querySelectorAll('nav [data-i]').forEach((el, i) => {
    const b = boutons[i]; if (b.enfonce) el.setAttribute('aria-pressed', !!b.enfonce());
    el.classList.toggle('neuf', !!b.neuf?.());
  });
}
export function brancherBarre({ agir, aller }) {
  document.querySelector('nav').addEventListener('click', e => { const el = e.target.closest('[data-i]'); if (el && performance.now() - change > 350) agir(boutons[el.dataset.i].action); });
  $('retour').onclick = () => aller('maison');
  for (const c of ['gauche', 'droite']) $(c).onclick = e => aller(e.currentTarget.dataset.va);
}
