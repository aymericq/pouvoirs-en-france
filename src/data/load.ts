import yaml from 'js-yaml'
import metaRaw from './meta.yaml?raw'
import entitiesRaw from './entites.yaml?raw'
import relationsRaw from './relations.yaml?raw'
import toursRaw from './parcours.yaml?raw'
import calendarRaw from './calendrier.yaml?raw'
import type { Atlas, Calendar, Entity, Relation, Source, Tour } from './types'
import { validateAtlas } from './validate'

export const CONSTITUTION_URL = 'https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006071194'

/** Les sources « Constitution, art. X » pointent automatiquement vers le texte sur Légifrance. */
export function withUrl(source: Source): Source {
  if (!source.url && /^Constitution/i.test(source.label)) return { ...source, url: CONSTITUTION_URL }
  return source
}

function load(): Atlas {
  const meta = yaml.load(metaRaw) as Pick<Atlas, 'groups' | 'relationTypes'>
  const atlas: Atlas = {
    groups: meta.groups,
    relationTypes: meta.relationTypes,
    entities: yaml.load(entitiesRaw) as Entity[],
    relations: yaml.load(relationsRaw) as Relation[],
    tours: yaml.load(toursRaw) as Tour[],
    calendar: yaml.load(calendarRaw) as Calendar,
  }
  const errors = validateAtlas(atlas)
  if (errors.length) {
    console.error(`Contenu de l'atlas invalide :\n- ${errors.join('\n- ')}`)
    if (import.meta.env.DEV) throw new Error(errors.join('\n'))
  }
  return atlas
}

export const atlas = load()

export const entityById = new Map(atlas.entities.map((e) => [e.id, e]))
export const relationById = new Map(atlas.relations.map((r) => [r.id, r]))
export const groupById = new Map(atlas.groups.map((g) => [g.id, g]))
export const typeById = new Map(atlas.relationTypes.map((t) => [t.id, t]))
export const tourById = new Map(atlas.tours.map((t) => [t.id, t]))
export const calendarCategoryById = new Map(atlas.calendar.categories.map((c) => [c.id, c]))
