// Ce qui est arrivé depuis la dernière visite : la liste de départ, puis ce que l'autre dépose.
// L'appareil retient ce qui a déjà été vu.
const CLE = 'maison-vus';
let vus = null;
try { vus = JSON.parse(localStorage.getItem(CLE)); } catch { /* mémoire bloquée : tout sera neuf */ }
export const premiereVisite = !Array.isArray(vus);
const deja = new Set(premiereVisite ? [] : vus);

const contenu = {
  salon: [...new Set(window.ALBUM.flatMap(p => p.photos.map(([c]) => 'photo:' + c)))].concat(window.DISQUES.map(d => 'chanson:' + d.nom)),
  entree: ['objet:tshirt'],
  // les autres pièces s'ouvrent quand leurs textes sont arrivés
  ...(window.TEXTES.cuisine ? { cuisine: ['objet:cookies', 'objet:tarte'] } : {}),
  ...(window.TEXTES.chambre ? { chambre: ['objet:doudou', 'objet:bijou', 'objet:coeur'] } : {}),
  ...(window.TEXTES.jeu ? { jeu: ['objet:ecran', 'objet:maillot', 'objet:voiture'] } : {})
};
// photo de l'arrivée : la boîte aux lettres garde sa liste toute la visite
export const courrier = Object.entries(contenu)
  .map(([piece, ids]) => ({ piece, ids: ids.filter(i => !deja.has(i)) })).filter(c => c.ids.length);

const aVoir = new Set(courrier.map(c => c.piece));
export const nouveau = piece => aVoir.has(piece);

// Quelque chose vient d'arriver dans une pièce. Rend vrai si on ne l'avait encore jamais vu.
export function arriver(piece, id) {
  if (contenu[piece].includes(id)) return false;
  contenu[piece].push(id); if (deja.has(id)) return false;
  aVoir.add(piece); const c = courrier.find(x => x.piece === piece); if (c) c.ids.push(id); else courrier.push({ piece, ids: [id] });
  return true;
}
export function marquerVu(piece) {
  if (!aVoir.delete(piece)) return;
  contenu[piece].forEach(i => deja.add(i));
  try { localStorage.setItem(CLE, JSON.stringify([...deja])); } catch { /* tant pis */ }
}
