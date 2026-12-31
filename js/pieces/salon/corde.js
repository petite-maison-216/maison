// Salon : la corde à photos, sur le mur de droite. Les dernières photos déposées y pendent, la plus récente devant.
// Tant qu'il n'y en a aucune, il n'y a pas de corde : le salon reste comme au départ.
import { THREE, mail, boite, boule, doux } from '../../outils.js';

const PLACES = [2.9, 2.2, 1.55, .95, 3.55], Y = 2.8, L1 = .34, H1 = .4;   // de la plus récente à la plus ancienne

export function corde({ groupe, pose }, L) {
  const g = groupe(0, 0, 0); g.visible = false;
  const creux = z => Y - .13 * Math.sin((z - .3) / 3.9 * Math.PI);
  const fil = mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => { const z = .3 + 3.9 * i / 13; return new THREE.Vector3(L - .07, creux(z), z); })), 60, .008, 5), '#fff0d8'); fil.castShadow = false; pose(fil, 0, 0, 0, g);
  for (const z of [.3, 4.2]) pose(boule(.028, '#d9a441'), L - .05, Y, z, g);
  let pendues = [], cles = '';

  function pendre({ id, url }, i) {
    const p = groupe(L - .075, creux(PLACES[i]), PLACES[i], 'photo:' + id, g); p.rotation.y = -Math.PI / 2;
    const c = new THREE.Group(); p.add(c); c.rotation.z = [.05, -.06, .04, -.03, .07][i];
    pose(boite(L1, H1, .012, '#fffdf8', .005), 0, -H1 / 2 - .01, 0, c);
    const m = new THREE.MeshBasicMaterial({ color: '#efe3d6' }); pose(new THREE.Mesh(new THREE.PlaneGeometry(L1 - .05, L1 - .05), m), 0, -L1 / 2 - .012, .008, c);
    pose(boite(.028, .085, .03, ['#ee7a94', '#f2b632', '#4a9fa3'][i % 3], .006), 0, .01, .012, c);
    const im = new Image(); im.onload = () => {
      // vignette carrée ; la photo entière s'ouvre quand on la touche
      const k = document.createElement('canvas'), n = Math.min(im.naturalWidth, im.naturalHeight); k.width = k.height = 256;
      k.getContext('2d').drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, 256, 256);
      const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.needsUpdate = true; teinter();
    }; im.src = url;
    const zone = new THREE.Mesh(new THREE.BoxGeometry(.5, .6, .16), new THREE.MeshBasicMaterial({ visible: false })); pose(zone, 0, -.22, .04, p);
    return { p, c, m, pente: c.rotation.z };
  }
  function lacher({ p, m }) { g.remove(p); m.map?.dispose(); m.dispose(); p.traverse(o => o.geometry?.dispose()); }

  const jour = new THREE.Color('#f4efe8'), nuit = new THREE.Color('#d9c8c0'); let mel = 0;
  const teinter = () => { for (const { m } of pendues) if (m.map) m.color.copy(jour).lerp(nuit, mel); };
  return {
    // liste : les photos déposées, de la plus récente à la plus ancienne
    montrer(liste) {
      const cinq = liste.slice(0, PLACES.length), k = cinq.map(s => s.id + s.url).join(); if (k === cles) return; cles = k;
      pendues.forEach(lacher); pendues = cinq.map(pendre); g.visible = cinq.length > 0;
    },
    eclairer(m) { if (m !== mel) { mel = m; teinter(); } },
    animer(temps) { if (!doux) pendues.forEach((o, i) => { o.c.rotation.z = o.pente + Math.sin(temps * (i ? .9 : 1.6) + i * 1.9) * (i ? .012 : .035); }); }
  };
}
