// Le tiroir des lettres scellées. Une lettre s'écrit maintenant et s'ouvre à sa date : avant, son texte ne quitte pas le Drive.
import { $, txt, montrer } from './fenetres.js';
import { nomDe, pret, attente, RATE } from './papiers.js';
import { fil, ecrire, nouveauPapier, aujourdhui } from '../drive/fil.js';
import { remplir } from './lampe.js';

const T = () => window.TEXTES.chambre.lettres;
const lettres = () => (fil.papiers || []).filter(p => p.genre === 'lettre').sort((a, b) => a.ouvre < b.ouvre ? -1 : a.ouvre > b.ouvre ? 1 : a.quand - b.quand);
const enJour = d => { const [a, m, j] = d.split('-').map(Number); return new Date(a, m - 1, j); };
const jolie = d => enJour(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
const dans = d => { const n = Math.round((enJour(d) - enJour(aujourdhui())) / 864e5); return n === 1 ? 'demain' : `dans ${n} jours`; };
const scellee = p => p.ouvre > aujourdhui();

// ce que l'appareil a déjà lu : le sceau reste fermé jusqu'à la première lecture
const CLE = 'maison-lues', BROUILLON = 'maison-lettre';
const lire = c => { try { return localStorage.getItem(c); } catch { return null; } }, garder = (c, v) => { try { v ? localStorage.setItem(c, v) : localStorage.removeItem(c); } catch { /* mémoire bloquée */ } };
let lues = []; try { lues = JSON.parse(lire(CLE)) || []; } catch { /* rien de lu */ }
const aLire = p => p.de !== fil.moi.id && !scellee(p) && !p.ferme && !lues.includes(p.id);
export const lettreALire = () => fil.relie && lettres().some(aLire);

const ligne = p => {
  const moi = p.de === fil.moi.id, neuve = aLire(p);
  return `<li><button data-lettre="${p.id}" class="${neuve ? 'neuve' : ''}"><i class="enveloppe ${scellee(p) || p.ferme || neuve ? '' : 'ouverte'}" aria-hidden="true"></i>
    <span><b>${txt(moi ? `Pour ${fil.autre.nom || "l'autre"}` : `De ${fil.autre.nom || "l'autre"}`)}${moi && p.titre ? ` : ${txt(p.titre)}` : ''}</b>${scellee(p) || p.ferme ? `S'ouvre le ${jolie(p.ouvre)}${scellee(p) ? `, ${dans(p.ouvre)}` : ''}` : neuve ? 'Tu peux l\'ouvrir' : `Ouverte le ${jolie(p.ouvre)}`}</span></button></li>`;
};
export function ouvrirLettres(message) {
  if (!pret()) { montrer(`<h2>${txt(T().titre)}</h2>${attente()}`); return; }
  const l = lettres(); montrer(`<h2>${txt(T().titre)}</h2><p>${txt(l.length ? T().intro : T().vide)}</p><ul class="disques" id="lettres">${l.map(ligne).join('')}</ul><p><button class="fort" id="lettre-ecrire">Écrire une lettre</button></p><p role="status">${typeof message === 'string' ? txt(message) : ''}</p>`);
  $('lettre-ecrire').onclick = () => rediger();
}
export function majLettres() { const u = $('lettres'); if (u) u.innerHTML = lettres().map(ligne).join(''); }

function montrerLettre(p) {
  const neuve = aLire(p), moi = p.de === fil.moi.id; if (neuve) { lues.push(p.id); garder(CLE, JSON.stringify(lues)); }
  montrer(`<div class="lettre ${neuve ? 'decachetee' : ''}">${p.titre ? `<h2>${txt(p.titre)}</h2>` : ''}<p class="date">${jolie(p.ouvre)}</p><div class="corps">${txt(p.texte)}</div><p class="signe">${txt(moi ? 'Ta lettre' : nomDe(p.de))}</p></div>
    <p class="actions">${moi && scellee(p) ? '<button class="fort" id="lettre-corriger">Corriger</button>' : ''}<button class="doux" id="lettre-retour">Revenir au tiroir</button></p>`);
  $('lettre-retour').onclick = () => ouvrirLettres(); if ($('lettre-corriger')) $('lettre-corriger').onclick = () => rediger(p);
}
$('d-corps').addEventListener('click', e => {
  const b = e.target.closest('[data-lettre]'), p = b && lettres().find(x => x.id === b.dataset.lettre); if (!p) return;
  if (p.ferme) { b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); b.querySelector('span').lastChild.textContent = scellee(p) ? remplir(T().scellee).replace('{date}', jolie(p.ouvre)) : T().arrive; return; }
  montrerLettre(p);
});

// Écrire, ou corriger une lettre encore scellée. Ce qui est tapé est gardé sur l'appareil jusqu'à l'envoi.
function rediger(p) {
  const demain = new Date(enJour(aujourdhui()).getTime() + 36e5 * 30), min = `${demain.getFullYear()}-${String(demain.getMonth() + 1).padStart(2, '0')}-${String(demain.getDate()).padStart(2, '0')}`;
  let b = {}; if (!p) try { b = JSON.parse(lire(BROUILLON)) || {}; } catch { /* pas de brouillon */ }
  const v = p || b, id = p?.id || b.id || nouveauPapier();
  montrer(`<h2>${p ? 'Corriger la lettre' : 'Écrire une lettre'}</h2><form id="lettre" class="formulaire">
    <label for="lettre-ouvre">Elle s'ouvrira le</label><input id="lettre-ouvre" type="date" min="${min}" required value="${txt(v.ouvre >= min ? v.ouvre : '')}">
    <label for="lettre-titre">Un titre</label><input id="lettre-titre" type="text" maxlength="80" autocomplete="off" placeholder="Facultatif" value="${txt(v.titre || '')}">
    <label for="lettre-texte">Ta lettre</label><textarea id="lettre-texte" class="plume" rows="9" maxlength="12000" required>${txt(v.texte || '')}</textarea>
    <button class="fort">${p ? 'Resceller' : 'Sceller la lettre'}</button><p role="status">${p || !b.texte ? '' : 'Ton brouillon était gardé ici.'}</p></form>`);
  const f = $('lettre'), etat = f.querySelector('[role=status]'), bouton = f.querySelector('button'), contenu = () => ({ id, ouvre: $('lettre-ouvre').value, titre: $('lettre-titre').value.trim(), texte: $('lettre-texte').value.trim() });
  if (!p) f.addEventListener('input', () => { const c = contenu(); garder(BROUILLON, c.texte || c.titre ? JSON.stringify(c) : ''); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (bouton.disabled) return; const c = contenu(); if (!c.texte) { etat.textContent = 'La lettre est encore vide.'; return; } bouton.disabled = true; etat.textContent = 'Je fais fondre la cire…';
    try { await ecrire({ genre: 'lettre', ...c }); if (!p) garder(BROUILLON, ''); ouvrirLettres(T().envoyee.replace('{date}', jolie(c.ouvre))); }
    catch (x) { console.warn(x); bouton.disabled = false; etat.textContent = x.motif === 'ouverte' ? 'Trop tard : cette lettre est déjà ouverte.' : `${RATE} Ton texte est gardé ici.`; }
  });
}
