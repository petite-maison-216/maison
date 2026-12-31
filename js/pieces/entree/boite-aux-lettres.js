// La boîte aux lettres, devant la porte. Drapeau levé et enveloppes : il y a du courrier.
import { THREE, mail, boite, cyl, formeCoeur, doux } from '../../outils.js';
import { P } from '../../plan.js';

export function boiteAuxLettres({ pose, groupe, touche }, plein) {
  const g = groupe(.32, -.3, P + .95, 'courrier'); g.rotation.y = -.2;
  pose(boite(.09, .86, .09, '#fff6e6', .015), 0, .43, 0, g); pose(boite(.3, .04, .4, '#a5642f', .012), 0, .87, 0, g);
  const arche = (r, h) => { const f = new THREE.Shape(); f.moveTo(-r, 0); f.lineTo(r, 0); f.lineTo(r, h); f.absarc(0, h, r, 0, Math.PI); f.lineTo(-r, 0); return f; };
  const corps = groupe(0, .89, -.27, null, g);
  pose(mail(new THREE.ExtrudeGeometry(arche(.18, .17), { depth: .54, bevelEnabled: false, curveSegments: 20 }), '#2f929b'), 0, 0, 0, corps);
  pose(new THREE.Mesh(new THREE.ShapeGeometry(arche(.155, .16)), new THREE.MeshBasicMaterial({ color: '#173f47' })), 0, .012, .5415, corps);
  { const c = mail(new THREE.ShapeGeometry(formeCoeur()), '#f7b1bf'); c.scale.setScalar(2); c.rotation.y = -Math.PI / 2; pose(c, -.1815, .13, .3, corps); }
  // petite porte, charnière en bas
  const porte = groupe(0, .004, .545, null, corps); pose(mail(new THREE.ExtrudeGeometry(arche(.185, .172), { depth: .018, bevelEnabled: false, curveSegments: 20 }), '#4a9fa3'), 0, 0, 0, porte); pose(boite(.05, .025, .03, '#d9a441', .008), 0, .3, .03, porte);
  // enveloppes
  const lettres = groupe(0, 0, .5, null, corps); for (const [x, y, r, c] of [[-.05, .1, .12, '#fff8ec'], [.045, .13, -.16, '#f7c6cf'], [0, .17, .03, '#fff0c9']]) { const e = groupe(x, y, .06, null, lettres); e.rotation.set(-.25, .15, r); pose(boite(.2, .14, .012, c, .003), 0, 0, 0, e); const k = mail(new THREE.ShapeGeometry(formeCoeur()), '#e2315f'); k.scale.setScalar(.55); pose(k, 0, 0, .0075, e); }
  // drapeau, du côté qu'on voit
  const drapeau = groupe(-.195, .16, .16, null, corps); pose(cyl(.016, .016, .03, '#d9a441', 12), 0, 0, 0, drapeau).rotation.z = Math.PI / 2; pose(boite(.014, .3, .028, '#f2b632', .005), -.008, .14, 0, drapeau); pose(boite(.014, .11, .15, '#f2b632', .005), -.008, .25, -.06, drapeau);
  touche(g, .62, 1.55, .85, 0, .75, .05);

  let leve = plein ? 1 : 0;
  return {
    groupe: g,
    vider() { plein = false; }, remplir() { plein = true; },
    animer(dt, temps, k) {
      leve += ((plein ? 1 : 0) - leve) * k * .5; drapeau.rotation.x = -(1 - leve) * 1.5; porte.rotation.x = leve * 1.75; lettres.visible = leve > .3;
      // elle gigote un peu tant qu'il y a du courrier
      const u = temps % 2.6; corps.rotation.z = plein && !doux && u < .7 ? Math.sin(u * 27) * .07 * (1 - u / .7) : 0;
    }
  };
}
