import { atlas, entityById, groupById } from '../data/load'
import { ICONS, iconSvg, type IconColors } from './icons'

const PAPER = '#fffdf6'

/** Mélange deux couleurs hexadécimales (t = part de la seconde) */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

/** Couleurs de la famille d'une entité (anneau, aplats d'accent, teinte claire) */
export function entityColors(id: string): IconColors & { ink: string } {
  const accent = groupById.get(entityById.get(id)?.group ?? '')?.color ?? '#7a7d85'
  return { accent, tint: mix(accent, PAPER, 0.78), ink: mix(accent, '#1d2129', 0.35) }
}

const svgCache = new Map<string, string>()

/** Vignette SVG d'une entité (vignette de secours si l'id n'a pas encore d'illustration) */
export function entityIconSvg(id: string): string {
  let svg = svgCache.get(id)
  if (!svg) {
    svg = iconSvg(id, entityColors(id))
    svgCache.set(id, svg)
  }
  return svg
}

/** La même vignette en data-URI, pour Cytoscape (background-image). Dessinée en grand pour rester nette au zoom. */
export function entityIconUri(id: string): string {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(iconSvg(id, entityColors(id), 192))
}

// En développement, signaler les entités ajoutées sans illustration (elles s'affichent avec la vignette générique)
if (import.meta.env.DEV) {
  const missing = atlas.entities.filter((e) => !ICONS[e.id]).map((e) => e.id)
  if (missing.length)
    console.warn(`Atlas : pas d'illustration pour ${missing.join(', ')} (src/visuals/icons.ts). Vignette générique utilisée.`)
}
