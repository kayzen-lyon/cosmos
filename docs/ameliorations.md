# 150 améliorations qualitatives — décembre 2026

Toutes ces améliorations ont été **appliquées** au code. Elles suivent la méthode KAYZEN :
- l'ambre ne sert qu'à l'action principale et aux liens ;
- un élément visuel fort par section ;
- le mouvement est réduit quand le système le demande.

Vérifications après application : lint (0 erreur), TypeScript, 32 tests unitaires, build de production, 19 tests de bout en bout
avec analyse d'accessibilité axe sur les 14 pages, et contrôle visuel dans le navigateur.

## A. Fondations du Design System (`app/globals.css`)

1. Utilitaire `.panel` : un seul style de panneau (filet fin, ombre e1) à la place des cartes bordure + fond répétées.
2. Utilitaire `.panel-lien` : le panneau cliquable se relève légèrement au survol.
3. Utilitaire `.cadre-scene` : cadre commun des scènes 3D (rayon de carte, ombre e3).
4. Utilitaire `.legende` : légendes de scènes et de figures homogènes, limitées à 80 caractères.
5. Utilitaire `.pastille` : boutons de navigation en pilule, zone cliquable d'au moins 36 px.
6. Utilitaire `.encadre` : encadré d'information neutre, avec un filet cyan à gauche.
7. Utilitaire `.lien` : soulignement discret qui passe au cyan au survol.
8. Utilitaire `.tableau` : un seul style pour tous les tableaux de données.
9. En-têtes de tableau en petites capitales à chasse fixe.
10. Survol des lignes de tableau pour suivre une ligne à l'œil.
11. Chiffres à chasse fixe (`tabular-nums`) dans les tableaux, pour aligner les colonnes.
12. Utilitaire `.cadre-tableau` : défilement horizontal maîtrisé et coins arrondis.
13. Utilitaire `.verre` : panneaux posés sur les scènes 3D en verre fumé, lisibles au-dessus des étoiles.
14. Utilitaire `.btn-outil` : petits boutons d'outil sur les scènes.
15. Utilitaire `.champ` : champs de saisie homogènes, bordure cyan au focus.
16. Barre de défilement assortie au thème sombre.
17. Défilement doux vers les ancres, seulement si le mouvement n'est pas réduit.
18. Suppression du flash gris au toucher sur mobile.
19. Rendu typographique `optimizeLegibility` (crénage et ligatures).
20. Taille optique automatique des polices.
21. Fond de remplacement sous les images pendant leur chargement.
22. Légendes de tableau placées au-dessus du tableau.
23. Ancres (`:target`) décalées sous l'en-tête fixe.
24. Léger enfoncement des boutons principaux au clic.
25. Mode « transparence réduite » : panneaux 3D opaques.
26. Mode « couleurs forcées » (contraste élevé de Windows) : filets toujours visibles.
27. Mode « couleurs forcées » : point des surtitres visible, sans halo.
28. Impression : en-tête, pied de page et scènes 3D masqués.
29. Impression : texte noir sur fond blanc, sans grain.
30. Impression : adresse affichée après chaque lien externe.

## B. En-tête et navigation

31. Le menu se referme après chaque navigation (il restait ouvert, car le site navigue sans recharger la page).
32. La touche Échap ferme le menu et rend le focus au bouton.
33. Un clic en dehors ferme le menu.
34. Hauteur du menu limitée à l'écran, avec défilement interne sur les petits écrans.
35. Le défilement du menu ne fait plus défiler la page derrière.
36. Ouverture du menu en fondu léger.
37. Nom accessible explicite du bouton : « Menu complet du site ».

## C. Technique et métadonnées (`app/layout.tsx`)

38. Préconnexion au serveur des images de la NASA (`images-assets.nasa.gov`).
39. Résolution DNS anticipée pour `apod.nasa.gov`.
40. Résolution DNS anticipée pour `cdn.esahubble.org`.
41. Résolution DNS anticipée pour `cdn.esawebb.org`.
42. Les chiffres ne sont plus transformés en liens téléphoniques sur mobile (`formatDetection`).
43. Catégorie « education » déclarée dans les métadonnées.

## D. Fiche planète (`app/planetes/[slug]`)

44. Fil d'Ariane en petites capitales à chasse fixe.
45. Page en cours mise en valeur dans le fil d'Ariane.
46. Séparateur « / » masqué aux lecteurs d'écran.
47. Accroche limitée à 68 caractères par ligne.
48. Espacement des deux colonnes élargi sur grand écran.
49. La colonne du globe et des chiffres clés reste visible pendant la lecture.
50. Navigation précédente / suivante en deux grands blocs.
51. Libellés « Planète précédente » et « Planète suivante ».
52. Flèches qui glissent au survol, dans le bon sens.
53. Galerie NASA : zoom doux au survol.
54. Galerie NASA : dimensions réservées, la page ne saute plus au chargement.
55. Galerie NASA : décodage asynchrone des images.
56. Galerie NASA : légende séparée par un filet.
57. Galerie NASA : lien du titre discret.

## E. Galaxies

58. Mention « vue d'artiste » en légende lisible, au lieu d'un texte ambre.
59. Images Hubble et Webb : zoom doux au survol.
60. Images : dimensions réservées.
61. Titre des images en police d'interface, en gras.
62. Légende des images sur fond de carte, séparée par un filet.
63. Coordonnées J2000 sans retour à la ligne.
64. Tableau des galaxies de Messier au style commun.
65. Note sur la taille apparente en légende.
66. Cadre de la scène 3D unifié.

## F. Le ciel

67. Cadre de la scène 3D unifié.
68. Légende de la carte au style commun.
69. Tableau des 20 étoiles les plus brillantes au style commun.
70. Défilement horizontal maîtrisé du tableau sur mobile.

## G. Voisinage

71. Cadre de la scène 3D unifié.
72. Légende de la carte au style commun.
73. Tableau défilant avec en-tête collant opaque.
74. Boutons de vue en boutons d'outil.
75. Panneau d'information en verre fumé.

## H. Système solaire

76. Cadre de la scène 3D unifié.
77. Avertissement d'échelle en verre fumé, filet cyan.
78. Panneau « Visites guidées » en verre fumé.
79. Panneau de l'astre sélectionné en verre fumé.
80. Liste des astres en verre fumé.
81. Survol plus net des éléments de liste.
82. Champ de date au style commun.
83. Encadré de la visite en cours souligné en cyan.

## I. Explorateur du ciel

84. Champ de recherche en pilule.
85. Résultats de recherche en verre fumé.
86. Survol et focus visibles sur les résultats.
87. Panneau de l'étoile sélectionnée en verre fumé.
88. Réglages d'affichage posés sur une pilule en verre.

## J. Réglages de la galaxie et chargement 3D

89. Panneau des réglages en verre fumé.
90. Séparateur en filet fin.
91. Indicateur de chargement des scènes plus fin, en cyan.

## K. Exoplanètes

92. Avertissement « valeurs de catalogue » en encadré neutre (plus d'ambre).
93. Panneau des filtres au style commun.
94. Listes déroulantes au style commun.
95. Champ de recherche au style commun.
96. Boutons de pagination en pastilles.
97. Boutons de pagination désactivés non cliquables.
98. Tableau du catalogue au style commun.

## L. Échelles de l'Univers

99. Frise verticale en dégradé cyan qui s'estompe.
100. Repères dont la taille grandit avec la puissance de dix.
101. Halo lumineux des repères.
102. Numérotation « Marche 01 » à « Marche 0n ».
103. Titres des étapes en serif.
104. Puissance de dix affichée en grand chiffre serif.
105. Unité « m » en chasse fixe.
106. Barre logarithmique plus fine.
107. Barre en dégradé cyan, sans la couleur d'action.
108. Description limitée à 68 caractères par ligne.
109. Rapport avec l'étape précédente mis en avant (« × 11 »).
110. Pied de chaque étape séparé par un filet.
111. Légende mise à jour : le point aussi est logarithmique.

## M. Glossaire

112. Barre des lettres qui reste visible au défilement.
113. Lettres en pastilles.
114. Grande lettre serif en tête de chaque section.
115. Lettre de section qui reste visible sur grand écran.
116. Définitions sur deux colonnes sur grand écran.
117. Termes en police d'interface, en gras.
118. Interligne plus aéré des définitions.
119. Sources séparées par un filet.
120. Le terme ouvert depuis un lien est mis en valeur en cyan.
121. Ancres décalées sous la barre des lettres.

## N. Sources et licences

122. Mention d'indépendance en encadré.
123. Nombre de sources affiché dans chaque pastille de catégorie.
124. Grands titres de catégorie avec compteur.
125. Sources sur deux colonnes sur grand écran.
126. Titres des sources en police d'interface, en gras.
127. Liens des sources discrets (plus d'ambre).
128. Étiquettes Auteur, Licence, Usage, Obligation en chasse fixe.
129. Détails séparés du titre par un filet.
130. Notice de licence limitée en hauteur, avec défilement.
131. Notice défilante accessible au clavier.
132. Survol visible du résumé « Notice de licence complète ».

## O. Image du jour

133. Image chargée en priorité (`fetchPriority`).
134. Fond noir derrière l'image, pour les formats étroits.
135. Légende sur deux colonnes : titre et crédit.
136. Titre de l'image en serif.
137. Date et crédit en chasse fixe.
138. Explication présentée avec un surtitre « Texte original en anglais ».
139. Explication plus grande, limitée à 68 caractères par ligne.
140. Message d'indisponibilité en encadré.
141. Note sur le stockage de l'image en légende.

## P. Astéroïdes proches

142. Badge « potentiellement dangereux » neutre (plus d'ambre, qui signale l'action).
143. Point repère dans le badge.
144. Dates sans retour à la ligne.
145. Texte d'introduction limité à 68 caractères par ligne.
146. Message d'indisponibilité en encadré.

## Q. Quiz

147. Barre de progression des questions et jauge du score final.
148. Réponses précédées des lettres A à D, hauteur minimale de 56 px.
149. Couleurs de réponse reliées aux jetons, toujours doublées d'un libellé.
150. Pages 404 et d'erreur refaites : grand « 404 » décoratif, bouton d'action, étapes en panneaux numérotés, boutons en pilule.
