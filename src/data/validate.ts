import type { Atlas } from './types'

// Pas d'import runtime ici : ce fichier est aussi exécuté directement par Node (scripts/validate.ts).

/** Vérifie la cohérence du contenu : identifiants uniques, références existantes. */
export function validateAtlas(atlas: Atlas): string[] {
  const errors: string[] = []

  const uniqueIds = (kind: string, items: { id: string }[]) => {
    const seen = new Set<string>()
    for (const item of items) {
      if (!item.id) errors.push(`${kind} sans id : ${JSON.stringify(item).slice(0, 80)}`)
      else if (seen.has(item.id)) errors.push(`${kind} : id en double « ${item.id} »`)
      seen.add(item.id)
    }
    return seen
  }

  const groupIds = uniqueIds('Groupe', atlas.groups)
  const typeIds = uniqueIds('Type de relation', atlas.relationTypes)
  const entityIds = uniqueIds('Entité', atlas.entities)
  const relationIds = uniqueIds('Relation', atlas.relations)
  uniqueIds('Parcours', atlas.tours)

  for (const e of atlas.entities) {
    if (!groupIds.has(e.group)) errors.push(`Entité « ${e.id} » : groupe inconnu « ${e.group} »`)
    if (!e.label || !e.resume || !e.description) errors.push(`Entité « ${e.id} » : label, resume et description sont obligatoires`)
  }

  for (const r of atlas.relations) {
    if (!entityIds.has(r.from)) errors.push(`Relation « ${r.id} » : entité source inconnue « ${r.from} »`)
    if (!entityIds.has(r.to)) errors.push(`Relation « ${r.id} » : entité cible inconnue « ${r.to} »`)
    if (!typeIds.has(r.type)) errors.push(`Relation « ${r.id} » : type inconnu « ${r.type} »`)
    if (!r.label || !r.explication) errors.push(`Relation « ${r.id} » : label et explication sont obligatoires`)
  }

  for (const t of atlas.tours) {
    t.etapes.forEach((step, i) => {
      const where = `Parcours « ${t.id} », étape ${i + 1}`
      for (const id of step.entites) if (!entityIds.has(id)) errors.push(`${where} : entité inconnue « ${id} »`)
      for (const id of step.relations ?? []) if (!relationIds.has(id)) errors.push(`${where} : relation inconnue « ${id} »`)
    })
  }

  const catIds = uniqueIds('Catégorie du calendrier', atlas.calendar.categories)
  uniqueIds('Moment du calendrier', atlas.calendar.moments)
  for (const m of atlas.calendar.moments) {
    const where = `Calendrier, moment « ${m.id} »`
    if (!catIds.has(m.categorie)) errors.push(`${where} : catégorie inconnue « ${m.categorie} »`)
    if (!(m.mois >= 1 && m.mois <= 12)) errors.push(`${where} : mois invalide « ${m.mois} »`)
    if (!m.quand || !m.titre || !m.texte) errors.push(`${where} : quand, titre et texte sont obligatoires`)
    for (const id of m.entites) if (!entityIds.has(id)) errors.push(`${where} : entité inconnue « ${id} »`)
    for (const id of m.relations ?? []) if (!relationIds.has(id)) errors.push(`${where} : relation inconnue « ${id} »`)
  }

  return errors
}
