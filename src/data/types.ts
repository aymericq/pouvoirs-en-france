// Modèle de données de l'atlas.
// Le contenu lui-même vit dans les fichiers YAML de ce dossier : on peut l'enrichir sans toucher au code.

export interface Source {
  label: string
  url?: string
}

export interface Group {
  id: string
  label: string
  color: string
  /** Place de la zone sur la carte : [colonne, ligne] */
  zone: [number, number]
  /** Nombre de colonnes d'entités dans la zone */
  cols?: number
}

export interface RelationType {
  id: string
  label: string
  color: string
  /** Trait de l'arête : plein par défaut */
  line?: 'solid' | 'dashed' | 'dotted'
}

export interface Entity {
  id: string
  label: string
  group: string
  /** Une ligne, affichée sous le nom */
  resume: string
  description: string
  /** Comment on accède à cette fonction / qui désigne ses membres */
  nomination?: string
  pouvoirs?: string[]
  limites?: string[]
  sources?: Source[]
}

export interface Relation {
  id: string
  from: string
  to: string
  type: string
  /** Libellé court, lu « from → label → to » */
  label: string
  explication: string
  source?: Source
}

export interface TourStep {
  titre: string
  texte: string
  entites: string[]
  relations?: string[]
}

export interface Tour {
  id: string
  question: string
  intro: string
  etapes: TourStep[]
  conclusion: string
}

export interface CalendarCategory {
  id: string
  label: string
  color: string
}

export interface CalendarMoment {
  id: string
  /** Mois de référence (1-12), qui place le moment sur la frise */
  mois: number
  /** Libellé de date affiché, ex. « Au plus tard le 1er mardi d'octobre » */
  quand: string
  titre: string
  categorie: string
  texte: string
  entites: string[]
  relations?: string[]
  source?: Source
}

export interface Echeance {
  quand: string
  titre: string
  note?: string
}

export interface Calendar {
  categories: CalendarCategory[]
  moments: CalendarMoment[]
  echeances: Echeance[]
}

export interface Atlas {
  groups: Group[]
  relationTypes: RelationType[]
  entities: Entity[]
  relations: Relation[]
  tours: Tour[]
  calendar: Calendar
}
