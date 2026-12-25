# La Plaque, site de food truck

Site vitrine d'une page : histoire au scroll avec burger en vraies photos, carte, atelier « Composez le vôtre », tournée, contact.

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

Photos Unsplash, licence gratuite et commerciale, détourées et découpées en couches (`public/photos`, empilage dans `src/pile.js`). Pour un vrai client, les remplacer par ses propres photos : elles doivent montrer ce qui est vraiment servi.

Identifiants Unsplash : 1594212699903, 1598182198871, 1568901346375, 1549611016, 1553979459, 1520072959219, 1630384060421.

 Polices : Barlow et Barlow Condensed, licence OFL.
