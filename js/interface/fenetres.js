// Petits messages et fenêtres.
import { grande } from '../drive/fil.js';

export const $ = i => document.getElementById(i);
export const txt = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const relire = o => window.RELECTURE && o.brouillon ? `<span class="relire">${txt(window.TEXTES.relire)}</span>` : '';

let minuteur;
export function dire(t, ms = 3200) {
  const b = $('bulle'); b.textContent = t; b.classList.add('la');
  clearTimeout(minuteur); minuteur = setTimeout(() => b.classList.remove('la'), ms);
}

export function montrer(html) { $('d-corps').innerHTML = html; if (!$('d').open) $('d').showModal(); $('d-corps').scrollTop = 0; }
export const fermer = () => $('d').close();
export const fenetreOuverte = () => !!document.querySelector('dialog[open]');

for (const d of [$('d'), $('album')]) {
  d.querySelector('.fermer').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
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
