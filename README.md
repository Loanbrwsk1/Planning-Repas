# Planning repas

Enregistre tes plats (recherche dans TheMealDB ou saisie libre), consulte leur fiche recette, puis place-les
sur les 14 créneaux (midi / soir) de la semaine. Un plat placé devient indisponible ; il redevient disponible
si tu le retires du calendrier.

API utilisée : TheMealDB (https://www.themealdb.com/api.php), clé de test publique, sans inscription.

## Pages
- Mes plats (onglet) : liste, filtre, modale d'ajout avec recherche API
- Semaine (onglet) : calendrier midi / soir, modale de choix du plat
- Fiche d'un plat (`/plat/[id]`) : ingrédients et préparation chargés depuis l'API

## Installer

```bash
npm install
npx expo start
```

## En image
![252](app://7ed6205accdc94acb734576c06a59d8d9317/home/loan/Documents/Programmation/Android/Planning-Repas/img/recherche.jpg?1796745342542)

![254](img/plat_recherché.jpg)

![258](img/semaine.jpg)

![264](img/choix_d'un_plat.jpg)

![263](img/ajout_du_plat.jpg)

![267](img/plat_deja_planifie.jpg)

## IA
Usage de l'IA sur la partie API, la sauvegarde