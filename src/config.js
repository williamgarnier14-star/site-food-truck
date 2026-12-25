// ─────────────────────────────────────────────────────────────
//  TOUT CE QUI EST À PERSONNALISER EST ICI.
//  Nom, téléphone, carte, prix et emplacements sont des EXEMPLES :
//  remplacez-les avant de mettre le site en ligne.
// ─────────────────────────────────────────────────────────────
export const site = {
  nom: 'La Plaque',
  url: 'https://site-food-truck-exemple.vercel.app', // sert au partage sur les réseaux
  telephone: '06 39 98 00 00', // numéro fictif réservé par l'Arcep
  email: 'bonjour@laplaque.example',
  demo: true, // affiche « Site de démonstration » et demande à Google de ne pas l'indexer ; false pour un vrai client
  instagram: '', // ex. 'https://instagram.com/moncompte' (vide = masqué)
};

export const carte = {
  // photo : nom d'un fichier de public/photos (sans .webp)
  signature: { nom: 'La Plaque', prix: 10, photo: 'table', texte: "Le seul burger de la carte, donc celui qu'on soigne\u00a0: steak smashé, cheddar, oignon rouge, tomate, salade et mayonnaise maison dans un pain brioché toasté." },
  // fond : papier ou noir
  rayons: [
    { id: 'pokes', nom: 'Poké bowls', fond: 'papier', plats: [
      { nom: 'Poké saumon', prix: 12.5, photo: 'saumon', texte: 'Saumon cru, riz, concombre, edamame, wakamé, nori, sésame' },
      { nom: 'Poké thon', prix: 13, photo: 'thon', texte: 'Thon mariné, avocat, carotte, edamame, concombre, chou rouge' },
      { nom: 'Poké poulet', prix: 11.5, photo: 'poulet', texte: 'Poulet grillé aux épices, maïs, tomate, œuf, concombre, chou rouge' },
    ] },
    { id: 'partager', nom: 'À partager', fond: 'noir', plats: [
      { nom: 'Frites maison', prix: 4.5, photo: 'frites', texte: 'Coupées au camion, cuites deux fois, salées à la sortie du bain' },
      { nom: 'Poulet laqué', prix: 8, photo: 'wings', texte: 'Six morceaux, laque sucrée-piquante, sésame, sauce au yaourt' },
      { nom: 'Trio de tacos', prix: 10, photo: 'tacos', texte: 'Viande effilochée, oignon, coriandre, pico de gallo, citron vert' },
    ] },
    { id: 'desserts', nom: 'Desserts', fond: 'papier', plats: [
      { nom: 'Brownie glacé', prix: 6.5, photo: 'brownie', texte: 'Brownie tiède, deux boules vanille, sauce chocolat, amandes' },
      { nom: 'Crêpes fraises', prix: 6, photo: 'crepes', texte: 'Trois crêpes roulées, chantilly, fraises et framboises' },
      { nom: 'Donuts', prix: 3.5, photo: 'donuts', texte: "Glaçage chocolat, filet vanille, vermicelles. Prix à l'unité" },
    ] },
    { id: 'boissons', nom: 'Boissons', fond: 'noir', plats: [
      { nom: 'Citronnade', prix: 4, photo: 'citronnade', texte: 'Citron jaune, citron vert, menthe fraîche' },
      { nom: 'Milkshake fraise', prix: 5.5, photo: 'milkshake', texte: 'Fraises mixées et glace vanille' },
      { nom: 'Thé glacé', prix: 3.5, photo: 'the', texte: 'Thé noir infusé à froid, citron vert' },
    ] },
  ],
};

// Prix de l'atelier « La Plaque à votre façon » (le burger par défaut doit coûter le prix de la signature)
export const atelier = { base: 5.5, steak: 2.5, fromage: 0.5, garniture: 0.5 };

// jour : 1 = lundi … 7 = dimanche. Un jour absent = camion au garage.
export const tournee = [
  { jour: 2, lieu: 'Place du Marché', de: '11:30', a: '14:00' },
  { jour: 3, lieu: 'Parking de la Gare', de: '18:30', a: '21:30' },
  { jour: 4, lieu: "Zone d'activités", de: '11:30', a: '14:00' },
  { jour: 5, lieu: 'Place de la Mairie', de: '18:30', a: '22:00' },
  { jour: 6, lieu: 'Bord du Lac', de: '11:30', a: '22:00' },
];

export const JOURS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const euros = (n) => n.toFixed(2).replace('.', ',') + ' €';
export const telLien = site.telephone.replace(/\s/g, '').replace(/^0/, '+33');
