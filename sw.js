// Garde la page sur l'appareil : elle s'ouvre tout de suite, même sans réseau. Fabriqué par outils/preparer.ps1.
// Les photos et les textes ne passent pas par ici : ils viennent du Drive, après le code secret.
const CASE = 'page-47460faa4717';
const FICHIERS = ['./', 'fixe/RoundedBoxGeometry.js', 'fixe/caveat.woff2', 'fixe/fredoka.woff2', 'fixe/icone-180.png', 'fixe/icone-192.png', 'fixe/icone-512.png', 'fixe/nunito.woff2', 'fixe/polices.css', 'fixe/three.module.min.js', 'js/demarrage.js', 'js/drive/adresse.js', 'js/drive/fil.js', 'js/drive/images.js', 'js/drive/liaison.js', 'js/drive/memoire.js', 'js/effets.js', 'js/interface/album.js', 'js/interface/barre.js', 'js/interface/code.js', 'js/interface/courrier.js', 'js/interface/deposer.js', 'js/interface/disques.js', 'js/interface/fenetres.js', 'js/interface/lampe.js', 'js/interface/lettres.js', 'js/interface/papiers.js', 'js/interface/partie.js', 'js/interface/socle.js', 'js/lumiere.js', 'js/maison.js', 'js/nouveautes.js', 'js/outils.js', 'js/pieces/chambre/commode.js', 'js/pieces/chambre/doudou.js', 'js/pieces/chambre/index.js', 'js/pieces/chambre/meubles.js', 'js/pieces/chambre/murs.js', 'js/pieces/commun.js', 'js/pieces/cuisine/electro.js', 'js/pieces/cuisine/index.js', 'js/pieces/cuisine/meubles.js', 'js/pieces/cuisine/mur-droit.js', 'js/pieces/cuisine/murs.js', 'js/pieces/cuisine/table.js', 'js/pieces/entree/boite-aux-lettres.js', 'js/pieces/entree/escalier.js', 'js/pieces/entree/index.js', 'js/pieces/entree/manteaux.js', 'js/pieces/entree/murs.js', 'js/pieces/jeu/bureau.js', 'js/pieces/jeu/coins.js', 'js/pieces/jeu/combles.js', 'js/pieces/jeu/ecrans.js', 'js/pieces/jeu/index.js', 'js/pieces/jeu/vitrine.js', 'js/pieces/salon/chien.js', 'js/pieces/salon/corde.js', 'js/pieces/salon/index.js', 'js/pieces/salon/meubles.js', 'js/pieces/salon/murs.js', 'js/pieces/salon/musique.js', 'js/pieces/salon/paquet.js', 'js/plan.js', 'js/principal.js', 'js/sculpture.js', 'js/vue.js', 'manifest.webmanifest', 'style.css'];
const racine = new URL('./', self.location).pathname;

// tout ou rien : si un seul fichier manque, l'ancienne version reste en place
self.addEventListener('install', e => e.waitUntil(caches.open(CASE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'maintenant') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('page-') && k !== CASE).map(k => caches.delete(k))))));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(racine)) return;
  const page = u.pathname === racine || u.pathname === racine + 'index.html';
  e.respondWith(caches.open(CASE).then(c => c.match(page ? racine : u.pathname)).then(r => r || fetch(e.request)));
});
