// Parler au script du Drive. Une seule adresse, toujours en POST : le code secret part dans le corps, jamais dans l'adresse.
import { ADRESSE } from './adresse.js';

const CLE = 'maison-code';
const garder = v => { try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch { /* mémoire bloquée : le code sera redemandé */ } };
let code = ''; try { code = localStorage.getItem(CLE) || ''; } catch { /* idem */ }

export const possible = !!ADRESSE;
export const aCode = () => !!code;
export const poserCode = c => { code = String(c).toLowerCase().replace(/[^a-z0-9]/g, ''); };
export const retenirCode = () => garder(code);
export const oublierCode = () => { code = ''; garder(''); };

// motif : 'code' (refusé), 'reseau' (pas de connexion), ou ce que répond le script
export class Refus extends Error { constructor(motif) { super(motif); this.motif = motif; } }

export async function appeler(action, donnees = {}, attente = 40000) {
  const stop = new AbortController(), m = setTimeout(() => stop.abort(), attente); let r;
  try {
    // text/plain : le navigateur envoie directement, sans demander d'autorisation que le script ne sait pas donner
    const rep = await fetch(ADRESSE, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...donnees, code, action }), credentials: 'omit', signal: stop.signal });
    r = await rep.json();
  } catch { throw new Refus('reseau'); } finally { clearTimeout(m); }
  if (!r?.ok) throw new Refus(r?.erreur || 'panne');
  return r;
}
