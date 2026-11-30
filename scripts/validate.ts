// Vérifie le contenu YAML de l'atlas (exécuté par Node avec le support natif de TypeScript).
// Usage : npm run validate
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'
import { validateAtlas } from '../src/data/validate.ts'
import { ICONS } from '../src/visuals/icons.ts'

const dir = fileURLToPath(new URL('../src/data/', import.meta.url))
const read = (name: string) => yaml.load(readFileSync(dir + name, 'utf8')) as any

const meta = read('meta.yaml')
const atlas = {
  groups: meta.groups,
  relationTypes: meta.relationTypes,
  entities: read('entites.yaml'),
  relations: read('relations.yaml'),
  tours: read('parcours.yaml'),
  calendar: read('calendrier.yaml'),
}

const errors = validateAtlas(atlas)
if (errors.length) {
  console.error(`✗ ${errors.length} erreur(s) dans le contenu :\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
// Une entité sans illustration s'affiche avec la vignette générique : simple avertissement
const missingIcons = atlas.entities.filter((e: { id: string }) => !ICONS[e.id]).map((e: { id: string }) => e.id)
if (missingIcons.length)
  console.warn(`⚠ Pas d'illustration (src/visuals/icons.ts) pour : ${missingIcons.join(', ')}. Vignette générique utilisée.`)
const orphanIcons = Object.keys(ICONS).filter((id) => !atlas.entities.some((e: { id: string }) => e.id === id))
if (orphanIcons.length) console.warn(`⚠ Illustrations sans entité correspondante : ${orphanIcons.join(', ')}.`)

console.log(
  `✓ Contenu valide : ${atlas.entities.length} entités, ${atlas.relations.length} relations, ${atlas.tours.length} parcours, ${atlas.calendar.moments.length} moments du calendrier.`,
)
