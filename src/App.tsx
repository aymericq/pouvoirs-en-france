import { useCallback, useEffect, useMemo, useState } from 'react'
import { atlas, entityById, relationById, tourById } from './data/load'
import { Graph, type Highlight } from './components/Graph'
import { Sidebar } from './components/Sidebar'
import { DetailPanel } from './components/DetailPanel'
import { TourPanel } from './components/TourPanel'

export type Selection = { kind: 'entity' | 'relation'; id: string }
export type TourState = { id: string; step: number } // step = -1 : intro ; step = etapes.length : conclusion

// ─── État ↔ URL (#entite=prefet, #relation=…, #parcours=president-loi&etape=3) : liens partageables ───

function readHash(): { selection: Selection | null; tour: TourState | null } {
  const p = new URLSearchParams(location.hash.slice(1))
  const tourId = p.get('parcours')
  const tour = tourId && tourById.has(tourId) ? { id: tourId, step: Number(p.get('etape') ?? 0) - 1 } : null
  const ent = p.get('entite')
  const rel = p.get('relation')
  const selection =
    ent && entityById.has(ent) ? { kind: 'entity' as const, id: ent }
    : rel && relationById.has(rel) ? { kind: 'relation' as const, id: rel }
    : null
  return { selection, tour }
}

function writeHash(selection: Selection | null, tour: TourState | null) {
  const p = new URLSearchParams()
  if (tour) {
    p.set('parcours', tour.id)
    p.set('etape', String(tour.step + 1))
  }
  if (selection) p.set(selection.kind === 'entity' ? 'entite' : 'relation', selection.id)
  const hash = p.toString()
  if (hash !== location.hash.slice(1)) history.replaceState(null, '', hash ? '#' + hash : location.pathname)
}

export default function App() {
  const initial = useMemo(readHash, [])
  const [selection, setSelection] = useState<Selection | null>(initial.selection)
  const [tour, setTour] = useState<TourState | null>(initial.tour)
  const [enabledTypes, setEnabledTypes] = useState(() => new Set(atlas.relationTypes.map((t) => t.id)))

  useEffect(() => writeHash(selection, tour), [selection, tour])

  const startTour = useCallback((id: string) => {
    setSelection(null)
    setTour({ id, step: -1 })
  }, [])

  const highlight = useMemo<Highlight | null>(() => {
    if (tour) {
      const t = tourById.get(tour.id)!
      const step = t.etapes[tour.step]
      if (!step) {
        // Intro et conclusion : tout ce que le parcours traverse
        const nodes = new Set(t.etapes.flatMap((s) => s.entites))
        const edges = new Set(t.etapes.flatMap((s) => s.relations ?? []))
        return { nodes, edges }
      }
      const nodes = new Set(step.entites)
      const edges = new Set(
        step.relations ?? atlas.relations.filter((r) => nodes.has(r.from) && nodes.has(r.to)).map((r) => r.id),
      )
      return { nodes, edges }
    }
    if (selection?.kind === 'entity') {
      const nodes = new Set([selection.id])
      const edges = new Set<string>()
      for (const r of atlas.relations) {
        if (!enabledTypes.has(r.type)) continue
        if (r.from === selection.id || r.to === selection.id) {
          edges.add(r.id)
          nodes.add(r.from)
          nodes.add(r.to)
        }
      }
      return { nodes, edges }
    }
    if (selection?.kind === 'relation') {
      const r = relationById.get(selection.id)!
      return { nodes: new Set([r.from, r.to]), edges: new Set([r.id]) }
    }
    return null
  }, [tour, selection, enabledTypes])

  return (
    <div className={`app ${selection ? 'has-detail' : ''}`}>
      <Sidebar
        activeTour={tour?.id ?? null}
        onStartTour={startTour}
        enabledTypes={enabledTypes}
        onToggleType={(id) =>
          setEnabledTypes((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
          })
        }
        onSetAllTypes={(on) => setEnabledTypes(new Set(on ? atlas.relationTypes.map((t) => t.id) : []))}
        onSelectEntity={(id) => {
          setTour(null)
          setSelection({ kind: 'entity', id })
        }}
      />
      <main className="main">
        <Graph enabledTypes={enabledTypes} highlight={highlight} selection={selection} onSelect={setSelection} />
        {tour && (
          <TourPanel
            tour={tourById.get(tour.id)!}
            step={tour.step}
            onStep={(step) => setTour({ ...tour, step })}
            onClose={() => setTour(null)}
            onSelectEntity={(id) => setSelection({ kind: 'entity', id })}
          />
        )}
      </main>
      {selection && <DetailPanel selection={selection} onSelect={setSelection} onClose={() => setSelection(null)} />}
    </div>
  )
}
