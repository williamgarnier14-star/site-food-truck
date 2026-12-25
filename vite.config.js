import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { site, carte, tournee, JOURS, euros, telLien } from './src/config.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const h = (s) => s.replace(':', 'h');

const taille = (f) => { const b = readFileSync(`public/photos/${f}.webp`); return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; };
const photo = (p, attr = ' loading="lazy"') => { const [w, h] = taille(p.photo); return `<img src="./photos/${p.photo}.webp" width="${w}" height="${h}" alt="${esc(p.nom)}"${attr}>`; };
const plat = (p) => `<li class="plat"><div class="cadre">${photo(p)}</div><h4>${esc(p.nom)}</h4><span class="prix">${euros(p.prix)}</span><p>${esc(p.texte)}</p></li>`;
const rayon = (r) => `<section class="rayon ${r.fond}" id="${r.id}"><div class="wrap"><h3 class="mid">${esc(r.nom)}</h3><ul class="plats">${r.plats.map(plat).join('')}</ul></div></section>`;
const signature = (p) => `<section class="signature" id="signature"><div class="wrap">${photo(p)}<div><h3 class="mid">${esc(p.nom)}</h3><p>${esc(p.texte)}</p><div class="row"><span class="prix">${euros(p.prix)}</span><a class="btn" href="#atelier">Le faire à ma façon</a></div></div></div></section>`;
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
      SIGNATURE: signature(carte.signature), RAYONS: carte.rayons.map(rayon).join(''),
      SOMMAIRE: [{ id: 'signature', nom: 'Burger' }, ...carte.rayons].map((r) => `<a href="#${r.id}">${esc(r.nom)}</a>`).join(''),
      TOURNEE: [1, 2, 3, 4, 5, 6, 7].map(jour).join(''),
      INSTA: site.instagram ? `<a href="${esc(site.instagram)}" rel="noopener">Instagram</a>` : '',
      DEMO: site.demo ? '<span>Site de démonstration, enseigne et coordonnées fictives</span>' : '',
      ROBOTS: site.demo ? '<meta name="robots" content="noindex">' : '',
      OG: site.url ? `<link rel="canonical" href="${esc(site.url)}/"><meta property="og:url" content="${esc(site.url)}/"><meta property="og:image" content="${esc(site.url)}/partage.jpg">` : '',
      LD: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: site.nom, telephone: telLien, servesCuisine: ['Burgers', 'Poké bowls', 'Desserts'], ...(site.url && { url: site.url }) }).replace(/</g, '\\u003c'),
    };
    return html.replace(/%%(\w+)%%/g, (_, k) => v[k] ?? '');
  },
};

export default defineConfig({ base: './', plugins: [contenu] });
