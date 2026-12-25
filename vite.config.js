import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { site, carte, tournee, JOURS, euros, telLien } from './src/config.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const h = (s) => s.replace(':', 'h');

const taille = (f) => { const b = readFileSync(`public/photos/${f}.webp`); return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; };
const burger = (b) => { const [w, h] = taille(b.photo); return `<li class="plat"><img src="./photos/${b.photo}.webp" width="${w}" height="${h}" alt="${esc(b.nom)} : ${esc(b.texte.toLowerCase())}" loading="lazy"><h3>${esc(b.nom)}${b.vege ? ' <small>végé</small>' : ''}</h3><span class="prix">${euros(b.prix)}</span><p>${esc(b.texte)}</p></li>`; };
const ligne = (b) => `<li><span>${esc(b.nom)}</span><span class="prix">${euros(b.prix)}</span></li>`;
const jour = (j) => {
  const t = tournee.filter((x) => x.jour === j);
  return `<li class="arret${t.length ? '' : ' garage'}" data-jour="${j}"><span class="j">${JOURS[j]}</span>${
    t.length ? t.map((x) => `<span class="l">${esc(x.lieu)}</span><span class="h">${h(x.de)} – ${h(x.a)}</span>`).join('') : '<span class="l">Au garage</span><span class="h"></span>'
  }</li>`;
};

// Le contenu de src/config.js est écrit dans le HTML au build : lisible par Google et sans JavaScript.
const contenu = {
  name: 'contenu',
  transformIndexHtml(html) {
    const v = {
      NOM: esc(site.nom), TEL: esc(site.telephone), TEL_LIEN: telLien, EMAIL: esc(site.email),
      BURGERS: carte.burgers.map(burger).join(''), FRITES: carte.frites.map(ligne).join(''), DOUCEURS: carte.douceurs.map(ligne).join(''),
      TOURNEE: [1, 2, 3, 4, 5, 6, 7].map(jour).join(''),
      INSTA: site.instagram ? `<a href="${esc(site.instagram)}" rel="noopener">Instagram</a>` : '',
      DEMO: site.demo ? '<span>Site de démonstration, enseigne et coordonnées fictives</span>' : '',
      ROBOTS: site.demo ? '<meta name="robots" content="noindex">' : '',
      OG: site.url ? `<link rel="canonical" href="${esc(site.url)}/"><meta property="og:url" content="${esc(site.url)}/"><meta property="og:image" content="${esc(site.url)}/partage.jpg">` : '',
      LD: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: site.nom, telephone: telLien, servesCuisine: 'Burgers', ...(site.url && { url: site.url }) }).replace(/</g, '\\u003c'),
    };
    return html.replace(/%%(\w+)%%/g, (_, k) => v[k] ?? '');
  },
};

export default defineConfig({ base: './', plugins: [contenu] });
