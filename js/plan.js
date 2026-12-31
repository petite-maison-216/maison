// Le plan de la maison : où se trouve chaque pièce, et qui est à côté de qui.
// Pour ouvrir une nouvelle pièce : construire son module, puis l'ajouter dans principal.js.
export const H = 3.15;            // hauteur sous plafond
export const P = 4.6;             // profondeur des pièces
export const E = .15;             // épaisseur des murs
export const ETAGE = H + .3;      // d'un sol au suivant

export const PLAN = {
  salon:   { x: 0,    y: 0,         l: 5,    droite: 'entree', haut: 'chambre' },
  entree:  { x: 5.15, y: 0,         l: 3.4,  gauche: 'salon', droite: 'cuisine', haut: 'palier' },
  cuisine: { x: 8.7,  y: 0,         l: 4.4,  gauche: 'entree', haut: 'bain' },
  chambre: { x: 0,    y: ETAGE,     l: 5,    droite: 'palier', bas: 'salon', haut: 'jeu' },
  palier:  { x: 5.15, y: ETAGE,     l: 3.4,  gauche: 'chambre', droite: 'bain', bas: 'entree', haut: 'jeu' },
  bain:    { x: 8.7,  y: ETAGE,     l: 4.4,  gauche: 'palier', bas: 'cuisine', haut: 'jeu' },
  jeu:     { x: 0,    y: ETAGE * 2, l: 13.1, bas: 'palier' }
};
export const LARGEUR = 13.25;     // toute la maison, murs compris

// Le toit : sa pente, le petit mur qui le porte, son milieu, et le sol des combles.
export const PENTE = .54, MURET = .9, CX = LARGEUR / 2, SOL_TOIT = ETAGE * 2, FAITE = SOL_TOIT + MURET + CX * Math.tan(PENTE);
export const sousPente = x => MURET + Math.min(x, LARGEUR - x) * Math.tan(PENTE);   // hauteur sous le toit
export const CHEMINEE = { x: 10.1, z: 1.6, l: .8, p: .7 };
export const TUILES = ['#d94d6c', '#e0607a', '#cc4263'];
