import { useEffect, useRef } from 'react'
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape'
import { atlas, typeById } from '../data/load'
import type { Selection } from '../App'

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

const CELL_W = 175 // espacement horizontal entre entités
const CELL_H = 82 // espacement vertical
const ZONE_GAP = 140 // espace entre deux zones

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
    data: { id: GROUP_PREFIX + g.id, label: g.label, color: g.color, isGroup: true },
  }))
  for (const g of groups) {
    const { cols, w, h } = size(g)
    const [c, r] = g.zone
    // Zone centrée dans sa cellule
    const x0 = offset(colW, c) + (colW[c] - w) / 2 + CELL_W / 2
    const y0 = offset(rowH, r) + (rowH[r] - h) / 2 + CELL_H / 2
    members.get(g.id)!.forEach((e, i) => {
      els.push({
        data: { id: e.id, label: e.label, parent: GROUP_PREFIX + g.id, color: g.color },
        position: { x: x0 + (i % cols) * CELL_W, y: y0 + Math.floor(i / cols) * CELL_H },
      })
    })
  }
  for (const r of atlas.relations) {
    const t = typeById.get(r.type)!
    els.push({
      data: { id: r.id, source: r.from, target: r.to, label: r.label, type: r.type, color: t.color, line: t.line ?? 'solid' },
    })
  }
  return els
}

// Les typages de @types/cytoscape sont incomplets (padding des nœuds composés, etc.)
const style = [
  {
    selector: 'node',
    style: {
      shape: 'round-rectangle',
      width: 'label',
      height: 'label',
      padding: '8px',
      'background-color': '#ffffff',
      'border-width': 2,
      'border-color': 'data(color)',
      label: 'data(label)',
      'text-wrap': 'wrap',
      'text-max-width': '120px',
      'text-valign': 'center',
      'text-halign': 'center',
      'font-size': 12,
      'font-family': 'Inter, system-ui, sans-serif',
      color: '#1d2129',
      'transition-property': 'opacity, border-width, background-color',
      'transition-duration': 250,
    },
  },
  {
    selector: 'node[?isGroup]',
    style: {
      shape: 'round-rectangle',
      'background-color': 'data(color)',
      'background-opacity': 0.07,
      'border-width': 1,
      'border-style': 'dashed',
      'border-color': 'data(color)',
      label: 'data(label)',
      'text-valign': 'top',
      'text-halign': 'center',
      'text-margin-y': -6,
      'font-size': 13,
      'font-weight': 'bold',
      color: 'data(color)',
      padding: '18px',
    },
  },
  {
    selector: 'edge',
    style: {
      width: 1.4,
      'curve-style': 'bezier',
      'line-color': 'data(color)',
      'line-style': 'data(line)' as never,
      'target-arrow-shape': 'triangle',
      'target-arrow-color': 'data(color)',
      'arrow-scale': 0.9,
      opacity: 0.45,
      'transition-property': 'opacity, width',
      'transition-duration': 250,
    },
  },
  { selector: '.hidden', style: { display: 'none' } },
  { selector: 'node.faded', style: { opacity: 0.2 } },
  { selector: 'edge.faded', style: { opacity: 0.06 } },
  { selector: 'node[?isGroup].faded', style: { opacity: 0.35 } },
  { selector: 'node.hl', style: { 'border-width': 3, opacity: 1, 'font-weight': 'bold' } },
  {
    selector: 'edge.hl',
    style: {
      width: 3,
      opacity: 1,
      label: 'data(label)',
      'font-size': 10,
      'font-family': 'Inter, system-ui, sans-serif',
      color: '#1d2129',
      'text-background-color': '#ffffff',
      'text-background-opacity': 0.9,
      'text-background-padding': '2px',
      'text-wrap': 'wrap',
      'text-max-width': '160px',
      'z-index': 10,
    },
  },
  { selector: 'node.selected', style: { 'background-color': 'data(color)', color: '#ffffff', 'border-width': 3 } },
  { selector: 'edge.selected', style: { width: 5 } },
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
    cy.fit(undefined, 30)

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
      <div ref={containerRef} className="graph" />
      <div className="graph-controls">
        <button onClick={() => cyRef.current && frame(cyRef.current, cyRef.current.elements(), 20)} title="Voir toute la carte">
          ⤢ Vue d'ensemble
        </button>
      </div>
    </div>
  )
}
