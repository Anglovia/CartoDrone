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

  //  referme le menu et rend le focus au bouton 
  document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && menuPrincipal.classList.contains('ouvert')) {
      fermerMenu();
      boutonMenu.focus();
    }
  });
}
//changement du header(nav)
const barreProgression = document.getElementById('barre-progression');

function mettreAJourDefilement() {
  if (entete) {
    entete.classList.toggle('defile', window.scrollY > 30);
  }
  if (barreProgression) {
    const hauteurUtile = document.documentElement.scrollHeight - window.innerHeight;
    const avancement = hauteurUtile > 0 ? window.scrollY / hauteurUtile : 0;
    // la barre est élargie par une variable CSS  le CSS décide de l'apparence
    barreProgression.style.setProperty('--avancement', avancement.toFixed(3));
  }
}
window.addEventListener('scroll', mettreAJourDefilement, { passive: true });
mettreAJourDefilement();


// formulaire de calcule de la mition du drone 
function formaterNombre(nombre, decimales = 1) {
  return nombre.toLocaleString({ maximumFractionDigits: decimales });
}

const formulaireMission = document.getElementById('formulaire-mission');
const resultatMission = document.getElementById('resultat-mission');

if (formulaireMission && resultatMission) {
  formulaireMission.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const idsMission = ['mission-altitude', 'mission-focale', 'mission-capteur', 'mission-largeur-px', 'mission-hauteur-px', 'mission-rec-long', 'mission-rec-lat'];
    const champs = {};
    idsMission.forEach((id) => {
      champs[id] = document.getElementById(id);
    });

    let valide = true;
    idsMission.forEach((id) => {
      const valeur = lireNombre(champs[id]);
      const maximum = id.includes('rec') ? 95 : Infinity;
      const erreur = Number.isNaN(valeur) || valeur <= 0 || valeur > maximum;
      signalerErreur(champs[id], erreur ? 'Saisissez un nombre positif' + (maximum < Infinity ? ' (95 au plus).' : '.') : '');
      if (erreur) {
        valide = false;
      }
    });
    if (!valide) {
      resultatMission.replaceChildren();
      return;
    }

    const altitude = lireNombre(champs['mission-altitude']);
    const largeurPx = lireNombre(champs['mission-largeur-px']);
    const hauteurPx = lireNombre(champs['mission-hauteur-px']);
    // GSD (cm/pixel) = largeur capteur (mm) × altitude (m) × 100 / (focale (mm) × largeur image (px))
    const gsd = (lireNombre(champs['mission-capteur']) * altitude * 100) / (lireNombre(champs['mission-focale']) * largeurPx);
    const empriseLargeur = (gsd * largeurPx) / 100;
    const empriseHauteur = (gsd * hauteurPx) / 100;
    const espacementLignes = empriseLargeur * (1 - lireNombre(champs['mission-rec-lat']) / 100);
    const espacementPhotos = empriseHauteur * (1 - lireNombre(champs['mission-rec-long']) / 100);

    resultatMission.replaceChildren();
    const bloc = creerElement('div', '', 'resultat-calcul');
    [
      ['Résolution au sol (GSD) : ', formaterNombre(gsd, 2) + ' cm/pixel'],
      ['Emprise d’une photo au sol : ', formaterNombre(empriseLargeur, 0) + ' m × ' + formaterNombre(empriseHauteur, 0) + ' m'],
      ['Écart entre deux lignes de vol : ', formaterNombre(espacementLignes, 1) + ' m'],
      ['Distance entre deux photos : ', formaterNombre(espacementPhotos, 1) + ' m']
    ].forEach(([intitule, valeur]) => {
      const ligne = creerElement('p', intitule);
      ligne.appendChild(creerElement('strong', valeur, 'resultat-valeur'));
      bloc.appendChild(ligne);
    });
    resultatMission.appendChild(bloc);
  });
}

// convertisseur mg/kg en kg/ha

// masse de terre d'un hectare egale 10 000 m² × profondeur (m) × densité (t/m³).
function masseTerreParHectare(profondeurCm, densiteApparente) {
  return 10000 * (profondeurCm / 100) * densiteApparente;
}
const formulaireConversion = document.getElementById('formulaire-conversion');
const resultatConversion = document.getElementById('resultat-conversion');

if (formulaireConversion && resultatConversion) {
  formulaireConversion.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const champTeneur = document.getElementById('conv-teneur');
    const champProfondeur = document.getElementById('conv-profondeur');
    const champDensite = document.getElementById('conv-densite');
    const champElement = document.getElementById('conv-element');

    const teneur = lireNombre(champTeneur);
    const profondeur = lireNombre(champProfondeur);
    const densite = lireNombre(champDensite);

    const erreurTeneur = Number.isNaN(teneur) || teneur < 0;
    const erreurProfondeur = Number.isNaN(profondeur) || profondeur <= 0;
    const erreurDensite = Number.isNaN(densite) || densite < 0.8 || densite > 2;
    signalerErreur(champTeneur, erreurTeneur ? 'Saisissez une teneur positive ou nulle.' : '');
    signalerErreur(champProfondeur, erreurProfondeur ? 'Saisissez une profondeur positive.' : '');
    signalerErreur(champDensite, erreurDensite ? 'Densité attendue entre 0,8 et 2 t/m³.' : '');
    if (erreurTeneur || erreurProfondeur || erreurDensite) {
      resultatConversion.replaceChildren();
      return;
    }

    // Le facteur de l'oxyde : P → P2O5 = 2,29 ; K → K2O = 1,205 ; azote inchangé.
    const facteur = Number(champElement.value);
    const masseTerre = masseTerreParHectare(profondeur, densite);
    // 1 mg/kg × 1 t de terre = 1 g ; donc kg/ha = mg/kg × masse (t/ha) / 1000
    const kgParHa = (teneur * masseTerre / 1000) * facteur;

    resultatConversion.replaceChildren();
    const bloc = creerElement('div', '', 'resultat-calcul');
    const ligne1 = creerElement('p', 'Masse de terre analysée : ');
    ligne1.appendChild(creerElement('strong', formaterNombre(masseTerre, 0) + ' t/ha', 'resultat-valeur'));
    const ligne2 = creerElement('p', 'Quantité dans le sol : ');
    ligne2.appendChild(creerElement('strong', formaterNombre(kgParHa, 1) + ' kg/ha', 'resultat-valeur'));
    bloc.appendChild(ligne1);
    bloc.appendChild(ligne2);
    resultatConversion.appendChild(bloc);
  });
}

// ===== OUTIL DE RECOMMANDATION (pages/recommandation.html) =====


// ===== FORMULAIRE DE CONTACT (pages/contact.html) =====

// creation des element 
function creerElement(balise, texte, classe) {
  const element = document.createElement(balise);
  if (texte !== undefined && texte !== null) {
    element.textContent = texte;
  }
  if (classe) {
    element.className = classe;
  }
  return element;
}


function lireNombre(champ) {
  const texte = champ.value.trim().replace(',', '.');
  return texte === '' ? NaN : Number(texte);
}

// affiche ou efface le message d'erreur d'un champ
function signalerErreur(champ, message) {
  const bloc = document.getElementById('bloc-' + champ.id);
  const idMessage = champ.id + '-erreur';
  let zoneMessage = document.getElementById(idMessage);
  if (message) {
    if (!zoneMessage) {
      zoneMessage = creerElement('p', '', 'message-erreur');
      zoneMessage.id = idMessage;
      bloc.appendChild(zoneMessage);
    }
    zoneMessage.textContent = message;
    bloc.classList.add('champ-erreur');
    champ.setAttribute('aria-invalid', 'true');
    champ.setAttribute('aria-describedby', idMessage);
  } else {
    if (zoneMessage) {
      zoneMessage.remove();
    }
    bloc.classList.remove('champ-erreur');
    champ.removeAttribute('aria-invalid');
    champ.removeAttribute('aria-describedby');
  }
}

// met le focus sur le premier champ invalide d'une liste d'ids.
function focaliserPremiereErreur(ids) {
  for (const id of ids) {
    const champ = document.getElementById(id);
    if (champ && champ.getAttribute('aria-invalid') === 'true') {
      champ.focus();
      return;
    }
  }
}
// parcourt les éléments jusqu'au premier id absent.
function pourChaqueId(prefixe, action) {
  let numero = 1;
  let element = document.getElementById(`${prefixe} - ${numero}`);
  while (element) {
    action(element, numero);
    numero += 1;
    element = document.getElementById(`${prefixe} - ${numero}`);
  }
}
//---------------------------------------------------
const formulaireContact = document.getElementById('formulaire-contact');

if (formulaireContact) {
  const idsContact = {
    prenom: 'contact-prenom',
    nom: 'contact-nom',
    email: 'contact-email',
    profil: 'contact-profil',
    objet: 'contact-objet',
    message: 'contact-message',
    consentement: 'contact-consentement'
  };
  const champsContact = {};
  Object.keys(idsContact).forEach((cle) => {
    champsContact[cle] = document.getElementById(idsContact[cle]);
  });
  const champSurface = document.getElementById('contact-surface');
  const champCultureContact = document.getElementById('contact-culture');
  const blocSurface = document.getElementById('bloc-contact-surface');
  const compteur = document.getElementById('contact-compteur');
  const confirmation = document.getElementById('contact-confirmation');
  const longueurMinimale = 20;
  const longueurMaximale = 600;

  const motifEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // une fonction qui renvoie un message d'erreur ou un champ vide si le champ est correct
  const regles = {
    prenom: (champ) => (champ.value.trim().length < 2 ? 'Indiquez votre prénom (2 lettres au moins).' : ''),
    nom: (champ) => (champ.value.trim().length < 2 ? 'Indiquez votre nom (2 lettres au moins).' : ''),
    email: (champ) => (motifEmail.test(champ.value.trim()) ? '' : 'Indiquez une adresse e-mail valide, par exemple nom@exemple.com'),
    profil: (champ) => (champ.value === '' ? 'Choisissez votre profil.' : ''),
    objet: (champ) => (champ.value === '' ? 'Choisissez l’objet de votre demande.' : ''),
    message: (champ) => (champ.value.trim().length < longueurMinimale ? 'Votre message doit contenir au moins ' + longueurMinimale + ' caractères.' : ''),
    consentement: (champ) => (champ.checked ? '' : 'Vous devez accepter que votre message soit traité.')
  };

  const valider = (cle) => {
    const message = regles[cle](champsContact[cle]);
    signalerErreur(champsContact[cle], message);
    return message === '';
  };

  // validation a la sortie du champ puis en direct une fois l'erreur affichée
  Object.keys(champsContact).forEach((cle) => {
    champsContact[cle].addEventListener('blur', () => valider(cle));
    champsContact[cle].addEventListener('input', () => {
      if (champsContact[cle].getAttribute('aria-invalid') === 'true') {
        valider(cle);
      }
    });
  });

  // compteur de caractères
  champsContact.message.addEventListener('input', () => {
    compteur.textContent = champsContact.message.value.length + ' / ' + longueurMaximale + ' caractères';
  });

  // la surface n'est utile que pour une demande de conseil le champ apparaît selon l'objet.
  champsContact.objet.addEventListener('change', () => {
    blocSurface.hidden = champsContact.objet.value !== 'conseil-culture';
  });

  formulaireContact.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const alerte = document.getElementById('alerte-contact');
    alerte.replaceChildren();

    // on valide tout les champs
    const resultats = Object.keys(champsContact).map((cle) => valider(cle));
    let surfaceValide = true;
    if (!blocSurface.hidden && champSurface.value.trim() !== '') {
      const surface = lireNombre(champSurface);
      surfaceValide = !Number.isNaN(surface) && surface > 0;
      signalerErreur(champSurface, surfaceValide ? '' : 'Indiquez une surface positive, en hectares.');
    } else {
      signalerErreur(champSurface, '');
    }

    if (resultats.includes(false) || !surfaceValide) {
      alerte.appendChild(creerElement('p', 'Le formulaire contient des erreurs : corrigez les champs signalés.', 'alerte-formulaire'));
      focaliserPremiereErreur(Object.values(idsContact).concat(['contact-surface']));
      return;
    }

    // on affiche un récapitulatif.
    const recap = [
      ['Nom', champsContact.prenom.value.trim() + ' ' + champsContact.nom.value.trim()],
      ['E-mail', champsContact.email.value.trim()],
      ['Profil', champsContact.profil.selectedOptions[0].textContent],
      ['Objet', champsContact.objet.selectedOptions[0].textContent]
    ];
    if (champCultureContact.value !== '') {
      recap.push(['Culture concernée', champCultureContact.selectedOptions[0].textContent]);
    }
    if (!blocSurface.hidden && champSurface.value.trim() !== '') {
      recap.push(['Surface', champSurface.value.trim() + ' ha']);
    }

    confirmation.replaceChildren();
    confirmation.appendChild(creerElement('h2', 'Merci ' + champsContact.prenom.value.trim() + ' !', 'titre-section'));
    confirmation.appendChild(creerElement('p', 'Votre demande est prête.', 'texte'));
    recap.forEach(([terme, valeur]) => {
      const ligne = creerElement('p', terme + ' : ', 'texte');
      ligne.appendChild(creerElement('strong', valeur));
      confirmation.appendChild(ligne);
    });
    confirmation.hidden = false;
    formulaireContact.hidden = true;
    confirmation.focus();            
  });
}