import { useEffect } from 'react'
import { atlas, calendarCategoryById, entityById, groupById, withUrl } from '../data/load'
import { EntityIcon } from './EntityIcon'

interface Props {
  /** Index du moment affiché ; -1 = introduction */
  index: number
  onIndex: (index: number) => void
  onClose: () => void
  onSelectEntity: (id: string) => void
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

export function CalendarPanel({ index, onIndex, onClose, onSelectEntity }: Props) {
  const { moments, categories, echeances } = atlas.calendar
  const n = moments.length
  const current = moments[index]

  // Navigation au clavier : ← → et Échap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowRight' && index < n - 1) onIndex(index + 1)
      if (e.key === 'ArrowLeft' && index > -1) onIndex(index - 1)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, n, onIndex, onClose])

  const cat = current && calendarCategoryById.get(current.categorie)!
  const source = current?.source && withUrl(current.source)

  return (
    <div className="tour-panel calendar-panel" role="dialog" aria-label="L'année politique">
      <div className="tour-top">
        <span className="tour-question">L'année politique : les moments clés</span>
        <button className="close" onClick={onClose} aria-label="Fermer le calendrier">×</button>
      </div>

      {/* Frise des 12 mois : un point par moment, coloré par catégorie */}
      <div className="cal-ruler" role="list">
        {MOIS.map((label, m) => (
          <div key={label} className={`cal-month ${current?.mois === m + 1 ? 'on' : ''}`} role="listitem">
            <div className="cal-dots">
              {moments.map((mo, i) =>
                mo.mois === m + 1 ? (
                  <button
                    key={mo.id}
                    className={`cal-dot ${i === index ? 'on' : ''}`}
                    style={{ background: calendarCategoryById.get(mo.categorie)!.color }}
                    onClick={() => onIndex(i)}
                    title={`${mo.quand} — ${mo.titre}`}
                    aria-label={`${mo.quand} : ${mo.titre}`}
                  />
                ) : null,
              )}
            </div>
            <span className="cal-label">{label}</span>
          </div>
        ))}
      </div>

      {!current && (
        <>
          <p className="tour-text">
            La vie politique suit un calendrier qui revient chaque année, rythmé surtout par le budget : on le prépare au
            printemps, on le débat à l'automne, on le contrôle l'année suivante. Parcourez les moments clés : chacun éclaire
            sur la carte les acteurs concernés.
          </p>
          <ul className="cal-legend">
            {categories.map((c) => (
              <li key={c.id}>
                <span className="cal-swatch" style={{ background: c.color }} />
                {c.label}
              </li>
            ))}
          </ul>
          <h4 className="cal-subtitle">Prochaines élections</h4>
          <ul className="cal-echeances">
            {echeances.map((e) => (
              <li key={e.titre}>
                <strong>{e.quand}</strong> — {e.titre}
                {e.note && <span className="cal-note"> ({e.note})</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      {current && (
        <>
          <div className="cal-when">
            <span className="cal-cat" style={{ color: cat!.color, borderColor: cat!.color }}>{cat!.label}</span>
            <span>{current.quand}</span>
          </div>
          <h3>{current.titre}</h3>
          <p className="tour-text">{current.texte}</p>
          <div className="tour-entities">
            {current.entites.map((id) => {
              const e = entityById.get(id)!
              return (
                <button key={id} className="chip" style={{ borderColor: groupById.get(e.group)!.color }} onClick={() => onSelectEntity(id)}>
                  <EntityIcon id={id} size={24} />
                  {e.label}
                </button>
              )
            })}
          </div>
          {source && (
            <p className="cal-source">
              Source :{' '}
              {source.url ? (
                <a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>
              ) : (
                source.label
              )}
            </p>
          )}
        </>
      )}

      <div className="tour-nav">
        <button disabled={index <= -1} onClick={() => onIndex(index - 1)}>← Précédent</button>
        {index < n - 1 ? (
          <button className="primary" onClick={() => onIndex(index + 1)}>
            {index < 0 ? 'Commencer en janvier →' : 'Suivant →'}
          </button>
        ) : (
          <button className="primary" onClick={onClose}>Explorer librement</button>
        )}
      </div>
    </div>
  )
}
