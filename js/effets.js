// Les cœurs qui s'envolent et le petit saut des objets qu'on touche.
import { THREE, toile, doux, hasard } from './outils.js';

export function creerEffets(scene) {
  const alea = hasard(4242);
  const tc = toile(64, 64, (g) => { g.fillStyle = '#ff5f86'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 28, 12, 0, 32, 19); g.bezierCurveTo(52, 0, 72, 28, 32, 56); g.fill(); g.fillStyle = '#ffffff90'; g.beginPath(); g.ellipse(19, 22, 5, 8, .6, 0, 7); g.fill(); });
  const tous = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tc, transparent: true, depthTest: false })); s.visible = false; s.renderOrder = 9; scene.add(s); return s; });
  let nc = 0; const sauts = [];
  return {
    coeurs(x, y, z, n = 6) { for (let i = 0; i < n; i++) { const s = tous[nc++ % tous.length]; s.userData = { t: -i * .13, x: x + (alea() - .5) * .4, y, z, d: alea() * 6 }; } },
    sauter(g) { if (!g || g.userData.fixe || doux || sauts.some(s => s.g === g)) return; sauts.push({ g, t: 0, y: g.position.y }); },
    avancer(dt) {
      for (let i = sauts.length; i--;) { const a = sauts[i]; a.t += dt * 2.6; const u = Math.min(1, a.t); a.g.position.y = a.y + Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * .13; if (u === 1) { a.g.position.y = a.y; sauts.splice(i, 1); } }
      for (const c of tous) { const u = c.userData; if (u.t === undefined) continue; u.t += dt; const v = u.t / 1.9; c.visible = v > 0 && v < 1; if (v >= 1) { delete u.t; continue; } if (v > 0) { c.position.set(u.x + Math.sin(u.t * 3 + u.d) * .07, u.y + v * .85, u.z); c.scale.setScalar(.15 * Math.min(1, v * 6)); c.material.opacity = Math.min(1, (1 - v) * 2.2); } }
    }
  };
}
