// Petits messages et fenêtres.
import { grande } from '../drive/fil.js';

export const $ = i => document.getElementById(i);
export const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;   // un PC : on clique, on ne touche pas
export const txt = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const relire = o => window.RELECTURE && o.brouillon ? `<span class="relire">${txt(window.TEXTES.relire)}</span>` : '';

let minuteur;
export function dire(t, ms = 3200) {
  const b = $('bulle'); b.textContent = t; b.classList.add('la');
  clearTimeout(minuteur); minuteur = setTimeout(() => b.classList.remove('la'), ms);
}

// un double-clic, ou un texte sélectionné jusqu'en dehors de la fenêtre, ne doit pas la refermer
let ouverteA = 0, dehors = false;
export function deplier(d) { if (!d.open) { ouverteA = performance.now(); d.showModal(); } }
export function montrer(html) { $('d-corps').innerHTML = html; deplier($('d')); $('d-corps').scrollTop = 0; }
export const fermer = () => $('d').close();
export const fenetreOuverte = () => !!document.querySelector('dialog[open]');

for (const d of [$('d'), $('album')]) {
  d.querySelector('.fermer').onclick = () => d.close();
  d.addEventListener('pointerdown', e => { dehors = e.target === d && performance.now() - ouverteA > 450; });
  d.addEventListener('click', e => { if (e.target === d && dehors) d.close(); });
}

export function photo(cle, legende) {
  const s = window.SOUVENIRS[cle] || {}, titre = txt(s.titre || legende || 'Souvenir');
  montrer(`<h2>${titre}</h2><p class="date">${txt(s.date || '')}</p>
    ${[cle, ...(s.autres || [])].filter(c => window.PHOTOS[c]).map(c => `<img src="${window.PHOTOS[c]}" alt="${titre}">`).join('')}
    ${s.mot ? `<p class="mot">${txt(s.mot)}</p>${relire(s)}` : ''}${s.signe ? `<p class="signe">${txt(s.signe)}</p>` : ''}`);
  if (s.signe === undefined) return;
  // photo déposée : la petite s'affiche tout de suite, la grande la remplace dès qu'elle est là
  const i = $('d-corps').querySelector('img'); i.classList.add('petite');
  grande(cle).then(u => { if (u) { i.src = u; i.classList.remove('petite'); } }, () => { /* pas de réseau : la petite reste */ });
}
