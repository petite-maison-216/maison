// Réduire une photo avant l'envoi, et passer d'un format à l'autre.
export const GRANDE = 1600, PETITE = 480;

async function decoder(fichier) {
  const url = URL.createObjectURL(fichier), i = new Image(); i.src = url;
  try { await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(url), 10000); }
}
function tracer(i, cote, qualite) {
  const l = i.naturalWidth, h = i.naturalHeight, k = Math.min(1, cote / Math.max(l, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(l * k)); c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
  return new Promise((oui, non) => c.toBlob(b => b ? oui(b) : non(new Error('image')), 'image/jpeg', qualite));
}
// Redessiner la photo enlève aussi ses informations cachées, comme le lieu GPS.
export async function reduire(fichier) { const i = await decoder(fichier); return { grande: await tracer(i, GRANDE, .86), petite: await tracer(i, PETITE, .8) }; }
export async function rapetisser(blob, cote) { const i = await decoder(blob); return Math.max(i.naturalWidth, i.naturalHeight) <= cote * 1.25 ? blob : tracer(i, cote, .84); }

export const enTexte = blob => new Promise((oui, non) => { const l = new FileReader(); l.onload = () => oui(l.result.slice(l.result.indexOf(',') + 1)); l.onerror = () => non(l.error); l.readAsDataURL(blob); });
export function enBlob({ type, b64 }) { const t = atob(b64), o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return new Blob([o], { type }); }

// La date de prise de vue, écrite par l'appareil dans le fichier (JPEG). Rien si elle n'y est pas.
export async function datePrise(fichier) {
  try {
    const v = new DataView(await fichier.slice(0, 131072).arrayBuffer()); if (v.getUint16(0) !== 0xffd8) return '';
    for (let p = 2; p < v.byteLength - 10;) {
      const m = v.getUint16(p), n = v.getUint16(p + 2);
      if (m === 0xffe1 && v.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, le = v.getUint16(t) === 0x4949, u2 = o => v.getUint16(t + o, le), u4 = o => v.getUint32(t + o, le);
        const chercher = (o, cle) => { for (let i = 0, k = u2(o); i < k; i++) if (u2(o + 2 + i * 12) === cle) return u4(o + 10 + i * 12); };
        const exif = chercher(u4(4), 0x8769), d = exif && chercher(exif, 0x9003); if (!d) return '';
        let s = ''; for (let i = 0; i < 10; i++) s += String.fromCharCode(v.getUint8(t + d + i));
        return /^(19|20)\d\d:\d\d:\d\d$/.test(s) ? s.replace(/:/g, '-') : '';
      }
      if ((m & 0xff00) !== 0xff00) return ''; p += 2 + n;
    }
  } catch { /* fichier inhabituel : tant pis pour la date */ }
  return '';
}
