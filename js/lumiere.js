// Le ciel et le soleil (ou la lune). Les lampes appartiennent à chaque pièce.
import { THREE } from './outils.js';

const JOUR = { hs: '#fff6e8', hb: '#e8a878', hi: 1.75, sc: '#fff0d2', si: 2.0 };
const NUIT = { hs: '#8f86d8', hb: '#8a4a50', hi: .95, sc: '#a9a4ff', si: .55 };
const VERS_SOLEIL = new THREE.Vector3(-5.1, 9, 6.7);

export function creerLumiere(scene) {
  const ciel = new THREE.HemisphereLight(); scene.add(ciel);
  const soleil = new THREE.DirectionalLight(); scene.add(soleil, soleil.target);
  soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.radius = 5; soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .02;
  const c1 = new THREE.Color(), c2 = new THREE.Color(); let demiAvant = 0;
  return {
    // m : 0 le jour, 1 la nuit
    eclairer(m) {
      const mix = (a, b) => a + (b - a) * m, col = (k, o) => o.copy(c1.set(JOUR[k]).lerp(c2.set(NUIT[k]), m));
      col('hs', ciel.color); col('hb', ciel.groundColor); ciel.intensity = mix(JOUR.hi, NUIT.hi); col('sc', soleil.color); soleil.intensity = mix(JOUR.si, NUIT.si);
    },
    // les ombres sont calculées autour de ce qu'on regarde
    viser(cible, demi) {
      soleil.target.position.copy(cible); soleil.position.copy(cible).addScaledVector(VERS_SOLEIL, demi / 5);
      if (demi === demiAvant) return; demiAvant = demi;
      Object.assign(soleil.shadow.camera, { left: -demi, right: demi, top: demi, bottom: -demi, near: 1, far: 22 * demi / 5 }); soleil.shadow.camera.updateProjectionMatrix();
    }
  };
}
