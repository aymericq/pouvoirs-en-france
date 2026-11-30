# Atlas des pouvoirs

Une carte interactive du pouvoir politique en France : **qui nomme qui, qui peut bloquer qui, qui finance qui, qui doit consulter qui**.

L'idée : la plupart des gens imaginent le pouvoir comme une pyramide avec le président au sommet. En réalité, c'est un réseau
de contraintes. L'atlas permet de l'explorer librement, ou de suivre des **parcours guidés** qui répondent à une question
concrète (« Pourquoi le président ne peut-il pas faire passer n'importe quelle loi ? »).

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # site statique dans dist/, hébergeable n'importe où (GitHub Pages…)
```

Aucun serveur n'est nécessaire : tout tourne dans le navigateur.

## Contribuer au contenu (sans toucher au code)

Tout le contenu est dans [src/data/](src/data/), en YAML :

| Fichier | Contenu |
|---|---|
| [meta.yaml](src/data/meta.yaml) | Familles d'acteurs (zones de la carte, couleurs) et types de relations |
| [entites.yaml](src/data/entites.yaml) | Les acteurs : description, mode de nomination, pouvoirs, limites, sources |
| [relations.yaml](src/data/relations.yaml) | Les flèches, qui se lisent « source → libellé → cible », avec une explication et une source |
| [parcours.yaml](src/data/parcours.yaml) | Les parcours guidés : une question, des étapes qui éclairent des entités et relations |

Règles éditoriales :
- **Sourcer** chaque affirmation importante (article de la Constitution, loi, décret). Une source dont le libellé commence par
  « Constitution » renvoie automatiquement vers Légifrance.
- **Expliquer le mécanisme**, pas juger : on décrit les leviers, leurs limites et des exemples factuels datés.
- Après une modification, lancer `npm run validate` : le script vérifie les identifiants et les références croisées.

## Illustrations

Chaque acteur a une vignette dessinée à la main (SVG inline) dans [src/visuals/icons.ts](src/visuals/icons.ts), indexée par son
`id` : l'urne transparente pour les électeurs, l'hémicycle pour l'Assemblée, le képi pour le préfet… Elles évoquent l'image
commune de l'institution sans reproduire de logo officiel. Un acteur ajouté sans vignette s'affiche avec une vignette générique
(et `npm run validate` le signale).

## Partager un lien

L'état est dans l'URL : `#entite=prefet`, `#relation=gouvernement-49-3`, `#parcours=president-loi&etape=4`.

## Technique

Vite + React + TypeScript, graphe avec [Cytoscape.js](https://js.cytoscape.org/). La disposition est fixe (zones définies dans
`meta.yaml`) pour que la carte reste la même d'une visite à l'autre.
