import { useMemo, useState } from 'react'
import { atlas, groupById } from '../data/load'

interface Props {
  activeTour: string | null
  onStartTour: (id: string) => void
  enabledTypes: Set<string>
  onToggleType: (id: string) => void
  onSetAllTypes: (on: boolean) => void
  onSelectEntity: (id: string) => void
}

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function Sidebar({ activeTour, onStartTour, enabledTypes, onToggleType, onSetAllTypes, onSelectEntity }: Props) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return []
    return atlas.entities
      .filter((e) => normalize(`${e.label} ${e.resume}`).includes(q))
      .slice(0, 8)
  }, [query])

  return (
    <aside className="sidebar">
      <header className="brand">
        <h1>Atlas des pouvoirs</h1>
        <p>Qui nomme qui, qui peut bloquer qui, qui finance qui : comment le pouvoir circule en France.</p>
      </header>

      <section>
        <h2>Questions</h2>
        <ul className="tour-list">
          {atlas.tours.map((t) => (
            <li key={t.id}>
              <button className={`tour-btn ${activeTour === t.id ? 'active' : ''}`} onClick={() => onStartTour(t.id)}>
                {t.question}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Chercher un acteur</h2>
        <input
          className="search"
          type="search"
          placeholder="Préfet, Sénat, Unédic…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {results.length > 0 && (
          <ul className="search-results">
            {results.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => {
                    onSelectEntity(e.id)
                    setQuery('')
                  }}
                >
                  <span className="dot" style={{ background: groupById.get(e.group)!.color }} />
                  {e.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Types de relations</h2>
          <span className="links">
            <button onClick={() => onSetAllTypes(true)}>tout</button> · <button onClick={() => onSetAllTypes(false)}>rien</button>
          </span>
        </div>
        <ul className="legend">
          {atlas.relationTypes.map((t) => (
            <li key={t.id}>
              <label>
                <input type="checkbox" checked={enabledTypes.has(t.id)} onChange={() => onToggleType(t.id)} />
                <svg width="28" height="10" aria-hidden>
                  <line
                    x1="1" y1="5" x2="21" y2="5"
                    stroke={t.color}
                    strokeWidth="2.5"
                    strokeDasharray={t.line === 'dashed' ? '5 3' : t.line === 'dotted' ? '1.5 3' : undefined}
                  />
                  <path d="M21 1 L27 5 L21 9 Z" fill={t.color} />
                </svg>
                {t.label}
              </label>
            </li>
          ))}
        </ul>
      </section>

      <footer className="about">
        Cliquez sur un acteur ou une flèche pour l'explication et la source. Le contenu est simplifié, sourcé, et vise la
        neutralité. Toute correction est bienvenue.
      </footer>
    </aside>
  )
}
