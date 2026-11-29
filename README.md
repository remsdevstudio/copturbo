# Police Road

Jeu de conduite en vue du dessus (clone de *Smashy Road: Wanted 2*), en HTML / CSS / JavaScript et Three.js. Fuis la police, ramasse des billets, débloque de nouvelles voitures.

## Lancer le jeu

Aucune étape de build : ouvre `index.html` dans un navigateur récent (connexion requise pour charger Three.js et la police depuis un CDN).

Pour un serveur local :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Pour le publier avec GitHub Pages : *Settings → Pages →* branche `main`, dossier `/ (root)`.

## Contrôles

| Touche | Action |
|---|---|
| ↑ / W / Z | Accélérer |
| ↓ / S | Freiner, marche arrière |
| ← → / A Q D | Tourner |
| Espace | Frein à main |
| E | Sortir du véhicule ; à pied, viser la voiture la plus proche pour la voler |
| Échap | Pause et paramètres |

## Progression

Le score fait monter le niveau de recherche (jusqu'à 10 étoiles). De nouveaux ennemis apparaissent selon le score :

| Score | Ennemi |
|---|---|
| 0 | Police |
| 500 | SWAT |
| 1000 | Armée (Humvee) |
| 1350 | Hélicoptères |
| 2700 | Tanks |
| 4050 | Ovnis |

L'argent, les voitures débloquées et les réglages sont sauvegardés dans le `localStorage` du navigateur (clé `pr`).

## Structure du projet

```
index.html          Page et interface (HUD, menus, garage, roue, paramètres)
css/style.css       Styles
js/                 Code du jeu, un fichier par domaine (voir l'ordre ci-dessous)
```

Les fichiers de `js/` sont des scripts classiques qui **partagent la même portée globale**. Ils doivent être chargés dans cet ordre, qui est celui d'`index.html` :

| Fichier | Contenu |
|---|---|
| `core.js` | Utilitaires, génération du monde (routes, biomes, eau, cellules solides), palette |
| `data.js` | Véhicules, ennemis, état du joueur, sauvegarde |
| `renderer.js` | Renderer, scène, caméra, soleil et carte d'ombre |
| `geometry.js` | Matériaux, géométries, voxels fusionnés |
| `particles.js` | Particules (InstancedMesh) |
| `world.js` | Arbres, cellules de ville, chargement selon la zone visible |
| `models.js` | Piéton animé, carrosseries, hélicos, ovnis |
| `entities.js` | État global de la partie, création des entités, explosions |
| `physics.js` | Conduite, collisions, dégâts |
| `effects.js` | Fumée, destruction, poussière, billets, transparence des bâtiments |
| `supply.js` | Hélicoptère de ravitaillement, caisses et bonus temporaires |
| `spawn.js` | Initialisation d'une partie, apparition des civils et des ennemis |
| `ai-police.js` | IA de la police : visibilité directe, chemin A*, évitement des murs |
| `ai-traffic.js` | IA des civils : voies, intersections, priorités, dépassements |
| `game.js` | Boucle de jeu, fin de partie, HUD, rendu |
| `ui.js` | Transitions d'écran, garage, roue de la chance, paramètres, clavier |
| `main.js` | Démarrage |

## Notes techniques

- Three.js r128 est chargé depuis cdnjs ; pas de dépendance npm.
- Le code est écrit en scripts classiques (pas de modules ES), ce qui permet d'ouvrir `index.html` directement depuis le disque.
- Le menu principal fait tourner la partie en fond avec la voiture du joueur en pilote automatique (`ai-traffic.js`).
