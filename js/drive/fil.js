// Le fil entre la maison et le Drive : ce qu'on sait déjà, ce qui part, ce qui arrive.
// La page affiche tout de suite ce que l'appareil a gardé, puis se met à jour derrière.
import * as memoire from './memoire.js';
import { appeler, aCode, oublierCode } from './liaison.js';
import { enBlob, enTexte, rapetisser, PETITE, GRANDE } from './images.js';

export const fil = {
  relie: false, local: false,                    // relié au Drive ; local : page ouverte sur le PC, avec les fichiers du dossier salon
  moi: { id: 0, nom: '' }, autre: { id: 0, nom: '' },
  souvenirs: [],                                 // du plus récent au plus ancien, sans ceux dont l'image manque encore
  pensee: 0, lue: 0, decalage: 0,
  papiers: null,                                 // mots du frigo, restos et lettres ; null tant que le script ne les connaît pas
  partie: { t: 0, oui: false, lue: 0 },          // l'invitation à jouer reçue de l'autre ; oui : c'est sa réponse « j'arrive »
  get recue() { return this.pensee > this.lue; },
  get invite() { return this.partie.t > this.partie.lue; }
};
let serveur = [], attente = [], socle = { s: '', textes: null, images: {} }, recues = {}, n = -1, annoncee = 0, partieDite = 0;

const oreilles = {};
export const quand = (nom, f) => { (oreilles[nom] ||= []).push(f); };
const signaler = (nom, ...o) => (oreilles[nom] || []).forEach(f => f(...o));

// ---------- images ----------
const adresses = new Map();
const retenir = (cle, blob) => { const u = URL.createObjectURL(blob); adresses.set(cle, u); return u; };
async function image(cle) { if (adresses.has(cle)) return adresses.get(cle); const b = await memoire.lire('images', cle); return b ? retenir(cle, b) : ''; }

async function telecharger(cles, taille, range, surPas = () => {}) {
  const lots = []; for (let i = 0; i < cles.length; i += 5) lots.push(cles.slice(i, i + 5));
  const suite = async () => {
    for (let lot; (lot = lots.shift());) {
      let r; try { r = await appeler('images', { cles: lot, taille }, 90000); } catch (x) { if (x.motif === 'code') throw x; r = await appeler('images', { cles: lot, taille }, 90000); }
      for (const c of lot) if (r.images[c]) { let b = enBlob(r.images[c]); if (taille) b = await rapetisser(b, taille === 'petite' ? PETITE : GRANDE).catch(() => null); if (b) await range(c, b); }
      surPas(lot.length);
    }
  };
  await Promise.all([suite(), suite(), suite()]);
}

// La photo en grand, demandée seulement quand on l'ouvre.
export async function grande(cle) {
  if (!fil.souvenirs.some(s => s.id === cle)) return null;
  const k = cle + '.g', deja = await image(k); if (deja) return deja;
  await telecharger([cle], 'grande', (c, b) => { retenir(k, b); return memoire.ecrire('images', k, b); });
  return image(k);
}

// ---------- le contenu ----------
const jolieDate = d => { const [a, m, j] = d.split('-').map(Number); return new Date(a, m - 1, j).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); };
async function publier() {
  const liste = [];
  for (const s of [...serveur, ...attente.filter(e => !serveur.some(s => s.id === e.id))]) {
    const u = await image(s.id); if (!u) continue; liste.push(s); window.PHOTOS[s.id] = u;
    const date = s.date ? jolieDate(s.date) : '', nom = s.de === fil.moi.id ? fil.moi.nom : fil.autre.nom;
    window.SOUVENIRS[s.id] = { titre: s.lieu || date || 'Une photo', date: s.lieu ? date : '', mot: s.mot, signe: nom ? `Déposée par ${nom}` : '', legende: s.lieu || date };
  }
  fil.souvenirs = liste.sort((a, b) => b.quand - a.quand); signaler('souvenirs');
}
const sauver = () => memoire.ecrire('divers', 'contenu', { moi: fil.moi, autre: fil.autre, n, souvenirs: serveur, socle, recues, pensee: fil.pensee, lue: fil.lue, partie: fil.partie, papiers: fil.papiers });

function lampe(r) {
  fil.decalage = r.maintenant - Date.now(); fil.pensee = Math.max(fil.pensee, r.pensee); fil.lue = Math.max(fil.lue, r.lue);
  if (fil.recue && fil.pensee > annoncee) { annoncee = fil.pensee; signaler('pensee'); }
  const p = r.partie; if (!p) return;                                       // un script plus ancien ne connaît pas encore les invitations
  fil.partie = { t: p.t, oui: p.oui, lue: Math.max(fil.partie.lue, p.lue) };
  if (fil.invite && p.t > partieDite) { partieDite = p.t; signaler('partie'); }
}

// Ce que l'appareil avait gardé. Rend vrai s'il y a de quoi ouvrir la maison sans attendre.
export async function charger() {
  const c = await memoire.lire('divers', 'contenu').catch(() => null);
  for (const e of await memoire.tout('envois').catch(() => [])) { retenir(e.id, e.petite); retenir(e.id + '.g', e.grande); attente.push(e); }
  if (!c) return false;
  fil.moi = c.moi; fil.autre = c.autre; fil.pensee = c.pensee; fil.lue = c.lue; fil.partie = c.partie || fil.partie; fil.papiers = c.papiers || null; n = c.n; serveur = c.souvenirs; socle = c.socle; recues = c.recues; fil.relie = aCode();
  return !!socle.textes && Object.keys(socle.images).every(k => recues[k]);
}

// La réponse complète du script : on range tout, et on va chercher les images qui manquent.
export async function recevoir(r, surPas) {
  const premiere = !fil.relie; fil.moi = r.moi; fil.autre = r.autre; serveur = r.souvenirs; socle = r.socle; fil.papiers = r.papiers || null; fil.relie = true;
  if (!fil.local) {
    const cles = Object.keys(socle.images).filter(k => recues[k] !== socle.images[k]); let fait = 0; surPas?.(0, cles.length);
    await telecharger(cles.map(k => 's.' + k), '', async (c, b) => { const k = c.slice(2); await memoire.ecrire('images', c, b); adresses.delete(c); recues[k] = socle.images[k]; }, p => surPas?.(fait += p, cles.length));
  }
  n = r.n; await sauver(); if (premiere) signaler('relie'); signaler('papiers'); lampe(r);
}

// Les textes et les photos du salon, quand la page n'est pas ouverte sur le PC.
export async function poserContenu() {
  Object.assign(window, JSON.parse(JSON.stringify(socle.textes))); window.PHOTOS = {};
  for (const k in socle.images) { const u = await image('s.' + k); if (u) window.PHOTOS[k] = u; }
}
export const socleDrive = () => socle;
export const socleEnvoye = (s, images, textes) => { socle = { s, images, textes }; return sauver(); };

// Les petites photos déposées, par paquets, sans faire attendre.
let essais = 0;
async function completer() {
  await publier();
  const manque = []; for (const s of serveur) if (!await image(s.id)) manque.push(s.id);
  if (!manque.length || essais > 4) return; essais++;
  let i = 0; await telecharger(manque, 'petite', async (c, b) => { retenir(c, b); await memoire.ecrire('images', c, b); i++; }, () => { if (i) { i = 0; return publier(); } });
}

// ---------- déposer ----------
const nouvelId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(o => 'abcdefghijklmnopqrstuvwxyz234567'[o & 31]).join('');
export async function deposer({ grande, petite, date, lieu, mot }) {
  const s = { id: nouvelId(), type: 'photo', de: fil.moi.id, quand: Date.now() + fil.decalage, date, lieu, mot, grande, petite };
  await memoire.ecrire('envois', s.id, s).catch(() => {});   // gardée ici tant qu'elle n'est pas arrivée
  retenir(s.id, petite); retenir(s.id + '.g', grande); attente.push(s); await publier(); envoyer();
}
let envoi = false;
async function envoyer() {
  if (envoi || !fil.relie) return; envoi = true;
  try {
    for (const s of [...attente]) {
      if (s.refusee) continue;
      try {
        const r = await appeler('deposer', { id: s.id, date: s.date, lieu: s.lieu, mot: s.mot, grande: await enTexte(s.grande), petite: await enTexte(s.petite) }, 120000);
        await memoire.ecrire('images', s.id, s.petite).catch(() => {}); await memoire.ecrire('images', s.id + '.g', s.grande).catch(() => {});
        await memoire.oter('envois', s.id).catch(() => {});
        attente = attente.filter(e => e.id !== s.id); if (!serveur.some(e => e.id === s.id)) serveur.push(r.souvenir); if (r.n === n + 1) n = r.n;
        await sauver(); await publier(); signaler('envoye');
      } catch (x) {
        if (x.motif === 'code') throw x;
        if (x.motif === 'image' || x.motif === 'envoi') s.refusee = true;
        signaler('envoiRate', x.motif); if (!s.refusee) { suivant(20000); break; }
      }
    }
  } catch (x) { if (x.motif === 'code') fermer(); } finally { envoi = false; }
}

// ---------- les papiers : un mot, un resto, une lettre ----------
export const aujourdhui = () => new Date(Date.now() + fil.decalage).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });   // AAAA-MM-JJ
export const nouveauPapier = nouvelId;
export async function ecrire(p) {
  const r = await appeler('ecrire', p, 30000), l = fil.papiers ||= [], i = l.findIndex(x => x.id === p.id); i < 0 ? l.push(r.papier) : l[i] = r.papier;
  if (r.n === n + 1) n = r.n; await sauver().catch(() => {}); signaler('papiers');
}
export async function classer(id, etat) {
  const r = await appeler('classer', { id, etat }, 30000), p = fil.papiers.find(x => x.id === id);
  if (etat === 'range') fil.papiers = fil.papiers.filter(x => x.id !== id); else if (p) p.etat = etat;
  if (r.n === n + 1) n = r.n; await sauver().catch(() => {}); signaler('papiers');
}
// une lettre arrive à sa date : son texte est encore chez le script
const aOuvrir = () => fil.papiers?.some(p => p.ferme && p.ouvre <= aujourdhui());

// ---------- « Je pense à toi » ----------
export async function penser() { lampe(await appeler('penser', {}, 25000)); }
export function lirePensee() { fil.lue = fil.pensee; sauver(); appeler('lampeVue', { jusqua: fil.pensee }).then(lampe, () => {}); }

// ---------- « Une partie ce soir ? », et la réponse ----------
export async function inviter(oui) { lampe(await appeler('inviter', { oui }, 25000)); }
export function lirePartie() { fil.partie.lue = fil.partie.t; sauver(); appeler('partieVue', { jusqua: fil.partie.t }).then(lampe, () => {}); }

// ---------- regarder régulièrement s'il y a du nouveau ----------
const CALME = 25000; let minuterie, releve = false, premier = true, delai = CALME, touche = Date.now();
const suivant = ms => { clearTimeout(minuterie); if (!document.hidden) minuterie = setTimeout(relever, ms); };
async function relever() {
  if (releve) return; releve = true; clearTimeout(minuterie);
  try {
    if (premier) { await recevoir(await appeler('ouvrir')); premier = false; await completer(); }
    else {
      const r = await appeler('etat'); lampe(r);
      if (r.n !== n || aOuvrir()) { await recevoir(await appeler('ouvrir')); essais = 0; await completer(); } else if (fil.souvenirs.length < serveur.length) await completer();
    }
    delai = CALME; envoyer();
  } catch (x) { if (x.motif === 'code') { fermer(); return; } if (!x.motif) console.warn(x); delai = Math.min(delai * 2, 300000); } finally { releve = false; }
  suivant(Date.now() - touche > 600000 ? Math.max(delai, 60000) : delai);
}
// aJour : la maison vient d'être reçue en entier, il ne manque que les petites photos
export function demarrer(aJour) {
  if (!aCode()) return; premier = !aJour; publier().then(() => { signaler('papiers'); return relever(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(minuterie); else { touche = Date.now(); relever(); } });
  addEventListener('pointerdown', () => { touche = Date.now(); }, { passive: true }); addEventListener('online', () => relever());
}

// Le code ne marche plus (il a été changé) : on efface ce que l'appareil avait gardé, sauf les photos pas encore parties.
async function fermer() {
  oublierCode(); fil.relie = false; clearTimeout(minuterie); if (fil.local) { signaler('relie'); return; }
  await memoire.vider('divers').catch(() => {}); await memoire.vider('images').catch(() => {}); location.reload();
}
