// Les vinyles : on pose un disque, la platine tourne, et un lien ouvre la vraie chanson.
import { $, txt, montrer, souris } from './fenetres.js';

let joue = -1, poser = () => {};
export function ouvrirDisques(surDisque) {
  poser = surDisque;
  montrer(`<h2>Nos vinyles</h2><p>Pose un disque sur la platine. ${souris ? 'Reclique dessus' : 'Touche-le encore'} pour l'enlever.</p>
    <ul class="disques">${window.DISQUES.map((d, i) => `<li><button data-d="${i}" aria-pressed="${i === joue}"><i style="--c:${d.couleur}"></i><span><b>${txt(d.nom)}</b>${txt(d.artiste)}</span></button>
      <div class="ecoute" ${i === joue ? '' : 'hidden'}>${d.mot ? `<p class="mot">${txt(d.mot)}</p>` : ''}<a href="${txt(d.lien)}" target="_blank" rel="noopener">Écouter la chanson</a></div></li>`).join('')}</ul>`);
}
$('d-corps').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  joue = joue === +b.dataset.d ? -1 : +b.dataset.d;
  poser(joue < 0 ? null : window.DISQUES[joue].couleur);
  document.querySelectorAll('[data-d]').forEach((x, i) => { x.setAttribute('aria-pressed', i === joue); x.nextElementSibling.hidden = i !== joue; });
});
