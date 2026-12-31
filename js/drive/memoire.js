// Ce que l'appareil garde pour ouvrir la maison tout de suite, même sans réseau :
//   divers : le contenu (textes, liste des souvenirs) ; images : les photos déjà vues ; envois : les photos pas encore parties.
const CASES = ['divers', 'images', 'envois'];
const secours = Object.fromEntries(CASES.map(c => [c, new Map()]));   // si le navigateur refuse de garder quoi que ce soit
let base;

function ouvrir() {
  return base ||= new Promise(oui => {
    setTimeout(() => oui(null), 4000);
    try {
      const r = indexedDB.open('maison', 1);
      r.onupgradeneeded = () => CASES.forEach(c => r.result.createObjectStore(c));
      r.onsuccess = () => oui(r.result); r.onerror = r.onblocked = () => oui(null);
    } catch { oui(null); }
  });
}
async function faire(c, mode, f, sinon) {
  const b = await ouvrir(); if (!b) return sinon(secours[c]);
  return new Promise((oui, non) => {
    const t = b.transaction(c, mode), r = f(t.objectStore(c));
    t.oncomplete = () => oui(r?.result); t.onerror = t.onabort = () => non(t.error);
  });
}

export const lire = (c, k) => faire(c, 'readonly', s => s.get(k), m => m.get(k));
export const ecrire = (c, k, v) => faire(c, 'readwrite', s => { s.put(v, k); }, m => { m.set(k, v); });
export const oter = (c, k) => faire(c, 'readwrite', s => { s.delete(k); }, m => { m.delete(k); });
export const tout = c => faire(c, 'readonly', s => s.getAll(), m => [...m.values()]);
export const vider = c => faire(c, 'readwrite', s => { s.clear(); }, m => { m.clear(); });
