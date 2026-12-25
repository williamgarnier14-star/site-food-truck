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
  burgers: [
    { nom: 'La Plaque', prix: 10, photo: 'pile', texte: 'Steak grillé, cheddar, oignon rouge, tomate, salade, mayonnaise maison' },
    { nom: 'Double Voie', prix: 13.5, photo: 'double', texte: 'Deux steaks smashés, cheddar, cornichons, tomate, salade, sauce maison' },
    { nom: 'La Coulée', prix: 12, photo: 'coulant', texte: 'Steak smashé, cheddar fondu, bacon grillé, oignons confits, cornichons' },
    { nom: 'Le Sous-Bois', prix: 12.5, photo: 'champignons', texte: 'Steak épais, fromage fondu, champignons poêlés, chou rouge' },
    { nom: 'Poids Lourd', prix: 16.5, photo: 'triple', texte: 'Trois steaks smashés, cheddar, bacon, cornichons, tomates confites' },
    { nom: 'La Déviation', prix: 11, photo: 'vege', texte: 'Galette de quinoa, halloumi grillé, avocat, tomate, roquette', vege: true },
  ],
  frites: [
    { nom: 'Petit cornet', prix: 3 },
    { nom: 'Grand cornet', prix: 4.5 },
    { nom: 'Cornet cheddar oignons', prix: 6 },
    { nom: 'Oignons frits', prix: 4.5 },
  ],
  douceurs: [
    { nom: 'Cookie du jour', prix: 2.5 },
    { nom: 'Limonade', prix: 3 },
    { nom: 'Soda, eau pétillante', prix: 2 },
  ],
};

// Prix de l'atelier « Composez le vôtre »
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
