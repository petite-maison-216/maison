// L'album : une page par moment, on fait glisser pour tourner. La page laissée vide se remplit avec les photos déposées.
import { $, txt, relire, photo, deplier } from './fenetres.js';
import { fil } from '../drive/fil.js';
import { ouvrirDepot } from './deposer.js';

const pages = $('pages'), libre = window.ALBUM.findIndex(p => !p.photos.length);

function dessiner() {
  pages.innerHTML = window.ALBUM.map((p, i) => {
    const depots = i === libre ? fil.souvenirs.map(s => [s.id, window.SOUVENIRS[s.id].legende]) : [], photos = [...p.photos, ...depots];
    const vides = depots.length ? ['Et la prochaine ?'] : ['La prochaine photo', "Et celle d'après"];
    return `<section class="page"><h2>${txt(p.titre)}</h2>
  <p>${txt(depots.length && p.rempli || p.texte)}</p>${relire(p)}
  <div class="photos ${photos.length === 1 && i !== libre ? 'une' : ''}">${i === libre && depots.length ? case_(vides[0]) : ''}${photos.map(([c, l]) => `<figure><button data-p="${txt(c)}" data-l="${txt(l)}"><img loading="lazy" src="${window.PHOTOS[c]}" alt="${txt(l)}"></button><figcaption>${txt(l)}</figcaption></figure>`).join('')}${i === libre && !depots.length ? vides.map(case_).join('') : ''}</div></section>`;
  }).join('');
}
const case_ = t => fil.relie ? `<button class="vide" data-depot>${txt(t)}</button>` : `<div class="vide">${txt(t)}</div>`;
dessiner();
// une photo vient d'arriver : on redessine sans changer de page
export function majAlbum() { const x = pages.scrollLeft, y = [...pages.children].map(p => p.scrollTop); dessiner(); pages.scrollLeft = x; [...pages.children].forEach((p, i) => { p.scrollTop = y[i] || 0; }); if ($('album').open) majPage(); }

const num = () => Math.round(pages.scrollLeft / (pages.clientWidth || 1));
const aller = n => pages.children[n]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
function majPage() {
  const n = num(); $('num').textContent = `${n + 1} sur ${pages.children.length}`;
  $('prec').disabled = n === 0; $('suiv').disabled = n === pages.children.length - 1;
}
pages.addEventListener('scroll', majPage, { passive: true });
$('prec').onclick = () => aller(num() - 1); $('suiv').onclick = () => aller(num() + 1);
$('album').addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); aller(num() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); aller(num() - 1); } });
pages.addEventListener('click', e => { if (e.target.closest('[data-depot]')) { ouvrirDepot(); return; } const b = e.target.closest('[data-p]'); if (b) photo(b.dataset.p, b.dataset.l); });

export function ouvrirAlbum() { deplier($('album')); majPage(); pages.focus({ preventScroll: true }); }
