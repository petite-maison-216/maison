// Salon : le chien, endormi, roulé en boule dans son coussin gris. Pas de pattes ni de cuisse : une seule forme ronde.
import { THREE, mail, cyl, boule, doux } from '../../outils.js';
import { boudin, oeuf, fondre, sculpter, peau } from '../../sculpture.js';

const lisse = THREE.MathUtils.smoothstep;

// une oreille : une feuille creuse le long d'une ligne [y, z], rose à l'intérieur
function oreille(ligne, large, dehors, dedans) {
  const c = new THREE.CatmullRomCurve3(ligne.map(p => new THREE.Vector3(0, p[0], p[1])), false, 'centripetal'), nl = 22, nt = 20, pos = [], col = [], idx = [], k = new THREE.Color(), ko = new THREE.Color(dehors), ki = new THREE.Color(dedans);
  for (let i = 0; i <= nl; i++) {
    const u = i / nl, p = c.getPoint(u), t = c.getTangent(u), w = large * Math.max(.02, (1 - u) ** .72 * (.85 + .7 * u)), e = w * .16 + .003;
    for (let j = 0; j <= nt; j++) { const a = j / nt * Math.PI * 2, x = Math.cos(a), s = Math.sin(a), h = s * e + x * x * w * .42; pos.push(x * w, p.y - t.z * h, p.z + t.y * h); k.copy(ko).lerp(ki, s > 0 ? lisse(1 - Math.abs(x), .1, .45) * (1 - u * .55) : 0); col.push(k.r, k.g, k.b); }
  }
  for (let i = 0; i < nl; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  return peau(pos, null, col, idx);
}

export function chien({ pose, groupe, touche, contact, alea }) {
  const lui = groupe(1.12, 0, 3.32, 'chien'); contact(1.12, 3.32, 1.75, 1.75, .007, .7);
  // coussin à poils longs, gris comme le vrai
  const FO = '#a8a3a2'; { const t = mail(new THREE.TorusGeometry(.43, .2, 18, 48), FO); t.rotation.x = Math.PI / 2; t.scale.z = .95; pose(t, 0, .2, 0, lui); pose(cyl(.4, .4, .1, '#b5b0ae'), 0, .1, 0, lui);
    const n = innerWidth < 700 ? 2300 : 3000, k = new THREE.InstancedMesh(new THREE.ConeGeometry(.017, .15, 4), new THREE.MeshStandardMaterial({ roughness: 1 }), n), o = new THREE.Object3D(), c = new THREE.Color(), haut = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const a = alea() * 6.283, b = -.7 + alea() * 4.4, r = .43 + Math.cos(b) * .2; v.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); o.position.set(Math.cos(a) * r, .2 + Math.sin(b) * .19, Math.sin(a) * r).addScaledVector(v, .04);
      v.x += (alea() - .5) * .9; v.y += (alea() - .5) * .9 - .15; v.z += (alea() - .5) * .9; o.quaternion.setFromUnitVectors(haut, v.normalize()); o.scale.setScalar((Math.cos(b) < -.2 ? .4 : .62) + alea() * .35); o.updateMatrix(); k.setMatrixAt(i, o.matrix); k.setColorAt(i, c.set(['#c4bfbd', '#aca7a6', '#9a9595', '#b8b3b1'][alea() * 4 | 0])); }
    k.receiveShadow = true; lui.add(k); }

  const BL = '#fdf8f0', CA = '#d8955a', NO = '#33232a', blanc = new THREE.Color(BL), caramel = new THREE.Color(CA), rose = new THREE.Color('#f3d3c6'), beige = new THREE.Color('#ecd8bf'), toutBlanc = (x, y, z, c) => c.copy(blanc);
  const yeux = [], clos = [];

  // le corps, d'un seul tenant : l'épaule, le dos rond et la croupe s'enroulent, et la queue suit
  const corps = groupe(0, .2, 0, null, lui);
  { const dos = boudin([[-.16, .2, .17, .09], [-.04, .15, .18, .128], [.12, .135, .13, .155], [.2, .135, -.03, .165], [.12, .135, -.18, .165], [-.06, .13, -.2, .16], [-.19, .1, -.09, .14]], 40), ventre = oeuf(0, .06, -.01, .18, .13, .16);
    // un peu de beige sur le dos, comme sur la photo du panier
    const robe = (x, y, z, c) => c.copy(blanc).lerp(beige, .8 * lisse(y, .13, .3) * (.55 + .45 * Math.sin(x * 11 + 1.2) * Math.sin(z * 9 - .6)));
    pose(sculpter((x, y, z) => fondre(dos(x, y, z), ventre(x, y, z), .06), [-.4, -.1, -.42], [.42, .36, .36], .018, robe), 0, 0, 0, corps); }
  const queue = groupe(-.24, .36, -.13, null, lui);
  pose(sculpter(boudin([[.05, -.02, -.02, .055], [-.06, .05, .0, .038], [-.125, .095, .055, .029], [-.17, .135, .12, .02], [-.185, .185, .165, .009]], 30), [-.23, -.1, -.1], [.13, .22, .21], .011, toutBlanc), 0, 0, 0, queue);

  const tete = groupe(-.24, .5, .24, null, lui); tete.rotation.order = 'YXZ';
  { const crane = oeuf(0, .005, -.005, .122, .112, .125), joues = oeuf(0, -.035, .045, .098, .078, .1), museau = boudin([[0, -.03, .07, .07], [0, -.04, .14, .056], [0, -.043, .195, .045]], 20), nuque = boudin([[0, -.01, -.03, .095], [.03, -.1, -.1, .105], [.05, -.2, -.14, .11]], 16);
    const f = (x, y, z) => fondre(fondre(fondre(crane(x, y, z), joues(x, y, z), .05), museau(x, y, z), .06), nuque(x, y, z), .07);
    // tache caramel autour d'un œil et jusqu'à l'oreille, comme le vrai ; un peu de rose autour de la truffe
    const pelage = (x, y, z, c) => {
      const l = Math.hypot(x, y, z) || 1, angle = (a, b, d) => Math.acos(Math.min(1, (x * a + y * b + z * d) / l));
      const a = Math.min(angle(.758, .419, .499), angle(.722, .692, 0) + .12) + .04 * Math.sin(x * 48 + z * 31) + .03 * Math.sin(y * 57 - z * 40);
      c.copy(blanc).lerp(caramel, 1 - lisse(a, .7, .82)).lerp(rose, .75 * lisse(z, .17, .235));
    };
    pose(sculpter(f, [-.16, -.36, -.3], [.2, .16, .28], .0115, pelage), 0, 0, 0, tete);
    // où se trouve la peau, vue de face : pour y poser les yeux
    const devant = (x, y) => { let z = .3; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .0004) break; z -= d * .8; } return z; };
    pose(boule(.027, NO, 1.15, .85, .75), 0, -.022, .234, tete);
    for (const s of [-1, 1]) {
      const ex = s * .054, ey = .026, g = groupe(ex, ey, devant(ex, ey) - .008, null, tete); pose(boule(.0205, NO), 0, 0, 0, g); pose(boule(.0065, '#ffffff'), .006, .009, .017, g); yeux.push(g);
      const arc = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI, x = ex + Math.cos(a) * .023, y = ey - Math.sin(a) * .013; return new THREE.Vector3(x, y, devant(x, y) + .001); });
      const c = mail(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 16, .0048, 6), NO); c.castShadow = false; pose(c, 0, 0, 0, tete); clos.push(c);
    }
    // une oreille dressée, l'autre repliée
    pose(oreille([[-.03, 0], [.03, -.001], [.072, -.006], [.108, -.016]], .053, CA, '#e9b39c'), .07, .073, -.03, tete).rotation.set(-.08, .12, -.42);
    pose(oreille([[-.03, 0], [.024, 0], [.05, .015], [.045, .045], [.008, .072]], .051, CA, '#e9b39c'), -.073, .07, -.03, tete).rotation.set(-.02, -.3, .42); }
  touche(lui, 1.3, .8, 1.3, 0, .35, 0);

  let eveil = 0, cible = 0, fin = 0;
  return {
    caresser() { cible = 1; fin = performance.now() + 5200; },
    // il respire, et relève la tête quand on le caresse
    animer(dt, temps, t) {
      if (cible && t > fin) cible = 0; eveil += (cible - eveil) * (1 - Math.exp(-dt * 5)); const s = doux ? 0 : Math.sin(temps * 1.9);
      corps.scale.set(1 + s * .008, 1 + s * .025, 1 + s * .008); tete.position.y = .515 + eveil * .105 + s * .004; tete.rotation.set(.15 - eveil * .19, -.62 - eveil * .1, .14 * (1 - eveil) + eveil * (doux ? 0 : Math.sin(temps * 2.3) * .1)); const ouv = eveil > .35; yeux.forEach(y => y.visible = ouv); clos.forEach(c => c.visible = !ouv);
      queue.rotation.set(-eveil * .2, eveil * (doux ? 0 : Math.sin(temps * 17) * .3), -eveil * .15);
    }
  };
}
