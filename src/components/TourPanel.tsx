import { useEffect } from 'react'
import { entityById, groupById } from '../data/load'
import type { Tour } from '../data/types'
import { EntityIcon } from './EntityIcon'

interface Props {
  tour: Tour
  step: number // -1 = intro, etapes.length = conclusion
  onStep: (step: number) => void
  onClose: () => void
  onSelectEntity: (id: string) => void
}

export function TourPanel({ tour, step, onStep, onClose, onSelectEntity }: Props) {
  const n = tour.etapes.length
  const current = tour.etapes[step]
  const isIntro = step < 0
  const isEnd = step >= n

  // Navigation au clavier : ← → et Échap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowRight' && step < n) onStep(step + 1)
      if (e.key === 'ArrowLeft' && step > -1) onStep(step - 1)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step, n, onStep, onClose])

  return (
    <div className="tour-panel" role="dialog" aria-label={tour.question}>
      <div className="tour-top">
        <span className="tour-question">{tour.question}</span>
        <button className="close" onClick={onClose} aria-label="Quitter le parcours">×</button>
      </div>

      <div className="progress" aria-hidden>
        {tour.etapes.map((_, i) => (
          <button key={i} className={i === step ? 'on' : i < step ? 'done' : ''} onClick={() => onStep(i)} title={`Étape ${i + 1}`} />
        ))}
      </div>

      {isIntro && <p className="tour-text">{tour.intro}</p>}
      {current && (
        <>
          <h3>
            <span className="step-num">{step + 1}/{n}</span> {current.titre}
          </h3>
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
        </>
      )}
      {isEnd && (
        <>
          <h3>En résumé</h3>
          <p className="tour-text">{tour.conclusion}</p>
        </>
      )}

      <div className="tour-nav">
        <button disabled={step <= -1} onClick={() => onStep(step - 1)}>← Précédent</button>
        {isEnd ? (
          <button className="primary" onClick={onClose}>Explorer librement</button>
        ) : (
          <button className="primary" onClick={() => onStep(step + 1)}>
            {isIntro ? 'Commencer →' : step === n - 1 ? 'Conclusion →' : 'Suivant →'}
          </button>
        )}
      </div>
    </div>
  )
}
