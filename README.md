# Kýdos Belote — site vitrine

Site statique bilingue, sans dépendance externe ni étape de compilation. GitHub Pages sert directement `index.html` depuis la racine du dépôt.

## Lancer le site localement

Un serveur HTTP est nécessaire, car le contenu est chargé avec `fetch` :

```bash
python3 -m http.server 4173
```

Puis ouvrir `http://localhost:4173/`.

## Modifier le contenu

Tous les textes français et anglais, les informations produit, les pages légales, la galerie et les liens sont regroupés dans `data/content.json`.

Organisation principale :

- `site` : marque, société, stores, chapitres, formats, écrans et médias ;
  pour un store, `url` vide = « Bientôt », et `releaseDate` (ISO 8601) affiche le compte à rebours ;
- `i18n.<langue>.launch` : textes du panneau de lancement (accueil et chapitre Capot) ;
- `i18n.fr` : contenu français ;
- `i18n.en` : contenu anglais.

Les identifiants techniques (`id`) doivent rester identiques entre les langues. Après une modification, vérifier la syntaxe avec :

```bash
python3 -m json.tool data/content.json > /dev/null
```

## Utiliser une API à la place du JSON

Le seul fichier de configuration est `js/config.js`.

```js
content: {
  source: "api", // "json" pour data/content.json
  jsonUrl: "data/content.json"
},
api: {
  baseUrl: "https://api.example.com",
  endpoint: "/v1/site/content",
  method: "GET",
  headers: {},
  query: {},
  body: null,
  timeoutMs: 8000,
  credentials: "omit"
}
```

En mode `api`, le site n’ouvre pas `data/content.json`. L’API est appelée une seule fois au chargement de la page ; la navigation et le changement de langue réutilisent ensuite les données en mémoire. La réponse doit avoir exactement la même structure que `data/content.json`. Si l’API utilise une enveloppe, adapter uniquement `mapApiResponse` dans `js/config.js`.

Ne jamais placer de clé secrète dans cette configuration : tout JavaScript côté navigateur est public.

## Pages et déploiement

- `/` : site principal en français, `/en/` : en anglais (même application, adresse par langue) ;
- `/belote-contree/`, `/en/belote-coinche/`, `/ar/` : règles du jeu en français, anglais et arabe.
  Pages HTML statiques, lisibles sans JavaScript, reliées entre elles par `hreflang` ;
- `/cgu/` : conditions générales d’utilisation ;
- `/confidentialite/` : politique de confidentialité ;
- `404.html` : page introuvable GitHub Pages.

### Référencement

- Titres et descriptions : `i18n.<langue>.meta` dans `data/content.json`, **et** les mêmes textes dans `index.html` et `en/index.html` (lus avant le JavaScript).
- Les robots d'indexation voient la langue de l'adresse, jamais celle du navigateur (`js/i18n.js`).
- Une page ajoutée doit aussi l'être dans `sitemap.xml`.

### Le jour de la sortie Android

1. `data/content.json` : mettre le lien Google Play dans `url` du store `google-play`. L'accueil et le Capot passent seuls en « Disponible maintenant ».
2. Pages de règles : remplacer la carte `launch__card--soon`, et la réponse « Sur quels appareils » (dans la page et dans son bloc `FAQPage`).
3. Retirer « bientôt sur Android » des descriptions (`grep -rn -i "bientôt sur Android\|coming soon"`), et ajouter Android au bloc `ld+json`.

Le dépôt contient `.nojekyll` et le domaine personnalisé `kydosbelote.com` dans `CNAME`. Pour utiliser un autre domaine, modifier `CNAME`, les URL de `data/content.json`, `robots.txt`, `sitemap.xml` et les balises canoniques des pages HTML.

La mesure d'audience (Mantis Analytics, réglée dans `js/config.js` → `analytics`) n'est chargée qu'après l'accord du visiteur (`js/ui/consent.js`). Ne pas remettre son script dans une page HTML.

Un changement important des CGU ou de la politique : publier d'abord ce site, puis changer `LEGAL_VERSION` dans le dépôt du jeu (voir son `docs/textes-legaux.md`).

Avant publication juridique, compléter dans `data/content.json` les informations réelles encore inconnues (`site.company`) : forme juridique, immatriculation, TVA, adresse, directeur de publication, hébergeur du serveur de jeu et médiateur de la consommation. Les textes fournis doivent être relus selon le fonctionnement réel du jeu et de ses services tiers.
