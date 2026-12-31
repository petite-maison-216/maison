// Déposer une photo : on choisit, on dit où, quand et pourquoi, et elle part.
import { $, montrer, fermer, dire, souris } from './fenetres.js';
import { deposer } from '../drive/fil.js';
import { reduire, datePrise } from '../drive/images.js';

// sur un PC, on peut aussi lâcher une photo n'importe où sur la maison
export function accepterGlisser(possible) {
  const fichiers = e => e.dataTransfer?.types.includes('Files');
  addEventListener('dragover', e => { if (fichiers(e)) e.preventDefault(); });
  addEventListener('drop', e => {
    if (!fichiers(e)) return; e.preventDefault();   // sinon le navigateur quitte la maison pour afficher la photo
    const photo = [...e.dataTransfer.files].find(f => f.type.startsWith('image/') || HEIC.test(f.name)); if (!photo || !possible()) return;
    if (!$('depot') || !$('d').open) ouvrirDepot(); prendre(photo);
  });
}
const HEIC = /\.hei[cf]$/i; let prendre = () => {};
const CHOISIR = souris ? 'Choisir une photo, ou la glisser ici' : 'Choisir une photo';

export function ouvrirDepot() {
  const jour = new Date(), auj = `${jour.getFullYear()}-${String(jour.getMonth() + 1).padStart(2, '0')}-${String(jour.getDate()).padStart(2, '0')}`;
  montrer(`<h2>Déposer une photo</h2><form id="depot">
    <label class="choix" for="depot-photo"><span>${CHOISIR}</span><img alt="" hidden></label><input id="depot-photo" type="file" accept="image/*">
    <label for="depot-lieu">Où c'était ?</label><input id="depot-lieu" type="text" maxlength="80" autocomplete="off" placeholder="Facultatif">
    <label for="depot-date">Quel jour ?</label><input id="depot-date" type="date" max="${auj}">
    <label for="depot-mot">Un mot</label><textarea id="depot-mot" rows="3" maxlength="600" placeholder="Facultatif"></textarea>
    <p role="status"></p><button class="fort" disabled>Déposer dans la maison</button></form>`);
  const f = $('depot'), champ = $('depot-photo'), vue = f.querySelector('.choix img'), titre = f.querySelector('.choix span'), etat = f.querySelector('[role=status]'), bouton = f.querySelector('button');
  let prete = null, tour = 0;
  prendre = async photo => {
    const t = ++tour; prete = null; bouton.disabled = true; etat.textContent = 'Je prépare la photo…';
    try {
      const [r, d] = await Promise.all([reduire(photo), datePrise(photo)]); if (t !== tour) return;
      prete = r; const u = URL.createObjectURL(r.petite); vue.onload = () => URL.revokeObjectURL(u); vue.src = u; vue.hidden = false; titre.textContent = 'Changer de photo'; etat.textContent = ''; bouton.disabled = false;
      if (d && !$('depot-date').value) $('depot-date').value = d;
    } catch { if (t === tour) { etat.textContent = HEIC.test(photo.name) ? "Ce format (.heic) ne s'ouvre pas sur un PC. Dépose-la depuis l'iPhone, ou en JPEG." : "Cette photo ne s'ouvre pas ici. Essaie avec une autre."; vue.hidden = true; titre.textContent = CHOISIR; } }
  };
  champ.addEventListener('change', () => { if (champ.files[0]) prendre(champ.files[0]); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (!prete) return; const p = prete; prete = null; bouton.disabled = true;
    try { await deposer({ ...p, lieu: $('depot-lieu').value.trim(), date: $('depot-date').value, mot: $('depot-mot').value.trim() }); fermer(); dire(window.TEXTES.depot.part); }
    catch (x) { console.warn(x); prete = p; bouton.disabled = false; etat.textContent = "Ça n'a pas marché. Réessaie."; }
  });
}
