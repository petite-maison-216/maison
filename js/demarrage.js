// Ouvre la porte. Trois cas :
//   sur le PC (localhost), les textes et photos du dossier salon/ sont utilisés directement ;
//   sur un appareil déjà venu, ce qu'il a gardé suffit pour ouvrir tout de suite ;
//   sinon on demande le code secret, et le contenu arrive du Drive.
import { possible, aCode } from './drive/liaison.js';
import { fil, charger, recevoir, poserContenu, demarrer } from './drive/fil.js';
import { demanderCode } from './interface/code.js';
import { retenirLocal } from './interface/socle.js';

const attente = document.getElementById('attente');
const h = new Date().getHours(); document.body.classList.toggle('nuit', h < 8 || h >= 18);

// la barre du téléphone prend la couleur du ciel
const barre = document.querySelector('meta[name=theme-color]'), suivreLeCiel = () => { barre.content = document.body.classList.contains('nuit') ? '#2a2150' : '#a9dfe0'; };
suivreLeCiel(); new MutationObserver(suivreLeCiel).observe(document.body, { attributeFilter: ['class'] });

const fichier = src => new Promise(oui => { const s = document.createElement('script'); s.src = src; s.onload = () => oui(true); s.onerror = () => oui(false); document.head.append(s); });

async function ouvrir() {
  let aJour = false;
  const surLePc = window.ESSAI_PC || (!window.ADRESSE_ESSAI && ['localhost', '127.0.0.1'].includes(location.hostname));
  if (surLePc && await fichier('salon/souvenirs.js') && await fichier('salon/photos.js')) {
    fil.local = true; retenirLocal(); await charger();
  } else {
    garderLaPage().catch(() => {});
    if (!possible) { attente.textContent = "La maison n'est pas encore reliée au Drive."; return; }
    const pret = await charger();
    if (!pret || !aCode()) {
      await demanderCode(attente, async (r, dire) => {
        if (!r.socle.textes) throw new Error('vide');
        await recevoir(r, (fait, total) => dire(fait < total ? `J'accroche les photos… ${fait} sur ${total}` : 'La porte s\'ouvre…'));
      });
      attente.textContent = "La maison s'ouvre…"; aJour = true;
    }
    await poserContenu();
  }
  await import('./principal.js');
  if (possible) demarrer(aJour);
  if (!fil.local) navigator.storage?.persist?.().catch(() => {});   // demande au téléphone de ne pas effacer ce que la maison garde
}

// La page elle-même est gardée par sw.js, pour s'ouvrir sans réseau. Ce fichier n'existe que dans la version en ligne.
// Une nouvelle version n'est prise qu'une fois la maison ouverte, et sert à l'ouverture suivante.
async function garderLaPage() {
  if (!('serviceWorker' in navigator)) return;
  const r = await navigator.serviceWorker.register('sw.js'), prendre = async () => { await ouverte; r.waiting?.postMessage('maintenant'); };
  if (r.waiting) prendre();
  r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', prendre));
  const regarder = () => r.update().catch(() => {}); regarder();   // sans ça, le navigateur peut attendre longtemps avant de voir une nouvelle version
  document.addEventListener('visibilitychange', () => { if (!document.hidden) regarder(); });
}
const ouverte = ouvrir();
ouverte.catch(x => { console.error(x); attente.textContent = "La porte est coincée. Recharge la page."; });
