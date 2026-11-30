import { useEffect, useRef } from 'react'
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape'
import { atlas, typeById } from '../data/load'
import type { Selection } from '../App'
import { entityColors, entityIconUri, mix } from '../visuals'
import { Compass } from './Compass'

export interface Highlight {
  nodes: Set<string>
  edges: Set<string>
}

interface Props {
  enabledTypes: Set<string>
  highlight: Highlight | null
  selection: Selection | null
  onSelect: (s: Selection | null) => void
}

const GROUP_PREFIX = 'groupe:'

type Pt = { x: number; y: number }

const CELL_W = 172 // espacement horizontal entre entités
const CELL_H = 132 // espacement vertical (médaillon + nom en dessous)
const ZONE_GAP = 84 // espace entre deux zones

const INK = '#1d2129'
const PAPER = '#fffdf6'
const SANS = '"Inter Variable", Inter, system-ui, sans-serif'
const SERIF = '"Source Serif 4 Variable", "Source Serif Pro", Georgia, serif'

/**
 * Disposition fixe, « géographique » : chaque famille d'acteurs occupe une zone (meta.yaml → zone),
 * ses entités y sont rangées en grille. La carte est donc identique à chaque visite, ce qui aide à s'y repérer.
 */
function buildElements(): ElementDefinition[] {
  const groups = atlas.groups
  const members = new Map(groups.map((g) => [g.id, atlas.entities.filter((e) => e.group === g.id)]))
  const size = (g: (typeof groups)[number]) => {
    const n = members.get(g.id)!.length
    const cols = Math.min(g.cols ?? Math.ceil(Math.sqrt(n)), n)
    return { cols, w: cols * CELL_W, h: Math.ceil(n / cols) * CELL_H }
  }
  // Largeur de chaque colonne et hauteur de chaque ligne de la grille des zones
  const colW: number[] = []
  const rowH: number[] = []
  for (const g of groups) {
    const { w, h } = size(g)
    colW[g.zone[0]] = Math.max(colW[g.zone[0]] ?? 0, w)
    rowH[g.zone[1]] = Math.max(rowH[g.zone[1]] ?? 0, h)
  }
  const offset = (arr: number[], i: number) => arr.slice(0, i).reduce((a, b) => a + (b ?? 0) + ZONE_GAP, 0)

  const els: ElementDefinition[] = groups.map((g) => ({
    data: { id: GROUP_PREFIX + g.id, label: g.label, color: g.color, ink: mix(g.color, INK, 0.3), isGroup: true },
  }))
  for (const g of groups) {
    const { cols, w, h } = size(g)
    const [c, r] = g.zone
    // Zone centrée dans sa cellule
    const x0 = offset(colW, c) + (colW[c] - w) / 2 + CELL_W / 2
    const y0 = offset(rowH, r) + (rowH[r] - h) / 2 + CELL_H / 2
    members.get(g.id)!.forEach((e, i) => {
      els.push({
        data: { id: e.id, label: e.label, parent: GROUP_PREFIX + g.id, color: g.color, tint: entityColors(e.id).tint, icon: entityIconUri(e.id) },
        position: { x: x0 + (i % cols) * CELL_W, y: y0 + Math.floor(i / cols) * CELL_H },
      })
    })
  }
  const pos = new Map(els.filter((e) => e.position).map((e) => [e.data.id!, e.position!]))
  const crossesNode = (a: Pt, b: Pt, from: string, to: string) => {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len2 = dx * dx + dy * dy || 1
    for (const [id, p] of pos) {
      if (id === from || id === to) continue
      const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2
      if (t <= 0.05 || t >= 0.95) continue
      if (Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y) < 40) return true
    }
    return false
  }
  const detours = new Map<string, number>()
  for (const r of atlas.relations) {
    const t = typeById.get(r.type)!
    // Largeur du libellé adaptée à l'espace entre les deux acteurs : étroit entre deux voisins d'une même ligne,
    // large entre deux acteurs empilés verticalement
    const [a, b] = [pos.get(r.from), pos.get(r.to)]
    const [adx, ady] = a && b ? [Math.abs(a.x - b.x), Math.abs(a.y - b.y)] : [0, 0]
    const labelW = !a || !b ? 140 : adx >= ady ? Math.round(Math.min(Math.max(adx - 72, 96), 170)) : 170
    // Une flèche qui traverserait un autre acteur (ex. président → gouvernement, à travers le Premier ministre)
    // fait un détour en arc ; plusieurs flèches entre la même paire s'étagent.
    let detour = 0
    if (a && b && crossesNode(a, b, r.from, r.to)) {
      const key = [r.from, r.to].sort().join('|')
      const k = detours.get(key) ?? 0
      detours.set(key, k + 1)
      // Arc vers le haut (côté opposé aux noms) ; le signe dépend du sens de la flèche
      const up = (b.x - a.x >= 0 ? -1 : 1) * (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? 1 : -1)
      detour = up * (58 + 40 * k)
    }
    els.push({
      data: {
        id: r.id,
        source: r.from,
        target: r.to,
        label: r.label,
        type: r.type,
        color: t.color,
        ink: mix(t.color, INK, 0.35),
        line: t.line ?? 'solid',
        labelW,
        ...(detour ? { detour } : {}),
      },
    })
  }
  return els
}

// Les typages de @types/cytoscape sont incomplets (padding des nœuds composés, etc.)
const style = [
  {
    // Chaque acteur est un médaillon illustré, cerclé de la couleur de sa famille, son nom en dessous
    selector: 'node',
    style: {
      shape: 'ellipse',
      width: 62,
      height: 62,
      'background-color': PAPER,
      'background-image': 'data(icon)',
      'background-width': '74%',
      'background-height': '74%',
      'background-clip': 'none',
      'border-width': 2.5,
      'border-color': 'data(color)',
      'outline-width': 1,
      'outline-offset': 2.5,
      'outline-color': 'data(color)',
      'outline-opacity': 0.45,
      label: 'data(label)',
      'text-wrap': 'wrap',
      'text-max-width': '136px',
      'text-valign': 'bottom',
      'text-halign': 'center',
      'text-margin-y': 7,
      'font-size': 13,
      'font-weight': 600,
      'line-height': 1.15,
      'font-family': SANS,
      color: INK,
      'text-background-color': '#f7f2e6',
      'text-background-opacity': 0.8,
      'text-background-shape': 'round-rectangle',
      'text-background-padding': '2px',
      // Pas de transition sur background-color : combinée à l'image de fond, elle bloque le rendu en mode headless
      'transition-property': 'opacity, border-width',
      'transition-duration': 250,
    },
  },
  {
    // Les zones : des « régions » de la carte, titrées en petites capitales
    selector: 'node[?isGroup]',
    style: {
      shape: 'round-rectangle',
      'background-color': 'data(color)',
      'background-opacity': 0.06,
      'background-image': 'none',
      'border-width': 1.2,
      'border-style': 'solid',
      'border-color': 'data(color)',
      'border-opacity': 0.45,
      'outline-width': 0,
      label: 'data(label)',
      'text-transform': 'uppercase',
      'text-valign': 'top',
      'text-halign': 'center',
      'text-margin-y': -8,
      'text-wrap': 'none',
      'text-background-opacity': 0,
      'font-family': SERIF,
      'font-size': 21,
      'font-weight': 600,
      color: 'data(ink)',
      padding: '22px',
    },
  },
  {
    selector: 'edge',
    style: {
      width: 1.3,
      'curve-style': 'bezier',
      'control-point-step-size': 64, // flèches parallèles bien écartées : leurs libellés ne se chevauchent pas
      'line-color': 'data(color)',
      'line-style': 'data(line)' as never,
      'target-arrow-shape': 'triangle',
      'target-arrow-color': 'data(color)',
      'arrow-scale': 0.85,
      opacity: 0.38,
      'transition-property': 'opacity, width',
      'transition-duration': 250,
    },
  },
  {
    selector: 'edge[detour]',
    style: {
      'curve-style': 'unbundled-bezier',
      'control-point-distances': 'data(detour)',
      'control-point-weights': 0.5,
    },
  },
  { selector: '.hidden', style: { display: 'none' } },
  { selector: 'node.faded', style: { opacity: 0.22 } },
  { selector: 'edge.faded', style: { opacity: 0.05 } },
  { selector: 'node[?isGroup].faded', style: { opacity: 0.4 } },
  {
    selector: 'node.hl',
    style: {
      'border-width': 3.5,
      opacity: 1,
      'font-weight': 700,
      // Halo : l'anneau extérieur s'épaissit
      'outline-width': 5,
      'outline-offset': 2,
      'outline-opacity': 0.28,
      'text-background-opacity': 0.95,
      'z-index-compare': 'manual',
      'z-index': 20,
    },
  },
  {
    selector: 'edge.hl',
    style: {
      width: 2.8,
      opacity: 1,
      'arrow-scale': 1.1,
      label: 'data(label)',
      'font-size': 12,
      'font-weight': 600,
      'font-family': SANS,
      color: 'data(ink)',
      'text-background-color': PAPER,
      'text-background-opacity': 0.96,
      'text-background-shape': 'round-rectangle',
      'text-background-padding': '3px',
      'text-border-width': 1,
      'text-border-color': 'data(color)',
      'text-border-opacity': 0.55,
      'text-wrap': 'wrap',
      'text-max-width': 'data(labelW)',
      'line-height': 1.15,
      // Au-dessus des médaillons, pour que le libellé reste lisible même entre deux voisins proches
      'z-index-compare': 'manual',
      'z-index': 30,
    },
  },
  {
    selector: 'node.selected',
    style: { 'background-color': 'data(tint)', 'border-width': 4.5, 'outline-width': 7, 'outline-opacity': 0.35, 'font-weight': 700 },
  },
  { selector: 'edge.selected', style: { width: 4.5 } },
] as unknown as cytoscape.StylesheetCSS[]

/**
 * Cadre les éléments dans la partie visible du graphe, en laissant libre le bas de l'écran
 * quand le panneau de parcours (.tour-panel) le recouvre.
 */
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function frame(cy: Core, eles: cytoscape.CollectionReturnValue, pad = 50) {
  if (cy.destroyed()) return
  const panel = cy.container()?.parentElement?.parentElement?.querySelector('.tour-panel')
  const reserveBottom = panel ? panel.getBoundingClientRect().height + 24 : 0
  const w = cy.width()
  const h = Math.max(cy.height() - reserveBottom, 160)
  const bb = eles.boundingBox({})
  const zoom = Math.min(Math.max(Math.min((w - 2 * pad) / bb.w, (h - 2 * pad) / bb.h), cy.minZoom()), 1.4)
  const pan = { x: w / 2 - zoom * (bb.x1 + bb.w / 2), y: h / 2 - zoom * (bb.y1 + bb.h / 2) }
  cy.stop()
  if (reducedMotion()) cy.viewport({ zoom, pan })
  else cy.animate({ zoom, pan, duration: 550, easing: 'ease-in-out-cubic' })
}

export function Graph({ enabledTypes, highlight, selection, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  // Création unique du graphe
  useEffect(() => {
    const cy = cytoscape({
      container: containerRef.current,
      elements: buildElements(),
      style,
      layout: { name: 'preset' }, // positions calculées dans buildElements
      minZoom: 0.15,
      maxZoom: 2.5,
      wheelSensitivity: 0.3,
      autoungrabify: false,
    })
    cy.fit(undefined, 40)

    // Le canvas ne redessine pas tout seul quand les polices web finissent de charger
    if (document.fonts) {
      Promise.all([document.fonts.load('600 12px "Inter Variable"'), document.fonts.load('600 16px "Source Serif 4 Variable"')])
        .catch(() => undefined)
        .then(() => {
          if (!cy.destroyed()) cy.style().update()
        })
    }

    cy.on('tap', 'node', (evt) => {
      const id = evt.target.id() as string
      if (id.startsWith(GROUP_PREFIX)) return
      onSelectRef.current({ kind: 'entity', id })
    })
    cy.on('tap', 'edge', (evt) => onSelectRef.current({ kind: 'relation', id: evt.target.id() }))
    cy.on('tap', (evt) => {
      if (evt.target === cy) onSelectRef.current(null)
    })
    cy.on('mouseover', 'node, edge', (evt) => {
      if (!evt.target.data('isGroup')) containerRef.current!.style.cursor = 'pointer'
    })
    cy.on('mouseout', 'node, edge', () => (containerRef.current!.style.cursor = 'default'))

    // Le conteneur change de taille quand le panneau de détail s'ouvre ou se ferme
    const ro = new ResizeObserver(() => cy.resize())
    ro.observe(containerRef.current!)

    cyRef.current = cy
    return () => {
      ro.disconnect()
      cy.destroy()
    }
  }, [])

  // Filtres par type de relation
  useEffect(() => {
    const cy = cyRef.current!
    cy.batch(() => {
      cy.edges().forEach((e) => {
        e.toggleClass('hidden', !enabledTypes.has(e.data('type')))
      })
    })
  }, [enabledTypes])

  // Mise en évidence + sélection
  useEffect(() => {
    const cy = cyRef.current!
    cy.batch(() => {
      cy.elements().removeClass('faded hl selected')
      if (selection) cy.getElementById(selection.id).addClass('selected')
      if (!highlight) return
      cy.elements().forEach((el: cytoscape.SingularElementReturnValue) => {
        if (el.data('isGroup')) {
          const anyChild = el.children().some((c) => highlight.nodes.has((c as cytoscape.NodeSingular).id()))
          el.toggleClass('faded', !anyChild)
          return
        }
        const id = el.id()
        const on = el.isNode() ? highlight.nodes.has(id) : highlight.edges.has(id)
        el.addClass(on ? 'hl' : 'faded')
      })
    })
    if (highlight && highlight.nodes.size) {
      const eles = cy.collection([...highlight.nodes].map((id) => cy.getElementById(id)))
      // On attend un tick : le panneau de parcours vient peut-être de changer de hauteur
      const raf = requestAnimationFrame(() => frame(cy, eles))
      return () => cancelAnimationFrame(raf)
    }
  }, [highlight, selection])

  return (
    <div className="graph-wrap">
      <Compass className="compass" />
      <div ref={containerRef} className="graph" />
      <div className="graph-controls">
        <button onClick={() => cyRef.current && frame(cyRef.current, cyRef.current.elements(), 20)} title="Voir toute la carte">
          ⤢ Vue d'ensemble
        </button>
      </div>
    </div>
  )
}
