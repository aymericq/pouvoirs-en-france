import { entityColors, entityIconSvg } from '../visuals'

interface Props {
  id: string
  /** Diamètre du médaillon, en pixels */
  size?: number
  className?: string
}

/** Médaillon illustré d'une entité, identique à celui de la carte */
export function EntityIcon({ id, size = 28, className = '' }: Props) {
  const { accent } = entityColors(id)
  return (
    <span
      className={`entity-icon ${className}`}
      style={{ width: size, height: size, borderColor: accent }}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: entityIconSvg(id) }}
    />
  )
}
