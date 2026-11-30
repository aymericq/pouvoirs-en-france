import { atlas, entityById, groupById, relationById, typeById, withUrl } from '../data/load'
import type { Relation, Source } from '../data/types'
import type { Selection } from '../App'
import { EntityIcon } from './EntityIcon'

interface Props {
  selection: Selection
  onSelect: (s: Selection) => void
  onClose: () => void
}

function SourceLink({ source }: { source: Source }) {
  const s = withUrl(source)
  return s.url ? (
    <a href={s.url} target="_blank" rel="noreferrer">
      {s.label} ↗
    </a>
  ) : (
    <span>{s.label}</span>
  )
}

function RelationList({
  title,
  relations,
  direction,
  onSelect,
}: {
  title: string
  relations: Relation[]
  direction: 'out' | 'in'
  onSelect: (s: Selection) => void
}) {
  if (!relations.length) return null
  return (
    <section>
      <h3>{title}</h3>
      <ul className="rel-list">
        {relations.map((r) => {
          const other = entityById.get(direction === 'out' ? r.to : r.from)!
          const t = typeById.get(r.type)!
          return (
            <li key={r.id}>
              <button onClick={() => onSelect({ kind: 'relation', id: r.id })}>
                <span className="type-bar" style={{ background: t.color }} />
                <EntityIcon id={other.id} size={26} />
                <span>
                  {direction === 'out' ? (
                    <>
                      <em>{r.label}</em> → <strong>{other.label}</strong>
                    </>
                  ) : (
                    <>
                      <strong>{other.label}</strong> <em>{r.label}</em>
                    </>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function DetailPanel({ selection, onSelect, onClose }: Props) {
  let body: React.ReactNode
  if (selection.kind === 'entity') {
    const e = entityById.get(selection.id)!
    const g = groupById.get(e.group)!
    const out = atlas.relations.filter((r) => r.from === e.id)
    const inc = atlas.relations.filter((r) => r.to === e.id)
    body = (
      <>
        <div className="detail-head">
          <EntityIcon id={e.id} size={72} className="lg" />
          <div>
            <span className="chip" style={{ color: g.color, borderColor: g.color }}>
              {g.label}
            </span>
            <h2>{e.label}</h2>
          </div>
        </div>
        <p className="resume">{e.resume}</p>
        <p>{e.description}</p>
        {e.nomination && (
          <section>
            <h3>Qui le désigne ?</h3>
            <p>{e.nomination}</p>
          </section>
        )}
        {e.pouvoirs?.length ? (
          <section>
            <h3>Ce qu'il peut faire</h3>
            <ul className="bullets plus">
              {e.pouvoirs.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        ) : null}
        {e.limites?.length ? (
          <section>
            <h3>Ce qui le limite</h3>
            <ul className="bullets minus">
              {e.limites.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        ) : null}
        <RelationList title="Pouvoirs exercés sur d'autres acteurs" relations={out} direction="out" onSelect={onSelect} />
        <RelationList title="Pouvoirs subis ou reçus" relations={inc} direction="in" onSelect={onSelect} />
        {e.sources?.length ? (
          <section className="sources">
            <h3>Sources</h3>
            <ul>
              {e.sources.map((s) => <li key={s.label}><SourceLink source={s} /></li>)}
            </ul>
          </section>
        ) : null}
      </>
    )
  } else {
    const r = relationById.get(selection.id)!
    const t = typeById.get(r.type)!
    const from = entityById.get(r.from)!
    const to = entityById.get(r.to)!
    body = (
      <>
        <span className="chip" style={{ color: t.color, borderColor: t.color }}>
          {t.label}
        </span>
        <h2 className="rel-title">
          <span className="rel-end">
            <EntityIcon id={from.id} size={34} />
            <button className="link" onClick={() => onSelect({ kind: 'entity', id: from.id })}>{from.label}</button>
          </span>
          <span className="rel-verb">{r.label}</span>
          <span className="rel-end">
            <EntityIcon id={to.id} size={34} />
            <button className="link" onClick={() => onSelect({ kind: 'entity', id: to.id })}>{to.label}</button>
          </span>
        </h2>
        <p>{r.explication}</p>
        {r.source && (
          <section className="sources">
            <h3>Source</h3>
            <SourceLink source={r.source} />
          </section>
        )}
      </>
    )
  }

  return (
    <aside className="detail" aria-live="polite">
      <button className="close" onClick={onClose} aria-label="Fermer">×</button>
      {body}
    </aside>
  )
}
