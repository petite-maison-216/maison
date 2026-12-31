// Salon : le buffet, la platine et la caisse de vinyles.
import { THREE, boite, cyl, boule, toile } from '../../outils.js';

export function musique({ pose, groupe, touche, contact }) {
  contact(4.7, 1.72, .95, 2.2);
  { const b = groupe(4.7, 0, 1.72); pose(boite(.5, .56, 1.86, '#c57d40', .03), 0, .42, 0, b); for (let i = 0; i < 3; i++) { pose(boite(.03, .44, .56, ['#f2b632', '#fff0d8', '#ee7a94'][i], .02), -.25, .42, -.6 + i * .6, b); pose(boule(.022, '#8a5226'), -.285, .42, -.4 + i * .6, b); }
    for (const x of [-.18, .18]) for (const z of [-.8, .8]) pose(cyl(.028, .02, .15, '#8a5226', 12), x, .075, z, b); }
  const pla = groupe(4.68, .7, 1.4, 'platine');
  pose(boite(.42, .1, .54, '#fff0d8', .03), 0, .06, 0, pla);
  const plateau = groupe(-.01, .115, -.05, null, pla); pose(cyl(.175, .175, .015, '#8b8f94', 40), 0, 0, 0, plateau);
  const vinyle = toile(256, 256, (g) => { g.fillStyle = '#251820'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#4c3a45'; for (let r = 60; r < 124; r += 7) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } g.fillStyle = '#ffffff28'; for (const a of [.4, 3.54]) { g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 122, a, a + .45); g.fill(); } });
  const vin = new THREE.Mesh(new THREE.CircleGeometry(.165, 48), new THREE.MeshStandardMaterial({ map: vinyle, transparent: true, roughness: .35 })); vin.rotation.x = -Math.PI / 2; pose(vin, 0, .011, 0, plateau);
  const etiquette = cyl(.052, .052, .006, new THREE.MeshStandardMaterial({ color: '#ee7a94' }), 28); pose(etiquette, 0, .013, 0, plateau); pose(boule(.012, '#fff6e6'), .03, .016, 0, plateau);
  const bras = groupe(.14, .14, .2, null, pla); pose(cyl(.026, .026, .05, '#b9823c', 16), 0, 0, 0, bras); { const t = pose(cyl(.007, .007, .25, '#d8dade', 8), -.05, .03, -.11, bras); t.rotation.set(Math.PI / 2, 0, -.42); pose(boite(.03, .02, .05, '#43202a', .006), -.1, .02, -.215, bras); }
  touche(pla, .5, .4, .62, 0, .12, 0);
  { const c = groupe(4.69, .7, 2.2, 'platine'); pose(boite(.36, .03, .5, '#a5642f', .01), 0, .015, 0, c); for (const z of [-.24, .24]) pose(boite(.36, .2, .025, '#a5642f', .01), 0, .11, z, c); pose(boite(.02, .12, .5, '#a5642f', .008), -.17, .07, 0, c);
    ['#ee7a94', '#f2b632', '#24808a', '#fff0d8', '#d5704c', '#7a4a8c', '#8fbf6a', '#ee7a94', '#4a9fa3'].forEach((k, i) => { const d = pose(boite(.3, .31, .02, k, .004), .0, .19, -.18 + i * .043, c); d.rotation.x = -.13; }); }

  let tourne = false, vit = 0, br = 0;
  return {
    disque(couleur) { tourne = !!couleur; if (couleur) etiquette.material.color.set(couleur); },
    animer(dt, k) { vit += ((tourne ? 3.4 : 0) - vit) * (1 - Math.exp(-dt * 2)); plateau.rotation.y -= vit * dt; br += ((tourne ? 1 : 0) - br) * k; bras.rotation.y = -.35 + br * .5; }
  };
}
