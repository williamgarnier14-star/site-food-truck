# La Plaque, site de food truck

Site vitrine d'une page : histoire au scroll avec burger en vraies photos, carte, atelier « La Plaque à votre façon », tournée, contact.

## Personnaliser

Tout est dans **`src/config.js`** : nom, téléphone, email, carte, prix, emplacements et horaires. Les valeurs actuelles sont des exemples. Les textes d'accroche sont dans `index.html`, les couleurs en haut de `src/style.css`.

## Lancer

```bash
npm install
npm run dev
```

`npm run build` génère le site dans `dist/`. Vercel et Netlify le détectent automatiquement (Vite).

## Lire une immatriculation

`LP-215-CM` : **LP** La Plaque, **2** steaks, **15** garnitures (1 salade + 2 tomate + 4 oignon rouge + 8 cornichons + 16 bacon), **C** cheddar (B bleu, S sans), **M** sauce maison (B barbecue, P piquante).

## Avant la mise en ligne

- Remplacer les exemples de `src/config.js`, renseigner `url`.
- Vérifier la liste des allergènes et les promesses des textes (« maison », « coupées au camion »).
- Passer `demo` à `false` et ajouter les mentions légales.

## Photos

Photos Unsplash, licence gratuite et commerciale, dans `public/photos`. Les plats gardent leur décor d'origine. Le burger de l'accueil vient d'une seule photo (1594212699903) : `scene.webp` est son décor, `entier.webp` le burger intact, les autres fichiers ses couches, empilées par `src/pile.js`. Pour un vrai client, remplacer par ses propres photos : elles doivent montrer ce qui est vraiment servi.

Identifiants Unsplash : 1594212699903, 1598182198871, 1630384060421, 1602881917445, 1597958792579, 1546069901, 1527477396000, 1551504734, 1624353365286, 1587314168485, 1551024601, 1621263764928, 1579954115545, 1556679343.

 Polices : Barlow et Barlow Condensed, licence OFL.

## Les frites qui tombent
`src/frites.js` : les frites de la photo sont découpées une par une (`frites-couches.webp`) et tombent en trois paquets dans le même panier, vidé (`grand-frites-vide.webp`), derrière son grillage (`frites-grille.webp`), jusqu'à retrouver la photo d'origine. Instants des paquets : `PAQUETS` ; durée de chute : `CHUTE`. L'effet rejoue quand on remonte puis redescend, et ne se lance pas si le visiteur a demandé moins d'animations.
