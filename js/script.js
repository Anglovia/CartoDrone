// =========================================================
// CartoDrone — script.js (À ÉCRIRE)
// Un seul script pour toutes les pages : il est chargé partout.
// Chaque partie commence donc par vérifier que ses éléments existent :
// sur les pages où ils sont absents, querySelector renvoie null,
// et null.addEventListener(…) casse tout le reste du script.
//
// Règles du jeu (comme au sprint 1) :
// - const par défaut, let si la valeur change, jamais var ; === plutôt que == ;
// - addEventListener, jamais onclick="…" dans le HTML ;
// - classes plutôt que style : le JS décide QUAND, le CSS décide COMMENT ;
// - textContent plutôt qu'innerHTML pour afficher des données ;
// - noms en français et en camelCase (boutonMenu, afficherResultat) ;
// - des fonctions courtes, commentées : expliquez le POURQUOI ;
// - console propre avant le rendu : 0 erreur, 0 console.log oublié.
//
// Sur pages/recommandation.html, js/donnees.js est chargé AVANT ce fichier :
// les constantes analyseSol et besoinsCultures y sont donc utilisables.
// =========================================================


// ===== MENU =====

const entete = document.getElementById('entete');
const boutonMenu = document.getElementById('bouton-menu');
const menuPrincipal = document.getElementById('menu-principal');

if (boutonMenu && menuPrincipal) {
  const fermerMenu = () => {
    menuPrincipal.classList.remove('ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
    boutonMenu.textContent = 'Menu';
  };

  boutonMenu.addEventListener('click', () => {
    const ouvert = menuPrincipal.classList.toggle('ouvert');
    boutonMenu.setAttribute('aria-expanded', String(ouvert));
    boutonMenu.textContent = ouvert ? 'Fermer' : 'Menu';
  });

  // Échap referme le menu et rend le focus au bouton (accès clavier)
  document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && menuPrincipal.classList.contains('ouvert')) {
      fermerMenu();
      boutonMenu.focus();
    }
  });
}

// ===== OUTIL DE RECOMMANDATION (pages/recommandation.html) =====


// ===== FORMULAIRE DE CONTACT (pages/contact.html) =====
