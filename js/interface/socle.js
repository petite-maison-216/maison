// Sur le PC seulement : envoyer dans le Drive les textes et les photos du salon, pour que les téléphones les aient.
import { $, montrer } from './fenetres.js';
import { fil, socleDrive, socleEnvoye } from '../drive/fil.js';
import { appeler } from '../drive/liaison.js';

// Une petite signature pour savoir si quelque chose a changé depuis le dernier envoi.
function signer(t) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36);
}
let local = null;
export function retenirLocal() {
  const textes = JSON.parse(JSON.stringify({ RELECTURE: window.RELECTURE, SOUVENIRS: window.SOUVENIRS, ALBUM: window.ALBUM, DISQUES: window.DISQUES, TEXTES: window.TEXTES }));
  const photos = Object.fromEntries(Object.entries(window.PHOTOS).map(([c, u]) => [c, u.slice(u.indexOf(',') + 1)]));
  local = { textes, s: signer(JSON.stringify(textes)), photos };
}
const aEnvoyer = () => { const d = socleDrive(); return Object.entries(local.photos).map(([cle, image]) => ({ cle, image, s: signer(image) })).filter(p => d.images[p.cle] !== p.s); };
export const socleARanger = () => !!local && fil.relie && fil.moi.id === 1 && (socleDrive().s !== local.s || aEnvoyer().length > 0);

export function ouvrirSocle(fini) {
  const photos = aEnvoyer();
  montrer(`<h2>La maison dans ton Drive</h2><p>${photos.length ? `${photos.length} photo${photos.length > 1 ? 's' : ''} et les textes de la maison` : 'Les textes de la maison'} vont partir dans ton dossier « Notre maison ». Les fichiers restent privés : seuls les appareils qui ont un code peuvent les voir.</p>
    <p><button class="fort" id="socle-va">Envoyer</button></p><p role="status" id="socle-etat"></p>`);
  $('socle-va').onclick = async e => {
    e.target.disabled = true; const etat = t => { const p = $('socle-etat'); if (p) p.textContent = t; };
    try {
      const images = { ...socleDrive().images }; let i = 0;
      for (const p of photos) { etat(`Photo ${++i} sur ${photos.length}…`); await appeler('socleImage', p, 90000); images[p.cle] = p.s; }
      etat('Les textes…'); await appeler('socleTextes', { textes: local.textes, s: local.s }, 60000); await socleEnvoye(local.s, images, local.textes);
      etat("C'est rangé. Les téléphones peuvent ouvrir la maison."); fini();
    } catch (x) { etat("L'envoi s'est arrêté. Réessaie : ce qui est déjà parti ne repartira pas."); console.warn(x); e.target.disabled = false; await socleRelu(); }
  };
}
// après un arrêt, on redemande au Drive ce qu'il a vraiment reçu
async function socleRelu() { try { const r = await appeler('ouvrir'); await socleEnvoye(r.socle.s, r.socle.images, r.socle.textes); } catch { /* au prochain essai */ } }
