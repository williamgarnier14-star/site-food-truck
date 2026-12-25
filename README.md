# La Plaque, site de food truck

Site vitrine d'une page : histoire au scroll avec burger 3D, carte, atelier « Composez le vôtre », tournée, contact.

## Personnaliser

Tout est dans **`src/config.js`** : nom, téléphone, email, carte, prix, emplacements et horaires. Les valeurs actuelles sont des exemples. Les textes d'accroche sont dans `index.html`, les couleurs en haut de `src/style.css`.

## Lancer

```bash
npm install
npm run dev
```

`npm run build` génère le site dans `dist/`. Vercel et Netlify le détectent automatiquement (Vite).

## Lire une immatriculation

`BF-215-CM` : **BF** bœuf (VG végé), **2** steaks, **15** garnitures (1 salade + 2 tomate + 4 oignon rouge + 8 cornichons), **C** cheddar (B bleu, S sans), **M** sauce maison (B barbecue, P piquante, S sans).

## Avant la mise en ligne

- Remplacer les exemples de `src/config.js`, renseigner `url`.
- Vérifier la liste des allergènes et les promesses des textes (« maison », « coupées au camion »).
- Passer `demo` à `false` et ajouter les mentions légales.

Les modèles 3D sont créés en code (`src/food.js`). Polices : Barlow et Barlow Condensed, licence OFL.
