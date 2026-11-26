// Vérifie le contenu YAML de l'atlas (exécuté par Node avec le support natif de TypeScript).
// Usage : npm run validate
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'
import { validateAtlas } from '../src/data/validate.ts'

const dir = fileURLToPath(new URL('../src/data/', import.meta.url))
const read = (name: string) => yaml.load(readFileSync(dir + name, 'utf8')) as any

const meta = read('meta.yaml')
const atlas = {
  groups: meta.groups,
  relationTypes: meta.relationTypes,
  entities: read('entites.yaml'),
  relations: read('relations.yaml'),
  tours: read('parcours.yaml'),
}

const errors = validateAtlas(atlas)
if (errors.length) {
  console.error(`✗ ${errors.length} erreur(s) dans le contenu :\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(
  `✓ Contenu valide : ${atlas.entities.length} entités, ${atlas.relations.length} relations, ${atlas.tours.length} parcours.`,
)
