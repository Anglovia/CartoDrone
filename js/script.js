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

    // le facteur de l'oxyde : P → P2O5 = 2,29 ; K → K2O = 1,205 ; azote inchangé.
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
const formulaireReco = document.getElementById('formulaire-reco');
const zoneResultat = document.getElementById('resultat-reco');

// les trois éléments comparés avec leur unité 
const elementsNutritifs = [
  { cle: 'azote', nom: 'Azote (N)', unite: 'kg N/ha' },
  { cle: 'phosphore', nom: 'Phosphore (P₂O₅)', unite: 'kg P₂O₅/ha' },
  { cle: 'potassium', nom: 'Potassium (K₂O)', unite: 'kg K₂O/ha' }
];

if (formulaireReco && zoneResultat && typeof besoinsCultures !== 'undefined' && typeof analyseSol !== 'undefined') {
  const champCulture = document.getElementById('reco-culture');
  // chaque donnée du sol a son champ
  const idsSol = {
    surfaceHa: 'sol-surface',
    profondeurCm: 'sol-profondeur',
    densiteApparente: 'sol-densite',
    ph: 'sol-ph',
    azote: 'sol-azote',
    phosphore: 'sol-phosphore',
    potassium: 'sol-potassium',
    matiereOrganique: 'sol-mo',
    texture: 'sol-texture'
  };
  const champsSol = {};
  Object.keys(idsSol).forEach((cle) => {
    champsSol[cle] = document.getElementById(idsSol[cle]);
  });


  // liste déroulante des cultures construite depuis le tableau de donnees.js
  besoinsCultures.forEach((culture) => {
    const option = creerElement('option', culture.nom + ' (' + culture.nomScientifique + ')', 'option-liste');
    option.value = culture.id;
    champCulture.appendChild(option);
  });

  // pré-remplit les champs avec nos analyses les valeurs null restent vides
  let champsManquants = 0;
  Object.keys(champsSol).forEach((cle) => {
    if (analyseSol[cle] === null || analyseSol[cle] === undefined) {
      champsManquants += 1;
    } else {
      champsSol[cle].value = String(analyseSol[cle]);
    }
  });
  

  // lit et contrôle tous les champs du sol renvoie null s'il y a une erreur
  const lireSol = () => {
    const sol = {};
    let valide = true;
    const regles = {
      surfaceHa: { min: 0.0001, max: 100000, message: 'Surface en hectares, supérieure à 0.' },
      profondeurCm: { min: 1, max: 200, message: 'Profondeur entre 1 et 200 cm.' },
      densiteApparente: { min: 0.8, max: 2, message: 'Densité entre 0,8 et 2 t/m³.' },
      ph: { min: 0, max: 14, message: 'pH entre 0 et 14.' },
      azote: { min: 0, max: 100000, message: 'Quantité positive ou nulle, en kg/ha.' },
      phosphore: { min: 0, max: 100000, message: 'Quantité positive ou nulle, en kg/ha.' },
      potassium: { min: 0, max: 100000, message: 'Quantité positive ou nulle, en kg/ha.' },
      matiereOrganique: { min: 0, max: 100, message: 'Pourcentage entre 0 et 100.' }
    };
    Object.keys(regles).forEach((cle) => {
      const valeur = lireNombre(champsSol[cle]);
      const regle = regles[cle];
      const erreur = Number.isNaN(valeur) || valeur < regle.min || valeur > regle.max;
      signalerErreur(champsSol[cle], erreur ? regle.message : '');
      if (erreur) {
        valide = false;
      }
      sol[cle] = valeur;
    });
    sol.texture = champsSol.texture.value;
    signalerErreur(champsSol.texture, sol.texture === '' ? 'Choisissez une texture.' : '');
    if (sol.texture === '') {
      valide = false;
    }
    return valide ? sol : null;
  };

  // compare la culture au sol  renvoie le verdict et la liste des raisons
  const evaluerCulture = (culture, sol) => {
    const raisons = [];

    // pH : à plus d'une unité de la plage tolérée, la correction n'est pas réaliste.
    if (sol.ph >= culture.phMin && sol.ph <= culture.phMax) {
      raisons.push({ niveau: 'ok', texte: 'pH ' + formaterNombre(sol.ph) + ' : dans la plage tolérée (' + formaterNombre(culture.phMin) + ' à ' + formaterNombre(culture.phMax) + ').' });
    } else {
      const ecart = sol.ph < culture.phMin ? culture.phMin - sol.ph : sol.ph - culture.phMax;
      const corrige = sol.ph < culture.phMin ? 'un chaulage (apport de calcaire) pourrait le relever' : 'un apport de matière organique ou de soufre pourrait le baisser';
      if (ecart <= 1) {
        raisons.push({ niveau: 'attention', texte: 'pH ' + formaterNombre(sol.ph) + ' : en dehors de la plage tolérée (' + formaterNombre(culture.phMin) + ' à ' + formaterNombre(culture.phMax) + '), mais l’écart est limité : ' + corrige + '.' });
      } else {
        raisons.push({ niveau: 'bloquant', texte: 'pH ' + formaterNombre(sol.ph) + ' : trop éloigné de la plage tolérée (' + formaterNombre(culture.phMin) + ' à ' + formaterNombre(culture.phMax) + ') pour être corrigé de façon réaliste.' });
      }
    }

    // texture on ne change pas la texture d'un champ
    if (culture.textures.includes(sol.texture)) {
      raisons.push({ niveau: 'ok', texte: 'Texture ' + sol.texture + ' : favorable à cette culture.' });
    } else {
      raisons.push({ niveau: 'bloquant', texte: 'Texture ' + sol.texture + ' : peu adaptée (textures favorables : ' + culture.textures.join(', ') + '). La texture ne se corrige pas.' });
    }

    // matière organique
    if (sol.matiereOrganique >= culture.matiereOrganiqueMin) {
      raisons.push({ niveau: 'ok', texte: 'Matière organique ' + formaterNombre(sol.matiereOrganique) + ' % : suffisante (minimum ' + formaterNombre(culture.matiereOrganiqueMin) + ' %).' });
    } else {
      raisons.push({ niveau: 'attention', texte: 'Matière organique ' + formaterNombre(sol.matiereOrganique) + ' % : inférieure au minimum de ' + formaterNombre(culture.matiereOrganiqueMin) + ' %, à compenser par un apport de compost ou de fumier.' });
    }

    let verdict = 'favorable';
    if (raisons.some((raison) => raison.niveau === 'bloquant')) {
      verdict = 'deconseillee';
    } else if (raisons.some((raison) => raison.niveau === 'attention')) {
      verdict = 'conditions';
    }
    return { verdict, raisons };
  };

  // calcule ce qu'il faut ajouter besoin de la culture  quantité déjà présente (jamais négatif)
  const calculerApports = (culture, sol) => {
    const elements = elementsNutritifs.map((element) => {
      const parHa = Math.max(0, culture[element.cle] - sol[element.cle]);
      return {
        nom: element.nom,
        unite: element.unite,
        besoin: culture[element.cle],
        present: sol[element.cle],
        parHa,
        parcelle: parHa * sol.surfaceHa
      };
    });

    // matière organique pourcentage manquant × masse de terre de l'hectare
    const manqueMO = Math.max(0, culture.matiereOrganiqueMin - sol.matiereOrganique);
    const masseTerre = masseTerreParHectare(sol.profondeurCm, sol.densiteApparente); // t/ha
    const moParHa = (manqueMO / 100) * masseTerre * 1000; // kg/ha
    return {
      elements,
      matiereOrganique: { manque: manqueMO, parHa: moParHa, parcelle: moParHa * sol.surfaceHa },
      masseTerre
    };
  };

  const libellesVerdict = {
    favorable: ['Culture favorable', 'Les conditions du sol conviennent. Il reste à compenser les éventuels manques en éléments nutritifs.'],
    conditions: ['Culture possible sous conditions', 'La culture peut réussir si vous corrigez les points signalés ci-dessous.'],
    deconseillee: ['Culture déconseillée', 'Au moins un facteur du sol ne peut pas être corrigé de façon réaliste.']
  };

  // cellule de tableau en-tête ou donnée avec la bonne classe
  const creerCellule = (balise, texte, classe) => {
    const cellule = creerElement(balise, texte, classe);
    if (balise === 'th') {
      cellule.scope = classe === 'tableau-entete' ? 'col' : 'row';
    }
    return cellule;
  };

  // construit le tableau à apporter  avec des cellules en textContent
  const construireTableau = (apports, sol, culture) => {
    const enveloppe = creerElement('div', '', 'zone-defilante');
    enveloppe.tabIndex = 0;
    enveloppe.setAttribute('role', 'region');
    enveloppe.setAttribute('aria-label', 'Quantités à apporter');
    const tableau = creerElement('table', '', 'tableau');
    tableau.appendChild(creerElement('caption', 'Quantités à apporter (parcelle de ' + formaterNombre(sol.surfaceHa, 2) + ' ha)', 'tableau-legende'));

    const teteTableau = document.createElement('thead');
    const ligneEntete = creerElement('tr', '', 'tableau-ligne');
    ['Élément', 'Besoin de la culture', 'Déjà dans le sol', 'À apporter par hectare', 'À apporter pour la parcelle'].forEach((titre) => {
      ligneEntete.appendChild(creerCellule('th', titre, 'tableau-entete'));
    });
    teteTableau.appendChild(ligneEntete);
    tableau.appendChild(teteTableau);

    const corps = document.createElement('tbody');
    apports.elements.forEach((element) => {
      const ligne = creerElement('tr', '', 'tableau-ligne');
      ligne.appendChild(creerCellule('th', element.nom, 'tableau-titre-ligne'));
      ligne.appendChild(creerCellule('td', formaterNombre(element.besoin) + ' ' + element.unite, 'tableau-cellule'));
      ligne.appendChild(creerCellule('td', formaterNombre(element.present) + ' ' + element.unite, 'tableau-cellule'));
      ligne.appendChild(creerCellule('td', element.parHa === 0 ? 'Rien à ajouter' : formaterNombre(element.parHa) + ' ' + element.unite, 'tableau-cellule'));
      ligne.appendChild(creerCellule('td', element.parcelle === 0 ? 'Rien à ajouter' : formaterNombre(element.parcelle) + ' ' + element.unite.replace('/ha', ''), 'tableau-cellule'));
      corps.appendChild(ligne);
    });

    const ligneMO = creerElement('tr', '', 'tableau-ligne');
    ligneMO.appendChild(creerCellule('th', 'Matière organique', 'tableau-titre-ligne'));
    ligneMO.appendChild(creerCellule('td', 'Au moins ' + formaterNombre(culture.matiereOrganiqueMin) + ' %', 'tableau-cellule'));
    ligneMO.appendChild(creerCellule('td', formaterNombre(sol.matiereOrganique) + ' %', 'tableau-cellule'));
    ligneMO.appendChild(creerCellule('td', apports.matiereOrganique.parHa === 0 ? 'Rien à ajouter' : formaterNombre(apports.matiereOrganique.parHa, 0) + ' kg MO/ha', 'tableau-cellule'));
    ligneMO.appendChild(creerCellule('td', apports.matiereOrganique.parcelle === 0 ? 'Rien à ajouter' : formaterNombre(apports.matiereOrganique.parcelle, 0) + ' kg MO', 'tableau-cellule'));
    corps.appendChild(ligneMO);

    tableau.appendChild(corps);
    enveloppe.appendChild(tableau);
    return enveloppe;
  };

  const afficherResultat = (culture, sol, evaluation, apports) => {
    zoneResultat.replaceChildren();

    const [titre, phrase] = libellesVerdict[evaluation.verdict];
    const verdict = creerElement('div', '', 'verdict verdict-' + evaluation.verdict);
    verdict.appendChild(creerElement('h3', titre + ' : ' + culture.nom, 'verdict-titre'));
    verdict.appendChild(creerElement('p', phrase));
    zoneResultat.appendChild(verdict);

    const raisons = creerElement('ul', '', 'liste-raisons');
    evaluation.raisons.forEach((raison, indice) => {
      raisons.appendChild(creerElement('li', raison.texte, 'raison raison-' + raison.niveau + ' raison-' + (indice + 1)));
    });
    zoneResultat.appendChild(raisons);

    zoneResultat.appendChild(creerElement('h3', 'Éléments à ajouter', 'resultat-titre'));
    zoneResultat.appendChild(construireTableau(apports, sol, culture));

    zoneResultat.appendChild(creerElement(
      'p',
      'La matière organique est exprimée en kg de matière organique pure : un compost ou un fumier n’en contient qu’une partie, il en faut donc davantage. Rendement visé pour ' + culture.nom.toLowerCase() + ' : ' + formaterNombre(culture.rendementVise) + ' t/ha.',
      'note'
    ));

    if (culture.aVerifier) {
      zoneResultat.appendChild(creerElement('p', 'Attention : les besoins de cette culture sont encore à vérifier. Source : ' + culture.source, 'note'));
    } else {
      zoneResultat.appendChild(creerElement('p', 'Source des besoins : ' + culture.source, 'note'));
    }
  };

  formulaireReco.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const alerte = document.getElementById('alerte-reco');
    alerte.replaceChildren();

    const culture = besoinsCultures.find((element) => element.id === champCulture.value);
    signalerErreur(champCulture, culture ? '' : 'Choisissez une culture.');
    const sol = lireSol();

    if (!culture || !sol) {
      zoneResultat.replaceChildren();
      alerte.appendChild(creerElement('p', 'Le formulaire contient des erreurs : corrigez les champs signalés.', 'alerte-formulaire'));
      focaliserPremiereErreur(['reco-culture'].concat(Object.values(idsSol)));
      return;
    }

    const evaluation = evaluerCulture(culture, sol);
    const apports = calculerApports(culture, sol);
    afficherResultat(culture, sol, evaluation, apports);
    zoneResultat.focus();

  });
}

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

/* ===== PROFIL DE LA FOSSE (pages/fosse.html) ===== */
const horizonsFosse = [
  {
    code: 'O',
    nom: 'Horizon O — litière',
    profondeur: '0 à 3 cm ',
    aspect: 'Débris de feuilles et de tiges, peu ou pas décomposés, noirs à brun très foncé.',
    role: 'Réserve de matière organique qui nourrit le sol. Souvent absent d’un champ labouré.',
    racines: 'Radicelles très fines et champignons.'
  },
  {
    code: 'A',
    nom: 'Horizon A — horizon de surface',
    profondeur: '3 à 25 cm ',
    aspect: 'Brun foncé : la matière organique est mêlée aux particules minérales. Structure grumeleuse, meuble.',
    role: 'Zone la plus vivante (vers de terre, microbes). Là se trouvent l’essentiel des éléments nutritifs assimilables et des racines.',
    racines: 'Très nombreuses.'
  },
  {
    code: 'B',
    nom: 'Horizon B — horizon d’accumulation',
    profondeur: '25 à 70 cm ',
    aspect: 'Couleur plus vive (ocre, jaune ou rouge selon les oxydes de fer). Plus riche en argile, structure en blocs.',
    role: 'Retient l’eau et les éléments entraînés depuis la surface. Sa texture et sa compacité conditionnent l’enracinement profond et le drainage.',
    racines: 'Moins nombreuses ; elles suivent les fissures.'
  },
  {
    code: 'C',
    nom: 'Horizon C — roche-mère altérée',
    profondeur: '70 à 110 cm ',
    aspect: 'Matériau fragmenté, peu structuré, avec des morceaux de roche encore reconnaissables.',
    role: 'Source minérale du sol : son altération libère lentement des éléments (potassium, phosphore…).',
    racines: 'Rares.'
  },
  {
    code: 'R',
    nom: 'Horizon R — roche-mère',
    profondeur: 'au-delà de 110 cm ',
    aspect: 'Roche dure et saine, non altérée.',
    role: 'Limite la profondeur utile du sol pour les racines.',
    racines: 'Aucune.'
  }
];

const listeHorizons = document.getElementById('liste-horizons');
const detailHorizon = document.getElementById('detail-horizon');

if (listeHorizons && detailHorizon) {
  const boutonsHorizons = []; // on garde les boutons dans un tableau pas besoin de les rechercher

  // remplit le panneau avec la description de l'horizon choisi
  const afficherHorizon = (horizon) => {
    detailHorizon.replaceChildren();
    detailHorizon.appendChild(creerElement('h3', horizon.nom, 'panneau-blanc-titre'));
    detailHorizon.appendChild(creerElement('p', 'Profondeur : ' + horizon.profondeur, 'detail-animation'));
    [
      ['Aspect', horizon.aspect],
      ['Rôle', horizon.role],
      ['Racines', horizon.racines]
    ].forEach(([terme, definition]) => {
      detailHorizon.appendChild(creerElement('p', terme, 'detail-terme'));
      detailHorizon.appendChild(creerElement('p', definition, 'detail-animation'));
    });
  };

  horizonsFosse.forEach((horizon, indice) => {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'horizon horizon-' + horizon.code.toLowerCase();
    bouton.setAttribute('aria-pressed', 'false');
    bouton.appendChild(creerElement('span', horizon.code, 'horizon-code'));
    bouton.appendChild(creerElement('span', horizon.nom.split('— ')[1]));
    bouton.appendChild(creerElement('span', horizon.profondeur, 'horizon-profondeur'));

    bouton.addEventListener('click', () => {
      boutonsHorizons.forEach((autre) => {
        autre.classList.remove('actif');
        autre.setAttribute('aria-pressed', 'false');
      });
      bouton.classList.add('actif');
      bouton.setAttribute('aria-pressed', 'true');
      afficherHorizon(horizon);
    });

    boutonsHorizons.push(bouton);
    listeHorizons.appendChild(bouton);
    if (indice === 0) {
      bouton.click(); // l'horizon O est affiché au départ
    }
  });
}