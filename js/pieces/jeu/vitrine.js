// Salle de jeu : la grande photo, le maillot encadré, et le meuble où la petite voiture en briques est garée.
import { THREE, toile, boite, cyl, boule, mail, semis, pave, doux } from '../../outils.js';

// Le maillot est dessiné à notre façon. Ses couleurs se changent ici.
const MAILLOT = { tissu: '#2f929b', rayure: '#3aa5ad', bord: '#fff6e6', motif: '#f2b632' };

export function photo({ pose, groupe }) {
  const w = 1.2, h = w * 1000 / 818, g = groupe(5.04, 2.13, .03, 'photo:saut');
  pose(boite(w + .24, h + .24, .06, '#d9a441', .018), 0, 0, 0, g); pose(mail(new THREE.PlaneGeometry(w + .14, h + .14), '#fffaf0'), 0, 0, .032, g);
  const t = new THREE.TextureLoader().load(window.PHOTOS.saut); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({ map: t, color: '#f4efe8' }); pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), 0, 0, .035, g);
  const jour = new THREE.Color('#ffffff'), nuit = new THREE.Color('#d9c8c0'); return { eclairer(n) { m.color.copy(jour).lerp(nuit, n); } };
}

export function maillot({ pose, groupe }) {
  const g = groupe(8.15, 2.08, .04, 'maillot'), w = .98, h = 1.12;
  pose(boite(w + .14, h + .14, .08, '#a5642f', .02), 0, 0, 0, g); pose(mail(new THREE.PlaneGeometry(w, h), '#fff0d8'), 0, 0, .042, g);
  const s = new THREE.Shape(); s.moveTo(-.12, .4); s.quadraticCurveTo(0, .27, .12, .4); s.lineTo(.25, .36); s.quadraticCurveTo(.36, .3, .43, .1); s.lineTo(.295, .03); s.lineTo(.255, .12); s.quadraticCurveTo(.24, -.15, .26, -.42); s.quadraticCurveTo(0, -.45, -.26, -.42); s.quadraticCurveTo(-.24, -.15, -.255, .12); s.lineTo(-.295, .03); s.lineTo(-.43, .1); s.quadraticCurveTo(-.36, .3, -.25, .36); s.closePath();
  const ge = new THREE.ExtrudeGeometry(s, { depth: .012, bevelThickness: .01, bevelSize: .008, bevelSegments: 3, curveSegments: 14 }), uv = ge.attributes.uv, p = ge.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + .5, p.getY(i) + .5);
  const tissu = toile(512, 512, (c) => {
    const X = x => (x + .5) * 512, Y = y => (.5 - y) * 512; c.fillStyle = MAILLOT.tissu; c.fillRect(0, 0, 512, 512); c.fillStyle = MAILLOT.rayure; for (let x = 20; x < 512; x += 44) c.fillRect(x, 0, 20, 512);
    // plis, col, bas des manches
    c.strokeStyle = '#00000018'; c.lineWidth = 7; for (const [x, y, x2, y2] of [[-.2, .1, -.12, -.3], [.2, .12, .1, -.28], [-.05, -.1, -.08, -.4]]) { c.beginPath(); c.moveTo(X(x), Y(y)); c.quadraticCurveTo(X((x + x2) / 2 + .03), Y((y + y2) / 2), X(x2), Y(y2)); c.stroke(); }
    c.strokeStyle = MAILLOT.bord; c.lineCap = 'butt'; c.lineWidth = 20; c.beginPath(); c.moveTo(X(-.13), Y(.415)); c.quadraticCurveTo(X(0), Y(.265), X(.13), Y(.415)); c.stroke(); c.lineWidth = 22; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(X(k * .45), Y(.112)); c.lineTo(X(k * .285), Y(.03)); c.stroke(); } c.fillStyle = MAILLOT.bord; c.fillRect(0, Y(-.405), 512, 14);
    c.fillStyle = MAILLOT.motif; const hx = X(.13), hy = Y(.17); c.beginPath(); c.moveTo(hx, hy + 20); c.bezierCurveTo(hx - 40, hy - 8, hx - 20, hy - 32, hx, hy - 11); c.bezierCurveTo(hx + 20, hy - 32, hx + 40, hy - 8, hx, hy + 20); c.fill();
  });
  pose(mail(ge, new THREE.MeshStandardMaterial({ map: tissu, roughness: .92 })), 0, .01, .056, g);
  pose(boite(.26, .055, .012, '#d9a441', .005), 0, -h / 2 + .05, .05, g);
  // reflet de la vitre
  const r = toile(128, 128, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(20, 128); c.lineTo(62, 128); c.lineTo(128, 28); c.lineTo(128, 0); c.lineTo(104, 0); c.fill(); }); pose(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: r, transparent: true, opacity: .09, depthWrite: false })), 0, 0, .09, g);
}

const HM = .82;   // hauteur du meuble
export function meuble({ pose, groupe, contact }) {
  const g = groupe(8.15, 0, .3, 'meuble'), B = '#c98548', F = '#a5642f'; contact(8.15, .4, 1.7, .9);
  pose(boite(1.44, .05, .56, B, .015), 0, HM - .025, 0, g); pose(boite(1.36, .05, .5, B, .012), 0, .07, 0, g); pose(boite(1.36, .04, .48, B, .01), 0, .42, 0, g); pose(boite(1.34, .74, .02, F, .005), 0, .43, -.23, g);
  for (const x of [-.67, -.22, .22, .67]) pose(boite(.04, .72, .5, B, .01), x, .43, 0, g); for (const x of [-.6, .6]) for (const z of [-.18, .18]) pose(cyl(.028, .02, .06, F, 12), x, .03, z, g);
  // livres et boîtes de jeux
  const livres = []; const rang = (x, y, n, tons) => { for (let i = 0; i < n; i++) livres.push({ x: x + i * .05, y: y + .12, z: .06, c: tons[i % tons.length] }); }; rang(-.62, .44, 5, ['#e2315f', '#fff0d8', '#24808a', '#f2b632']); rang(.28, .1, 7, ['#6a66c2', '#ee7a94', '#fff0d8', '#35a07a', '#f2b632']);
  pose(semis(pave(.043, .24, .3), livres), 0, 0, 0, g);
  ['#24808a', '#f2b632', '#ee7a94'].forEach((c, i) => { pose(boite(.36 - i * .02, .07, .36, c, .01), -.445, .135 + i * .075, .04, g); pose(boite(.12, .03, .005, '#fff6e6', .002), -.5 + i * .04, .137 + i * .075, .222, g); });
  pose(boite(.36, .24, .4, '#f7b1bf', .02), 0, .22, .02, g); pose(boite(.11, .035, .01, '#c23f5c', .004), 0, .25, .223, g); pose(boite(.36, .24, .4, '#fff0d8', .02), .445, .565, .02, g); pose(boite(.11, .035, .01, '#a5642f', .004), .445, .595, .223, g);
  pose(boule(.1, '#ff8f3d'), -.04, .545, .06, g); const l = new THREE.MeshStandardMaterial({ color: '#5b2f1c' }); for (const ry of [0, Math.PI / 2]) { const t = pose(new THREE.Mesh(new THREE.TorusGeometry(.1005, .003, 6, 30), l), -.04, .545, .06, g); t.rotation.y = ry; } pose(boite(.07, .16, .07, '#6fd6e0', .02), .12, .525, .02, g);
}

// ---------- la petite voiture rouge en briques ----------
export function voiture({ pose, groupe, touche }) {
  const v = groupe(8.12, HM, .33, 'voiture'); v.rotation.y = Math.PI + .5; v.scale.setScalar(1.14);
  const R = '#d8262f', R2 = '#c01f28', N = '#2b1f2e', V2 = p => new THREE.Vector2(...p), brique = new THREE.MeshStandardMaterial({ color: R, roughness: .38 }), fonce = new THREE.MeshStandardMaterial({ color: R2, roughness: .4 }), verre = new THREE.MeshStandardMaterial({ color: '#4a3d63', roughness: .12, metalness: .1 }), gris = '#c9c4d6';
  const tranche = (pts, l, m) => { const ge = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(V2)), { depth: l - .012, bevelThickness: .006, bevelSize: .005, bevelSegments: 2 }); ge.translate(0, 0, -(l - .012) / 2); return mail(ge, m); };
  pose(tranche([[-.31, .04], [.3, .04], [.315, .07], [.2, .112], [.1, .13], [-.14, .15], [-.31, .15]], .2, brique), 0, 0, 0, v);
  // flancs, coupés au-dessus des roues
  for (const s of [-1, 1]) { const f = new THREE.Shape([[-.31, .06], [-.25, .06], [-.25, .06]].map(V2)); f.absarc(-.185, .052, .062, Math.PI, 0, true); f.lineTo(.123, .035); f.absarc(.185, .052, .062, Math.PI, 0, true); f.lineTo(.305, .05); f.lineTo(.31, .072); f.lineTo(.2, .118); f.lineTo(.1, .132); f.lineTo(-.14, .152); f.lineTo(-.31, .155); const ge = new THREE.ExtrudeGeometry(f, { depth: .03, bevelThickness: .005, bevelSize: .004, bevelSegments: 2, curveSegments: 10 }); pose(mail(ge, brique), 0, 0, s > 0 ? .1 : -.13, v); pose(boite(.16, .035, .008, N, .003), -.03, .095, s * .137, v); pose(boite(.19, .008, .009, N, .002), .02, .062, s * .137, v); }
  // cabine, pare-brise, vitres, verrière du moteur
  pose(tranche([[.1, .12], [0, .2], [-.12, .205], [-.27, .148], [-.27, .12]], .19, brique), 0, 0, 0, v);
  const pb = pose(mail(new THREE.BoxGeometry(.118, .008, .165), verre), .055, .17, 0, v); pb.rotation.z = -.675; const mo = pose(mail(new THREE.BoxGeometry(.125, .008, .13), new THREE.MeshStandardMaterial({ color: '#a79fc0', roughness: .2 })), -.2, .182, 0, v); mo.rotation.z = .364; for (let i = 0; i < 3; i++) { const l = pose(boite(.012, .008, .12, N, .002), -.165 - i * .036, .1985 - i * .0135, 0, v); l.rotation.z = .364; }
  for (const s of [-1, 1]) { const f = mail(new THREE.ShapeGeometry(new THREE.Shape([[.075, .143], [0, .194], [-.09, .197], [-.09, .143]].map(V2))), verre); if (s < 0) { f.geometry.scale(1, 1, -1); f.material = verre.clone(); f.material.side = THREE.DoubleSide; } pose(f, 0, 0, s * .1012, v); const r = pose(boite(.03, .022, .035, fonce, .008), .07, .172, s * .135, v); r.rotation.y = s * .2; }
  // aileron
  pose(boite(.075, .018, .27, brique, .006), -.285, .242, 0, v); for (const s of [-1, 1]) pose(boite(.09, .1, .018, fonce, .006), -.28, .197, s * .128, v);
  // plots de briques, capot, bas de caisse
  const plots = []; for (const x of [-.03, -.075]) for (const z of [-.035, .035]) plots.push({ x, y: .211, z, c: R }); for (const z of [-.075, -.025, .025, .075]) plots.push({ x: .135, y: .13, z, c: R2 }); for (const s of [-1, 1]) plots.push({ x: .02, y: .147, z: s * .118, c: R2 }); pose(semis(new THREE.CylinderGeometry(.013, .013, .012, 14), plots), 0, 0, 0, v);
  pose(boite(.03, .02, .25, N, .006), .3, .045, 0, v); pose(boite(.5, .02, .2, N, .005), 0, .035, 0, v);
  for (const x of [-.185, .185]) for (const s of [-1, 1]) { const r = pose(cyl(.052, .052, .045, N, 26), x, .052, s * .115, v); r.rotation.x = Math.PI / 2; const j = pose(cyl(.031, .031, .05, gris, 5), x, .052, s * .1165, v); j.rotation.x = Math.PI / 2; }
  // phares
  const phare = new THREE.MeshStandardMaterial({ color: '#fff3cf', emissive: '#ffd98a', emissiveIntensity: 0, roughness: .25 }), cone = toile(8, 64, (g) => { const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, '#fff'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 8, 64); }), rayon = new THREE.MeshBasicMaterial({ color: '#ffe3a0', alphaMap: cone, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  for (const s of [-1, 1]) { pose(boite(.06, .034, .062, N, .006), .262, .09, s * .078, v).rotation.z = -.35; pose(boite(.02, .03, .05, phare, .006), .287, .087, s * .078, v); const c = new THREE.CylinderGeometry(.02, .15, .62, 24, 1, true); c.rotateZ(Math.PI / 2); const f = pose(new THREE.Mesh(c, rayon), .6, .075, s * .08, v); f.renderOrder = 3; }
  const tache = toile(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, '#ffe3a0'); d.addColorStop(1, '#ffe3a000'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }), eclat = new THREE.MeshBasicMaterial({ map: tache, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), e = pose(new THREE.Mesh(new THREE.PlaneGeometry(.34, .3), eclat), .32, .09, 0, v); e.rotation.y = Math.PI / 2; e.renderOrder = 3;
  touche(v, .76, .34, .42, 0, .13, 0);

  let t = -1, lu = 0, m = 0;
  return {
    // deux appels de phares, puis ils restent allumés
    appel() { t = 0; },
    eclairer(n) { m = n; },
    animer(dt, k) {
      if (t >= 0) t += dt; const cible = t < 0 ? 0 : doux || t > .75 ? 1 : (t % .3) < .16 ? 1.4 : .05; lu += (cible - lu) * (t >= 0 && t < .8 ? .5 : k);
      phare.emissiveIntensity = lu * 2.2; rayon.opacity = lu * (.1 + .16 * m); eclat.opacity = lu * (.45 + .3 * m);
    }
  };
}
