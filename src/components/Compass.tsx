/** Rose des vents : l'emblème de l'atlas (marque du titre et ornement de la carte) */
export function Compass({ className }: { className?: string }) {
  const ink = '#6b5a3a'
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="44" fill="none" stroke={ink} strokeWidth="1.2" />
      <circle cx="50" cy="50" r="39" fill="none" stroke={ink} strokeWidth="0.6" strokeDasharray="1 2.2" />
      <g fill={ink}>
        {/* Branches diagonales */}
        <path d="M50 50 L68 32 L54 54 Z M50 50 L68 68 L46 54 Z M50 50 L32 68 L46 46 Z M50 50 L32 32 L54 46 Z" opacity="0.45" />
        {/* Branches cardinales, moitié pleine moitié claire */}
        <path d="M50 8 L56 44 L50 50 Z M92 50 L56 56 L50 50 Z M50 92 L44 56 L50 50 Z M8 50 L44 44 L50 50 Z" />
        <path d="M50 8 L44 44 L50 50 Z M92 50 L56 44 L50 50 Z M50 92 L56 56 L50 50 Z M8 50 L44 56 L50 50 Z" fill="#fffdf6" stroke={ink} strokeWidth="0.8" />
      </g>
      <circle cx="50" cy="50" r="3" fill="#fffdf6" stroke={ink} strokeWidth="1" />
    </svg>
  )
}
