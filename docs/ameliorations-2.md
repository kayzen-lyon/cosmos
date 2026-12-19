# Kosmos — deuxième lot d'améliorations

Chaque ligne correspond à un changement réellement appliqué dans le code de ce lot. Rien n'est prévu ou seulement proposé.
Quand un même changement touche plusieurs pages, il est compté une fois par page modifiée, et c'est indiqué.

## Typographie KAYZEN (graisses et polices)

1. Les titres et les boutons passent en **Outfit**, la police de titrage de la charte KAYZEN.
2. Le texte courant, la navigation et les libellés passent en **Plus Jakarta Sans**.
3. La serif fine Instrument Serif est retirée : c'est une police de moins à télécharger.
4. Les titres sont en graisse 700 (gras), comme sur kayzen-lyon.com.
5. Les h3 sont en graisse 600 (demi-gras).
6. Taille fluide du h1, entre 34 et 68 px selon l'écran (jeton `--fs-h1`).
7. Taille fluide du h2, entre 26 et 44 px (jeton `--fs-h2`).
8. Taille fluide du h3, entre 19 et 24 px (jeton `--fs-h3`).
9. Interlettrage resserré des grands titres : −0,04 em (jeton `--tracking-display`).
10. Interlettrage resserré des titres courants : −0,025 em (jeton `--tracking-heading`).
11. Interligne du h1 à 1,06.
12. Interligne du h2 à 1,14.
13. Interligne du h3 à 1,25.
14. Retour à la ligne équilibré des titres (`text-wrap: balance`).
15. La partie en retrait des titres (`em`) n'est plus en italique : même police, en gris à 60 %.
16. Bouton d'action principal en gras.
17. Bouton secondaire en demi-gras.
18. Intertitres des fiches ramenés à 28 px pour s'accorder à la nouvelle police.
19. Accueil : titres passés en Outfit gras.
20. Page Planètes : titres passés en Outfit gras.
21. Fiches planètes : titres passés en Outfit gras.
22. Échelles : titres passés en Outfit gras.
23. Image du jour : titre de l'image passé en Outfit gras.
24. Page 404 : titre passé en Outfit gras.
25. Quiz : titres passés en Outfit gras.
26. Pied de page : signature passée en Outfit gras.
27. La famille `serif` est retirée de la configuration Tailwind.
28. La règle qui empêchait le faux gras de la serif est retirée, puisqu'elle ne sert plus.

## Référencement et données structurées

29. Nouvelle fonction `pageMeta()` : titre, description, adresse canonique, Open Graph et Twitter, écrits une seule fois pour toutes les pages.
30. Adresse canonique sur l'accueil.
31. Open Graph de l'accueil : adresse et titre complet.
32. Carte Twitter de l'accueil : titre et description.
33. Politique de référent `strict-origin-when-cross-origin` déclarée dans les métadonnées.
34. Données structurées `Organization` pour KAYZEN.
35. Données structurées `WebSite` pour Kosmos, liées à l'éditeur et en français.
36. Composant `JsonLd` commun, qui échappe le caractère `<` pour qu'aucune donnée ne puisse fermer la balise script.
37. Astéroïdes : métadonnées complètes et fil d'Ariane structuré.
38. Le ciel : métadonnées complètes et fil d'Ariane structuré.
39. Échelles : métadonnées complètes et fil d'Ariane structuré.
40. Exoplanètes : métadonnées complètes et fil d'Ariane structuré.
41. Galaxies : métadonnées complètes et fil d'Ariane structuré.
42. Glossaire : métadonnées complètes et fil d'Ariane structuré.
43. Image du jour : métadonnées complètes et fil d'Ariane structuré.
44. Planètes : métadonnées complètes et fil d'Ariane structuré.
45. Quiz : métadonnées complètes et fil d'Ariane structuré.
46. Sources : métadonnées complètes et fil d'Ariane structuré.
47. Système solaire : métadonnées complètes et fil d'Ariane structuré.
48. Voisinage : métadonnées complètes et fil d'Ariane structuré.
49. Fiches planètes : adresse canonique propre à chaque fiche.
50. Fiches planètes : fil d'Ariane structuré Planètes › nom de la planète.
51. Fiches planètes : la ressource pédagogique porte une adresse absolue, l'image de la texture et son rattachement au site.
52. Glossaire : les 43 termes décrits en `DefinedTermSet`, chacun avec son adresse d'ancre.
53. Exoplanètes : le catalogue décrit en `Dataset`, avec sa source, sa licence, sa date d'extraction et le fichier téléchargeable.
54. Plan du site : date de modification égale à la date de construction.
55. Plan du site : priorités hiérarchisées (accueil, parcours, fiches, outils, sources).
56. Plan du site : fréquence quotidienne pour l'image du jour et les astéroïdes, qui changent chaque jour.

## Sécurité (en-têtes HTTP)

57. L'en-tête `X-Powered-By: Next.js` n'est plus envoyé.
58. HSTS sur deux ans, sous-domaines compris, prêt pour la liste de préchargement.
59. `X-Content-Type-Options: nosniff`.
60. `Referrer-Policy: strict-origin-when-cross-origin` côté serveur.
61. `X-Frame-Options: DENY` : le site ne peut pas être affiché dans un cadre d'un autre site.
62. `Cross-Origin-Opener-Policy: same-origin`.
63. Préchargement DNS autorisé (`X-DNS-Prefetch-Control`).
64. `Permissions-Policy` : caméra, micro, géolocalisation, paiement, USB et ciblage publicitaire désactivés ; plein écran limité au site.
65. Politique de sécurité du contenu (CSP) en production : seules les ressources du site sont chargées par défaut.
66. CSP : aucun plugin (`object-src 'none'`).
67. CSP : la balise `base` ne peut pas détourner les liens (`base-uri 'self'`).
68. CSP : les formulaires ne peuvent envoyer que vers le site (`form-action 'self'`).
69. CSP : interdiction d'être encadré (`frame-ancestors 'none'`).
70. CSP : passage automatique en HTTPS des ressources (`upgrade-insecure-requests`).
71. CSP : les scènes 3D gardent leurs travailleurs (`worker-src 'self' blob:`).
72. Fichier `public/_headers` : mêmes protections pour les fichiers statiques servis par Cloudflare.

## Cache et performance

73. Fichiers `_next/static` (noms hachés) mis en cache un an, marqués immuables. Ils étaient servis sans cache.
74. Textures des planètes en cache 30 jours, avec revalidation en arrière-plan.
75. Données JSON en cache un jour, avec revalidation en arrière-plan sur une semaine.
76. Logo, favicons et icônes en cache 7 jours.
77. Le suivi du défilement ne calcule qu'une fois par image affichée (`requestAnimationFrame`).
78. Écouteurs de défilement et de redimensionnement passifs : ils ne bloquent jamais le défilement.

## Application installable (manifeste)

79. Identifiant d'application stable (`id`).
80. Portée et orientation déclarées.
81. Sens d'écriture déclaré.
82. Catégories « éducation » et « science ».
83. Raccourci vers le Système solaire.
84. Raccourci vers le ciel étoilé.
85. Raccourci vers le quiz.

## Navigation commune

86. L'en-tête devient plus opaque dès que la page défile.
87. L'en-tête prend une ombre au défilement, pour se détacher du contenu.
88. Transition douce de ces deux changements.
89. Barre de progression de lecture, fine ligne cyan sous l'en-tête.
90. Bouton « Revenir en haut de la page », qui apparaît après un écran et demi de défilement.
91. Remontée douce, sauf si le système demande de réduire les animations.
92. Après la remontée, le focus clavier revient au début du contenu.
93. Le bouton caché n'est pas atteignable à la tabulation ni annoncé aux lecteurs d'écran.
94. Le contenu principal peut recevoir le focus (lien d'évitement et retour en haut).
95. Fondu d'entrée à chaque changement de page.
96. Ce fondu est désactivé si le mouvement est réduit.
97. Bloc « Suite du parcours » en bas des 7 étapes, avec l'étape précédente et la suivante.
98. Ce bloc indique « Étape N sur 07 ».
99. La première étape renvoie à l'accueil.
100. La dernière étape propose le quiz.
101. Système solaire : bloc de suite du parcours ajouté.
102. Planètes : bloc de suite du parcours ajouté.
103. Le ciel : bloc de suite du parcours ajouté.
104. Voisinage : bloc de suite du parcours ajouté.
105. Galaxies : bloc de suite du parcours ajouté.
106. Exoplanètes : bloc de suite du parcours ajouté.
107. Échelles : bloc de suite du parcours ajouté.
108. Pied de page : ligne de copyright « © année KAYZEN · Kosmos ».
109. Pied de page : lien « Sources et licences ».
110. Pied de page : lien vers le code source, sous licence MIT.
111. Pied de page : lien « Haut de page ».

## Accueil

112. Galerie des dix corps du parcours, avec leur vraie texture.
113. Composant `Globe` réutilisable : la texture glisse pour simuler la rotation, sans 3D ni JavaScript.
114. Chaque globe tourne à sa propre vitesse.
115. Les globes s'arrêtent si le mouvement est réduit.
116. Léger zoom du globe au survol.
117. Galerie défilable au doigt, avec arrêt net sur chaque planète.
118. Barre de défilement de la galerie masquée, le contenu restant atteignable.
119. Les chiffres clés défilent de 0 à leur valeur quand ils entrent à l'écran.
120. Le HTML contient déjà la valeur finale (moteurs de recherche, JavaScript désactivé).
121. Les lecteurs d'écran lisent toujours la valeur finale, jamais les étapes.
122. Pas d'animation des chiffres s'ils sont visibles dès l'arrivée, ni si le mouvement est réduit.
123. Icône fine pour chacun des cinq outils de « Et aussi ».
124. Indice « Découvrir » animé en bas de l'ouverture, sur grand écran.
125. Le lien « Découvrir » s'arrête sous l'en-tête, sans le masquer.
126. Apparition échelonnée du texte d'ouverture.
127. Section finale « Prêt pour le voyage ? », avec le lancement du parcours et le quiz.
128. Halo cyan très diffus derrière cette section.

## Pages de contenu

129. Planètes : les vignettes deviennent des globes qui tournent.
130. Planètes : comparaison des tailles réelles à la même échelle, à partir des diamètres de la fiche NASA.
131. Planètes : chaque corps de la comparaison est décrit en texte pour les lecteurs d'écran.
132. Planètes : la comparaison explique pourquoi Cérès n'y figure pas (la fiche ne donne pas de diamètre unique).
133. Fiches planètes : bloc « Comparée à la Terre » pour le diamètre, la masse et la gravité.
134. Fiches planètes : rapport écrit en clair (« × 0,53 ») et barres à la même échelle.
135. Fiches planètes : légende des couleurs des barres.
136. Fiches planètes : le lien vers la fiche NASA reprend le style des autres liens.
137. Exoplanètes : les quatre méthodes de détection présentées en cartes.
138. Exoplanètes : un petit schéma par méthode (baisse de lumière, oscillation, pic, image).
139. Glossaire : recherche instantanée.
140. Glossaire : la recherche ignore les accents (« nebuleuse » trouve « nébuleuse »).
141. Glossaire : elle cherche aussi dans les variantes et les définitions.
142. Glossaire : le nombre de mots trouvés est annoncé aux lecteurs d'écran.
143. Glossaire : les lettres sans résultat sont masquées.
144. Quiz : réponse au clavier, touches A à D ou 1 à 4.
145. Quiz : après une réponse, le focus passe sur « Question suivante » ; Entrée suffit pour continuer.
146. Quiz : une astuce indique ces touches sur ordinateur.
147. Quiz : message de fin adapté au score.
148. Image du jour : lien vers la version haute définition quand la NASA la fournit.
149. Astéroïdes : jauge de distance pour chaque passage, comparée au plus lointain de la semaine.

## Corrections trouvées pendant les essais

150. Le ciel : la page débordait en largeur sur téléphone ; la grille est contrainte à l'écran.
151. Voisinage : même débordement sur téléphone, même correction.
152. Galeries défilantes : les libellés réservés aux lecteurs d'écran sortaient de la zone et élargissaient la page ; ils y sont contenus.
153. Glossaire : les sections masquées par la recherche restaient affichées à cause de leur grille ; corrigé.
154. Accueil : sur grand écran, l'image de la galaxie est décalée vers la droite pour ne plus passer sous le texte (la rotation reste centrée sur elle).
155. Accueil : le voile derrière le texte est plus dense, et il s'efface en bas pour laisser lisible la barre d'outils de la scène.
156. Accueil : l'indice « Découvrir » est remonté au-dessus de la ligne de la barre d'outils.
157. Menu : les libellés ne se coupent plus sur deux lignes entre 1024 et 1280 px de large.
158. Sources de chaque page : un libellé d'auteur ou de licence trop long élargissait la page (barre de défilement horizontale) ; il passe maintenant à la ligne.
