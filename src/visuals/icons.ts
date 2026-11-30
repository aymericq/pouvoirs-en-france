// Illustrations des acteurs de l'atlas : une vignette par entité, clé = id de entites.yaml.
//
// Toutes les vignettes partagent la même grammaire graphique (grille 48 × 48, trait d'encre de 1,6,
// aplats sourds) pour que la carte se lise comme un seul atlas illustré. Elles évoquent l'image que
// l'on se fait de chaque institution (l'urne transparente, l'hémicycle, le képi du préfet…) sans
// reproduire de logo ni de marque officielle.
//
// Pas d'import runtime ici : ce fichier est aussi lu par Node (scripts/validate.ts) pour vérifier que
// chaque entité a sa vignette.

export interface IconColors {
  /** Couleur de la famille (meta.yaml) */
  accent: string
  /** Même couleur, très éclaircie */
  tint: string
}

type Icon = (c: IconColors) => string

// ─── Palette de l'atlas ───
const K = '#2a2c33' // encre
const P = '#fffdf6' // papier
const ST = '#efe6d2' // pierre
const SD = '#d9cbad' // pierre ombrée
const SL = '#6f7a8c' // ardoise
const NV = '#24304d' // bleu nuit
const BL = '#2d4f93' // bleu (drapeau)
const RD = '#cf3e3a' // rouge (drapeau)
const GD = '#d9a82e' // or
const WD = '#b8875a' // bois
const GL = '#cfe7f2' // verre
const MT = '#c9ced8' // métal
const EU = '#2f4ea1' // bleu européen

// ─── Motifs réutilisés ───
const n = (v: number) => Math.round(v * 100) / 100

/** Drapeau tricolore (hampe à gauche) */
const flag = (x: number, y: number, w = 9, h = 6) =>
  `<g stroke="none"><rect x="${x}" y="${y}" width="${w / 3}" height="${h}" fill="${BL}"/>` +
  `<rect x="${n(x + w / 3)}" y="${y}" width="${n(w / 3)}" height="${h}" fill="#fff"/>` +
  `<rect x="${n(x + (2 * w) / 3)}" y="${y}" width="${n(w / 3)}" height="${h}" fill="${RD}"/></g>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke-width="1"/>`

/** Étoile à cinq branches */
const star = (cx: number, cy: number, r: number, fill = GD) => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r * 0.42 : r
    pts.push(`${n(cx + rr * Math.cos(a))},${n(cy + rr * Math.sin(a))}`)
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="none"/>`
}

/** Cercle d'étoiles (douze, comme sur le drapeau européen) */
const starRing = (cx: number, cy: number, r: number, size: number, dots = false) => {
  let s = ''
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const x = cx + r * Math.cos(a)
    const y = cy + r * Math.sin(a)
    s += dots ? `<circle cx="${n(x)}" cy="${n(y)}" r="${size}" fill="${GD}" stroke="none"/>` : star(x, y, size)
  }
  return s
}

/** Cocarde tricolore */
const cocarde = (cx: number, cy: number, r: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${BL}"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.64)}" fill="#fff" stroke="none"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${n(r * 0.3)}" fill="${RD}" stroke="none"/>`

/** Symbole euro centré en (cx, cy), rayon r */
const euro = (cx: number, cy: number, r: number, color = K, w = 2) => {
  const a = (50 * Math.PI) / 180
  const x = n(cx + 0.15 * r + r * Math.cos(a))
  const y1 = n(cy - r * Math.sin(a))
  const y2 = n(cy + r * Math.sin(a))
  return (
    `<path d="M${x} ${y1} A${r} ${r} 0 1 0 ${x} ${y2}" fill="none" stroke="${color}" stroke-width="${w}"/>` +
    `<path d="M${n(cx - 1.25 * r)} ${n(cy - 0.27 * r)} H${n(cx + 0.35 * r)} M${n(cx - 1.25 * r)} ${n(cy + 0.27 * r)} H${n(cx + 0.25 * r)}" stroke="${color}" stroke-width="${n(w * 0.8)}"/>`
  )
}

/** Petites lignes de texte */
const lines = (x1: number, x2: number, ys: number[], color = SL, w = 1.1) =>
  `<path d="${ys.map((y) => `M${x1} ${y} H${x2}`).join(' ')}" stroke="${color}" stroke-width="${w}"/>`

/** Fenêtres rectangulaires (aplats sans trait) */
const windows = (xs: number[], y: number, w: number, h: number, fill = SL) =>
  xs.map((x) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="none"/>`).join('')

// ─── Les vignettes ───
export const ICONS: Record<string, Icon> = {
  // ── Citoyens & élections ──
  /** L'urne transparente, « A voté » */
  electeurs: () => `
    <path d="M18 4 H30 V19 H18 Z" fill="${P}"/>
    <path d="M18 4 L24 9 L30 4" fill="none" stroke-width="1.2"/>
    <rect x="9" y="19" width="30" height="5" rx="1" fill="${SL}"/>
    <path d="M18 21.5 H30" stroke="${K}" stroke-width="2"/>
    <rect x="11" y="24" width="26" height="18" fill="${GL}" fill-opacity="0.55"/>
    <g stroke-width="1" fill="${P}">
      <rect x="14" y="35" width="9" height="6" transform="rotate(-12 18 38)"/>
      <rect x="23" y="34" width="9" height="6" transform="rotate(9 27 37)"/>
      <rect x="18" y="31" width="9" height="6" transform="rotate(-4 22 34)"/>
    </g>
    <path d="M14 27 L14 39" stroke="#fff" stroke-width="1.6" stroke-opacity="0.9"/>`,

  /** Les panneaux d'affichage électoral numérotés */
  partis: (c) => `
    <path d="M6 40 V12 M42 40 V12" stroke-width="1.8"/>
    <rect x="6" y="12" width="36" height="24" fill="${MT}"/>
    <path d="M24 12 V36" stroke-width="1.2"/>
    <rect x="9" y="15" width="12" height="18" fill="${P}"/>
    <circle cx="15" cy="21" r="3" fill="${c.accent}" stroke="none"/>
    <path d="M10.5 30 Q15 24 19.5 30" fill="${c.accent}" stroke="none"/>
    <rect x="27" y="15" width="12" height="18" fill="${P}"/>
    <circle cx="33" cy="21" r="3" fill="${SL}" stroke="none"/>
    <path d="M28.5 30 Q33 24 37.5 30" fill="${SL}" stroke="none"/>
    <rect x="12" y="7" width="6" height="5" fill="${P}" stroke-width="1"/>
    <rect x="30" y="7" width="6" height="5" fill="${P}" stroke-width="1"/>
    <path d="M15 8.5 V10.8 M32 8.5 H34 L32.3 10.8 H34.2" stroke-width="1"/>
    <path d="M4 40 H44" />`,

  // ── Exécutif ──
  /** Façade de l'Élysée, drapeau au fronton */
  president: () => `
    <path d="M7 22 L10 18.5 H38 L41 22 Z" fill="${SL}"/>
    <rect x="7" y="22" width="34" height="18" fill="${ST}"/>
    ${windows([10, 13.8, 31.7, 35.5], 25, 2.6, 5)}
    ${windows([10, 13.8, 31.7, 35.5], 33, 2.6, 5)}
    <rect x="18" y="19" width="12" height="21" fill="${P}"/>
    <path d="M17 19.5 L24 13.5 L31 19.5 Z" fill="${ST}"/>
    <path d="M20 22 V40 M28 22 V40" stroke-width="1"/>
    <path d="M22 40 V32 a2 2 0 0 1 4 0 V40 Z" fill="${NV}"/>
    <path d="M24 13.5 V4" stroke-width="1.2"/>
    ${flag(24, 4, 10, 6.5)}
    <path d="M4 40.5 H44" stroke-width="1.8"/>`,

  /** Le grand portail de l'hôtel Matignon */
  'premier-ministre': () => `
    <rect x="7" y="14" width="34" height="26" fill="${ST}"/>
    <rect x="5" y="11" width="38" height="3.5" fill="${SD}"/>
    <path d="M7 19 H13 M7 25 H13 M7 31 H13 M35 19 H41 M35 25 H41 M35 31 H41" stroke="${SD}" stroke-width="1.2"/>
    <path d="M13 14 V40 M35 14 V40" stroke-width="1.2"/>
    <path d="M15.5 40 V26 a8.5 8.5 0 0 1 17 0 V40 Z" fill="${NV}"/>
    <path d="M24 17.5 V40 M17.5 29 H30.5" stroke="${SL}" stroke-width="1"/>
    <circle cx="22.4" cy="33" r="0.9" fill="${GD}" stroke="none"/>
    <circle cx="25.6" cy="33" r="0.9" fill="${GD}" stroke="none"/>
    <path d="M22 17.5 L24 15 L26 17.5" fill="${SD}" stroke-width="1"/>
    <path d="M24 11 V2.5" stroke-width="1.2"/>
    ${flag(24, 2.5, 10, 6.5)}
    <path d="M4 40.5 H44" stroke-width="1.8"/>`,

  /** La table du Conseil des ministres */
  gouvernement: (c) => `
    <ellipse cx="24" cy="24" rx="15" ry="9" fill="${WD}"/>
    <ellipse cx="24" cy="24" rx="12" ry="6.5" fill="none" stroke="${P}" stroke-opacity="0.45" stroke-width="1"/>
    <g fill="${c.tint}" stroke-width="1.3">
      <rect x="12" y="9" width="5" height="4.5" rx="1.2"/>
      <rect x="21.5" y="8" width="5" height="4.5" rx="1.2"/>
      <rect x="31" y="9" width="5" height="4.5" rx="1.2"/>
      <rect x="12" y="34.5" width="5" height="4.5" rx="1.2"/>
      <rect x="21.5" y="35.5" width="5" height="4.5" rx="1.2"/>
      <rect x="31" y="34.5" width="5" height="4.5" rx="1.2"/>
      <rect x="2.5" y="21.5" width="4.5" height="5" rx="1.2"/>
      <rect x="41" y="21.5" width="4.5" height="5" rx="1.2"/>
    </g>
    <rect x="21.5" y="7.5" width="5" height="5.5" rx="1.2" fill="${c.accent}" stroke-width="1.3"/>
    <g fill="${P}" stroke="none">
      <rect x="13" y="17" width="3.5" height="2.5"/><rect x="22.3" y="16.3" width="3.5" height="2.5"/>
      <rect x="31.5" y="17" width="3.5" height="2.5"/><rect x="13" y="28.5" width="3.5" height="2.5"/>
      <rect x="22.3" y="29.2" width="3.5" height="2.5"/><rect x="31.5" y="28.5" width="3.5" height="2.5"/>
    </g>`,

  // ── Administration d'État ──
  /** Bercy, le bâtiment « les pieds dans la Seine » */
  bercy: () => `
    <path d="M4 14 H44 V22 H4 Z" fill="${ST}"/>
    <path d="M6 18 H42" stroke="${SL}" stroke-width="1.6" stroke-dasharray="2 1.6"/>
    <path d="M31 22 V37 H34.5 V29 a3 3 0 0 1 6 0 V37 H44 V22" fill="${ST}"/>
    <path d="M4 22 V37 H8 V22" fill="${ST}"/>
    <path d="M28 40 q2 -1.6 4 0 t4 0 t4 0 t4 0 M24 43.5 q2 -1.6 4 0 t4 0 t4 0 t4 0 t4 0" fill="none" stroke="${BL}" stroke-width="1.3"/>
    <circle cx="17" cy="32" r="7.5" fill="${GD}"/>
    <circle cx="17" cy="32" r="5.6" fill="none" stroke="#f3d98b" stroke-width="1"/>
    ${euro(16.6, 32, 3.6, K, 1.6)}`,

  /** Les ciseaux de la Direction du budget */
  'direction-budget': () => `
    <rect x="5" y="5" width="22" height="27" fill="${P}"/>
    ${lines(9, 23, [10, 14, 18])}
    <path d="M9 22 H17" stroke="${K}" stroke-width="1.6"/>
    <path d="M2 26 H30" stroke="${RD}" stroke-width="1.3" stroke-dasharray="2.2 1.8"/>
    <polygon points="25,26.5 42,8 27.5,29" fill="${MT}"/>
    <polygon points="25.5,28 44,19 26,30.5" fill="${MT}"/>
    <path d="M26 28.5 L17 35 M26 28.5 L22 39" stroke-width="2"/>
    <circle cx="14" cy="37" r="4.2" fill="${RD}"/>
    <circle cx="14" cy="37" r="1.8" fill="${P}" stroke="none"/>
    <circle cx="21.5" cy="41.5" r="4.2" fill="${RD}"/>
    <circle cx="21.5" cy="41.5" r="1.8" fill="${P}" stroke="none"/>
    <circle cx="26" cy="28.5" r="1.3" fill="${K}"/>`,

  /** La déclaration de revenus et le stylo */
  dgfip: (c) => `
    <rect x="8" y="5" width="25" height="35" fill="${P}"/>
    <rect x="8" y="5" width="25" height="6" fill="${c.accent}"/>
    <g fill="none" stroke-width="1.1">
      <rect x="11" y="14.5" width="3" height="3"/><rect x="11" y="20.5" width="3" height="3"/><rect x="11" y="26.5" width="3" height="3"/>
    </g>
    <path d="M11.6 15.8 L12.5 16.8 L14.6 13.6" stroke="${RD}" stroke-width="1.2" fill="none"/>
    ${lines(17, 29, [16, 22, 28])}
    <rect x="20" y="32" width="10" height="5" fill="${c.tint}" stroke-width="1.1"/>
    <path d="M40 10 L44 14 L31 34 L26.5 36 L27 31.5 Z" fill="${NV}"/>
    <path d="M27 31.5 L31 34" stroke="${GD}" stroke-width="1.4"/>
    <path d="M38 13 L41.5 16.5" stroke="${GD}" stroke-width="1.4"/>`,

  /** Gyrophare bleu et écusson : l'ordre public */
  'ministere-interieur': () => `
    <path d="M24 20 L37 24 V31 Q37 39 24 44 Q11 39 11 31 V24 Z" fill="${NV}"/>
    ${star(24, 31.5, 5, P)}
    <path d="M17 17 Q17 7.5 24 7.5 Q31 7.5 31 17 Z" fill="#4a7bd0"/>
    <path d="M20.5 15.5 Q20.5 10.5 23.5 10" stroke="#fff" stroke-opacity="0.8" stroke-width="1.3" fill="none"/>
    <rect x="15" y="16.5" width="18" height="3.5" rx="1" fill="${SL}"/>
    <path d="M11 13 L6.5 11.5 M37 13 L41.5 11.5 M13.5 7 L10.5 3.5 M34.5 7 L37.5 3.5" stroke="#4a7bd0" stroke-width="2"/>`,

  /** Le gros Code du travail rouge */
  'ministere-travail': () => `
    <polygon points="12,10 18,5 39,5 33,10" fill="${P}"/>
    <polygon points="33,10 39,5 39,37 33,42" fill="${P}"/>
    <path d="M35 10 V39 M37 8 V37.5" stroke="${SD}" stroke-width="0.9"/>
    <rect x="11" y="10" width="22" height="32" fill="${RD}"/>
    <path d="M14 10 V42" stroke="#a92f2c" stroke-width="1.4"/>
    <rect x="17" y="16" width="13" height="7" fill="${GD}" stroke="none"/>
    <path d="M19 18.5 H28 M20 21 H27" stroke="${K}" stroke-width="0.9"/>
    <path d="M18 34 H29" stroke="${GD}" stroke-width="1.2"/>`,

  /** CV et mallette : l'emploi */
  'france-travail': (c) => `
    <rect x="7" y="5" width="23" height="32" fill="${P}"/>
    <rect x="10" y="8.5" width="7.5" height="9" fill="${c.tint}" stroke-width="1"/>
    <circle cx="13.75" cy="11.8" r="1.9" fill="${c.accent}" stroke="none"/>
    <path d="M10.6 17.4 Q13.75 13.4 16.9 17.4 Z" fill="${c.accent}" stroke="none"/>
    ${lines(20, 27, [10.5, 13.5])}
    ${lines(10, 26.5, [22, 25.5, 29])}
    <rect x="23" y="27" width="20" height="14" rx="2" fill="${WD}"/>
    <path d="M29.5 27 V24 H36.5 V27" fill="none"/>
    <path d="M23 32.5 H43" stroke-width="1.2"/>
    <rect x="31.5" y="31" width="3" height="3" fill="${GD}" stroke-width="1"/>`,

  /** Le képi brodé de feuilles de chêne */
  prefet: () => `
    <path d="M12.5 29 L14.5 11.5 Q24 7.5 33.5 11.5 L35.5 29 Z" fill="${NV}"/>
    <path d="M12.5 24 H35.5 L36 29.5 H12 Z" fill="#161d30"/>
    <g fill="#d3d9e3" stroke="none">
      ${[16.5, 20, 28, 31.5]
        .map((x, i) => `<ellipse cx="${x}" cy="26.7" rx="2.1" ry="1" transform="rotate(${i < 2 ? -25 : 25} ${x} 26.7)"/>`)
        .join('')}
      ${[
        [17.5, 20, -50],
        [19.5, 16.5, -35],
        [22.5, 14, -15],
        [25.5, 14, 15],
        [28.5, 16.5, 35],
        [30.5, 20, 50],
      ]
        .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.05" transform="rotate(${a} ${x} ${y})"/>`)
        .join('')}
    </g>
    ${cocarde(24, 20, 2.6)}
    <path d="M9.5 29.5 H38.5 Q36.5 36.5 24 36.5 Q11.5 36.5 9.5 29.5 Z" fill="#11151f"/>
    <path d="M14 33 Q24 35 34 33" stroke="#fff" stroke-opacity="0.35" stroke-width="1" fill="none"/>`,

  /** Panneau « H » bleu et hôpital */
  ars: (c) => `
    <rect x="7" y="18" width="34" height="22" fill="${P}"/>
    <path d="M5 18 H43" stroke-width="2"/>
    ${windows([10.5, 15.5, 29.5, 34.5], 22, 3, 3.5, c.tint)}
    ${windows([10.5, 15.5, 29.5, 34.5], 29, 3, 3.5, c.tint)}
    <rect x="20.5" y="30" width="7" height="10" fill="${GL}"/>
    <path d="M24 30 V40" stroke-width="1"/>
    <rect x="16" y="2.5" width="16" height="13" rx="2" fill="${BL}"/>
    <path d="M20.5 5.5 V12.5 M27.5 5.5 V12.5 M20.5 9 H27.5" stroke="#fff" stroke-width="2.2"/>
    <path d="M24 15.5 V18" />
    <path d="M4 40.5 H44" stroke-width="1.8"/>`,

  /** Badge d'agent sur cordon tricolore */
  'agents-publics': (c) => `
    <path d="M16 3 L22 16 M32 3 L26 16" stroke="${BL}" stroke-width="2.6"/>
    <rect x="20.5" y="14.5" width="7" height="4.5" rx="1" fill="${SL}"/>
    <rect x="11" y="18" width="26" height="25" rx="3" fill="${P}"/>
    <g stroke="none"><rect x="11.8" y="18.8" width="8.2" height="4.4" fill="${BL}"/><rect x="20" y="18.8" width="8.2" height="4.4" fill="#fff"/><rect x="28" y="18.8" width="8.2" height="4.4" fill="${RD}"/></g>
    <path d="M11 23.4 H37" stroke-width="1"/>
    <rect x="14" y="26.5" width="9" height="11" rx="1" fill="${c.tint}" stroke-width="1"/>
    <circle cx="18.5" cy="30" r="2.2" fill="${c.accent}" stroke="none"/>
    <path d="M14.8 37.3 Q18.5 32 22.2 37.3 Z" fill="${c.accent}" stroke="none"/>
    ${lines(26, 33.5, [29, 32.5, 36])}`,

  // ── Parlement ──
  /** L'hémicycle du Palais-Bourbon, vu d'en haut */
  'assemblee-nationale': () => `
    <path d="M3 36 A21 21 0 0 1 45 36" fill="none" stroke="${K}" stroke-width="1.2"/>
    ${[18.5, 14.5, 10.5]
      .map((r) => `<path d="M${24 - r} 36 A${r} ${r} 0 0 1 ${24 + r} 36" fill="none" stroke="#b5433d" stroke-width="3.2" stroke-linecap="butt"/>`)
      .join('')}
    ${[30, 60, 90, 120, 150]
      .map((d) => {
        const a = (d * Math.PI) / 180
        return `<path d="M${n(24 + 8 * Math.cos(a))} ${n(36 - 8 * Math.sin(a))} L${n(24 + 21 * Math.cos(a))} ${n(36 - 21 * Math.sin(a))}" stroke="${P}" stroke-width="1.5"/>`
      })
      .join('')}
    <path d="M17 36 A7 7 0 0 1 31 36 Z" fill="${SD}" stroke="none"/>
    <rect x="19" y="35" width="10" height="6" fill="${WD}"/>
    <rect x="21.5" y="32" width="5" height="3" fill="${WD}" stroke-width="1"/>
    <path d="M3 41.5 H45" stroke-width="1.8"/>`,

  /** Le dôme du Palais du Luxembourg */
  senat: () => `
    <rect x="4" y="25" width="40" height="15" fill="${ST}"/>
    <path d="M4 25 H44" stroke-width="1.8"/>
    ${[7, 11.5, 33.5, 38]
      .map((x) => `<path d="M${x} 37 V31 a1.5 1.5 0 0 1 3 0 V37 Z" fill="${SL}" stroke="none"/>`)
      .join('')}
    <rect x="16" y="20" width="16" height="20" fill="${ST}"/>
    <path d="M21 40 V32 a3 3 0 0 1 6 0 V40 Z" fill="${NV}"/>
    <rect x="18" y="16" width="12" height="4" fill="${P}"/>
    <path d="M17.5 16 Q17.5 6 24 6 Q30.5 6 30.5 16 Z" fill="${SL}"/>
    <path d="M21 15.5 Q21 9 24 8 M27 15.5 Q27 9 24 8" stroke="${P}" stroke-opacity="0.5" stroke-width="1" fill="none"/>
    <rect x="22.5" y="3" width="3" height="3.5" fill="${P}" stroke-width="1"/>
    <path d="M3 40.5 H45" stroke-width="1.8"/>`,

  // ── Juges & contrôle ──
  /** La Constitution scellée, gardée par les « Sages » */
  'conseil-constitutionnel': () => `
    <rect x="12" y="8" width="24" height="28" fill="${P}"/>
    <rect x="9.5" y="5" width="29" height="5" rx="2.5" fill="${ST}"/>
    <rect x="9.5" y="33" width="29" height="5" rx="2.5" fill="${ST}"/>
    <path d="M17 14.5 H31" stroke="${K}" stroke-width="1.8"/>
    ${lines(16, 32, [19, 22.5, 26])}
    ${lines(16, 25, [29.5])}
    <path d="M30 38 L27.5 45 L30.5 43.5 L32 46 L33 39 Z M35 38 L37.5 45 L34.5 43.5 L33 46 L32 39 Z" fill="#a92f2c" stroke-width="1"/>
    <circle cx="32.5" cy="35" r="5.5" fill="${RD}"/>
    <circle cx="32.5" cy="35" r="3.2" fill="none" stroke="#f2b6a8" stroke-width="1"/>`,

  /** Les arcades du Palais-Royal */
  'conseil-etat': () => `
    <rect x="3" y="7" width="42" height="3" fill="${SD}"/>
    <path d="${[7, 11, 15, 19, 23, 27, 31, 35, 39].map((x) => `M${x + 1} 4 V7`).join(' ')} M4 4 H44" stroke-width="1"/>
    <rect x="5" y="10" width="38" height="28" fill="${ST}"/>
    <path d="M5 16 H43" stroke-width="1"/>
    ${windows([10, 22.5, 35], 11.5, 3, 3.5)}
    ${[11.5, 24, 36.5]
      .map((x) => `<path d="M${x - 4.5} 38 V25 a4.5 4.5 0 0 1 9 0 V38 Z" fill="#3b4a6b"/>`)
      .join('')}
    <path d="M17.7 19 V38 M30.2 19 V38" stroke="${SD}" stroke-width="1.6"/>
    <rect x="3" y="38" width="42" height="3.5" fill="${SD}"/>`,

  /** Le maillet et l'arrêté tamponné */
  'tribunaux-administratifs': () => `
    <rect x="5" y="6" width="23" height="30" fill="${P}"/>
    <path d="M9 11 H24" stroke-width="1.6"/>
    ${lines(9, 24, [15.5, 19, 22.5])}
    <circle cx="17.5" cy="29.5" r="4.6" fill="none" stroke="${RD}" stroke-width="1.4"/>
    <circle cx="17.5" cy="29.5" r="2.4" fill="none" stroke="${RD}" stroke-width="1"/>
    <g transform="rotate(-40 35 20)">
      <rect x="28.5" y="14" width="14" height="8" rx="1.6" fill="${WD}"/>
      <path d="M31 14 V22 M40 14 V22" stroke-width="1"/>
      <rect x="34" y="22" width="3" height="17" rx="1" fill="${WD}"/>
    </g>
    <rect x="28" y="39.5" width="15" height="3.5" rx="1" fill="${WD}"/>`,

  /** La balance de la justice */
  'autorite-judiciaire': () => `
    <path d="M24 9 V40" stroke-width="2.2"/>
    <path d="M8 13.5 Q24 10.5 40 13.5" fill="none" stroke-width="2.2"/>
    <circle cx="24" cy="8" r="2.4" fill="${GD}"/>
    <path d="M8 13.5 L4 27 M8 13.5 L12 27 M40 13.5 L36 27 M40 13.5 L44 27" stroke-width="0.9"/>
    <path d="M3 27 H13 Q8 33.5 3 27 Z" fill="${GD}"/>
    <path d="M35 27 H45 Q40 33.5 35 27 Z" fill="${GD}"/>
    <path d="M16 43 H32 L29.5 39.5 H18.5 Z" fill="${GD}"/>`,

  /** La robe noire, le rabat et l'hermine */
  csm: () => `
    <path d="M7 44 L11 19 Q14 12.5 20 12 L24 18 L28 12 Q34 12.5 37 19 L41 44 Z" fill="#1d1f26"/>
    <path d="M20 12 L24 18 L28 12" fill="none" stroke="#3a3d47" stroke-width="1.2"/>
    <rect x="21.4" y="18" width="2.4" height="10" fill="${P}" stroke-width="0.8"/>
    <rect x="24.2" y="18" width="2.4" height="10" fill="${P}" stroke-width="0.8"/>
    <path d="M13 16 L17.5 14 L21 41 L16.5 42 Z" fill="${P}" stroke-width="1"/>
    <g fill="${K}" stroke="none">
      <path d="M15.6 22 l0.6 -1.5 l0.6 1.5 Z"/><path d="M16.6 29 l0.6 -1.5 l0.6 1.5 Z"/><path d="M17.6 36 l0.6 -1.5 l0.6 1.5 Z"/>
    </g>
    <path d="M26 30 V42 M31 26 L32 41" stroke="#3a3d47" stroke-width="1"/>`,

  /** La loupe sur les comptes */
  'cour-des-comptes': () => `
    <path d="M4 11 L22 14 L40 11 V36 L22 39 L4 36 Z" fill="${P}"/>
    <path d="M22 14 V39" stroke-width="1.2"/>
    ${lines(8, 18, [18, 22, 26, 30])}
    ${lines(26, 30, [18, 22])}
    <circle cx="31" cy="26" r="8.5" fill="${GL}" fill-opacity="0.8" stroke-width="2.4"/>
    ${euro(30.6, 26, 3.6, K, 1.6)}
    <path d="M37.2 32 L43.5 38.5" stroke-width="4.5"/>
    <path d="M27.5 20.5 Q29 19 31 19" stroke="#fff" stroke-width="1.4" fill="none"/>`,

  /** Le ticket de dépenses de campagne et la cocarde */
  cnccfp: () => `
    <path d="M10 4 H32 V40 l-2.75 -2 l-2.75 2 l-2.75 -2 l-2.75 2 l-2.75 -2 l-2.75 2 l-2.75 -2 l-2.75 2 Z" fill="${P}"/>
    ${lines(13.5, 23, [10, 14, 18, 22])}
    ${lines(25.5, 29, [10, 14, 18, 22], K)}
    <path d="M13.5 27 H29" stroke-width="1.6"/>
    ${cocarde(34, 33, 8)}
    <path d="M30 40 L28 46 L31 44.5 L32.5 46.5 L33.5 41 M38 40 L40 46 L37 44.5 L35.5 46.5 L34.5 41" fill="${BL}" stroke-width="1"/>`,

  // ── Autorités indépendantes ──
  /** La maison de verre : la transparence */
  hatvp: () => `
    <path d="M7 22 L24 8 L41 22 V41 H7 Z" fill="${GL}" fill-opacity="0.7"/>
    <path d="M24 8 V41 M7 22 H41 M7 31.5 H41 M15.5 15 V41 M32.5 15 V41" stroke="${K}" stroke-opacity="0.35" stroke-width="0.9"/>
    <rect x="11" y="33" width="10" height="2" fill="${WD}" stroke-width="0.9"/>
    <path d="M12 35 V41 M20 35 V41" stroke-width="0.9"/>
    <rect x="27" y="25" width="9" height="16" fill="${SD}" stroke-width="0.9"/>
    <path d="M27 30.5 H36 M27 36 H36" stroke-width="0.9"/>
    <path d="M27 15 L32 10 M28.5 20 L37 11.5" stroke="#fff" stroke-width="1.6"/>
    <path d="M4 41.5 H44" stroke-width="1.8"/>`,

  /** L'antenne et l'écran */
  arcom: (c) => `
    <path d="M14 40 L20 12 L26 40" fill="none" stroke-width="1.6"/>
    <path d="M15.8 32 H24.2 M17.6 24 H22.4 M15.8 32 L22.4 24 M24.2 32 L17.6 24" stroke-width="1"/>
    <circle cx="20" cy="10.5" r="2.2" fill="${RD}"/>
    <path d="M14.5 6 Q11.5 10.5 14.5 15 M10.5 3 Q5.5 10.5 10.5 18 M25.5 6 Q28.5 10.5 25.5 15 M29.5 3 Q34.5 10.5 29.5 18" fill="none" stroke="${c.accent}" stroke-width="1.6"/>
    <rect x="27" y="24" width="17" height="13" rx="1.5" fill="${NV}"/>
    <rect x="29" y="26" width="13" height="9" fill="#5d7fb8" stroke="none"/>
    <path d="M33.5 28 L38 30.5 L33.5 33 Z" fill="${P}" stroke="none"/>
    <path d="M35.5 37 V40 M31 40.5 H40" />
    <path d="M10 40.5 H30" stroke-width="1.6"/>`,

  /** Le cadenas et les données */
  cnil: (c) => `
    <path d="M16 22 V15 a8 8 0 0 1 16 0 V22" fill="none" stroke="${SL}" stroke-width="5"/>
    <path d="M16 22 V15 a8 8 0 0 1 16 0 V22" fill="none" stroke="${K}" stroke-width="1"/>
    <rect x="11" y="21" width="26" height="21" rx="3" fill="${GD}"/>
    <circle cx="24" cy="29.5" r="2.7" fill="${K}"/>
    <path d="M24 31 V36.5" stroke-width="2.4"/>
    <g stroke="${c.accent}" stroke-width="1.6" fill="none">
      <path d="M5 13 V18 M5 33 V38 M43 22 V27"/>
      <circle cx="5" cy="25.5" r="1.8"/><circle cx="43" cy="14.5" r="1.8"/><circle cx="43" cy="35" r="1.8"/>
    </g>`,

  /** Le sifflet de l'arbitre du marché */
  'autorite-concurrence': () => `
    <path d="M10.5 24 Q4 16 9 10 Q14 5 20 9" fill="none" stroke="${RD}" stroke-width="1.6"/>
    <circle cx="11" cy="25" r="2.6" fill="none" stroke-width="1.4"/>
    <path d="M20 18 H43 V26 H29.8 A10 10 0 1 1 20 18 Z" fill="${MT}"/>
    <path d="M36 20 V24 M39 20 V24" stroke="${SL}" stroke-width="1.1"/>
    <circle cx="20" cy="28" r="6" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="1.2"/>
    <rect x="24" y="16.6" width="5" height="3.4" fill="${K}" stroke="none"/>
    <path d="M25 12.5 L24 9 M28.5 12.5 L30 9 M32 13.5 L34.5 11" stroke="${SL}" stroke-width="1.4"/>`,

  /** Le bouclier qui protège la personne */
  'defenseur-des-droits': (c) => `
    <path d="M24 5 L39.5 10.5 V23 Q39.5 36.5 24 43.5 Q8.5 36.5 8.5 23 V10.5 Z" fill="${c.tint}"/>
    <path d="M24 9 L35.5 13 V23 Q35.5 33.5 24 39" fill="none" stroke="#fff" stroke-width="1.4" stroke-opacity="0.8"/>
    <circle cx="24" cy="19" r="4.2" fill="${c.accent}"/>
    <path d="M15.5 34.5 Q15.5 25.5 24 25.5 Q32.5 25.5 32.5 34.5 Z" fill="${c.accent}"/>`,

  /** La porte de la salle des coffres */
  'banque-de-france': () => `
    <rect x="5" y="5" width="38" height="38" rx="3" fill="${SL}"/>
    <rect x="3" y="13" width="4" height="6" rx="1" fill="${MT}"/>
    <rect x="3" y="29" width="4" height="6" rx="1" fill="${MT}"/>
    <circle cx="24" cy="24" r="15" fill="${MT}"/>
    <circle cx="24" cy="24" r="10.5" fill="#e3e7ee"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315]
      .map((d) => {
        const a = (d * Math.PI) / 180
        return `<circle cx="${n(24 + 12.8 * Math.cos(a))}" cy="${n(24 + 12.8 * Math.sin(a))}" r="0.9" fill="${K}" stroke="none"/>`
      })
      .join('')}
    <path d="M24 16 V32 M16 24 H32 M18.3 18.3 L29.7 29.7 M29.7 18.3 L18.3 29.7" stroke="${SL}" stroke-width="2.2"/>
    <circle cx="24" cy="24" r="3.2" fill="${GD}"/>`,

  // ── Territoires ──
  /** La mairie, son horloge et son drapeau */
  commune: () => `
    <rect x="6" y="21" width="36" height="19" fill="${ST}"/>
    <path d="M14 21 L24 13 L34 21 Z" fill="${ST}"/>
    <circle cx="24" cy="17.6" r="2.4" fill="${P}" stroke-width="1"/>
    <path d="M24 16.3 V17.6 L25 18.3" stroke-width="0.8"/>
    <rect x="21" y="5.5" width="6" height="8" fill="${P}"/>
    <path d="M20 5.5 L24 2.5 L28 5.5 Z" fill="${SL}"/>
    <path d="M24 2.5 V0.5" stroke-width="1"/>
    <rect x="15" y="22.5" width="18" height="3" fill="${K}" stroke="none"/>
    <path d="M16.5 24 H31.5" stroke="${P}" stroke-width="1" stroke-dasharray="1.2 0.8"/>
    <path d="M21 40 V31 a3 3 0 0 1 6 0 V40 Z" fill="${NV}"/>
    ${windows([9, 13.5, 31.5, 36], 28, 2.6, 6)}
    <path d="M18 27 L13.5 22.5" stroke-width="1"/>
    <g transform="rotate(-45 13.5 22.5)">${flag(13.5, 22.5, 8, 5)}</g>
    <path d="M4 40.5 H44" stroke-width="1.8"/>`,

  /** Une carte découpée en départements, une punaise */
  departement: (c) => `
    <g stroke-width="1.1">
      <polygon points="5,15 17,8 26,14 22,26 9,26" fill="${ST}"/>
      <polygon points="26,14 38,9 43,22 34,28 22,26" fill="${c.tint}"/>
      <polygon points="9,26 22,26 24,38 12,42 5,34" fill="${c.tint}"/>
      <polygon points="22,26 34,28 41,38 28,43 24,38" fill="${ST}"/>
    </g>
    <polygon points="26,14 38,9 43,22 34,28 22,26" fill="${c.accent}" fill-opacity="0.55" stroke-width="1.6"/>
    <path d="M32 6 a5.5 5.5 0 0 1 5.5 5.5 c0 4.5 -5.5 10 -5.5 10 s-5.5 -5.5 -5.5 -10 a5.5 5.5 0 0 1 5.5 -5.5 Z" fill="${RD}"/>
    <circle cx="32" cy="11.5" r="2" fill="${P}" stroke="none"/>`,

  /** L'Hexagone et ses grandes régions */
  region: (c) => {
    const fr = '24,4 31,8 38,11 37,20 40,26 39,30 42,35 36,38 28,40 25,43 18,41 12,39 13,31 10,24 4,20 3,17 10,16 13,12 15,14 19,11 21,7'
    return `
    <polygon points="${fr}" fill="${c.tint}"/>
    <path d="M13 12 L18 19 L27 18 L37.5 17 M18 19 L17 26 L10.5 25 M27 18 L28 28 L40 27.5 M17 26 L20 33 L28 28 M20 33 L19.5 41 M28 28 L30 39.5 M24 4.5 L27 18" fill="none" stroke="${c.accent}" stroke-width="1"/>
    <polygon points="${fr}" fill="none" stroke-width="1.6"/>
    <ellipse cx="43.5" cy="41.5" rx="1.5" ry="2.8" fill="${c.accent}" stroke="none"/>
    <circle cx="23.5" cy="14" r="1.6" fill="${K}" stroke="none"/>`
  },

  // ── Protection sociale & paritarisme ──
  /** Une carte verte à puce (évocation générique, pas la vraie carte) */
  'securite-sociale': () => `
    <rect x="4" y="11" width="40" height="27" rx="3.5" fill="#4f9a6a"/>
    <path d="M4 31 Q20 25 44 30" fill="none" stroke="#7cc093" stroke-width="2.2"/>
    <rect x="9" y="17" width="9" height="7" rx="1.3" fill="${GD}" stroke-width="1"/>
    <path d="M9 20.5 H18 M13.5 17 V24" stroke="${K}" stroke-width="0.7"/>
    <rect x="9" y="33" width="15" height="1.8" fill="${P}" stroke="none"/>
    <circle cx="35" cy="20.5" r="5.5" fill="${P}"/>
    <path d="M35 17.3 V23.7 M31.8 20.5 H38.2" stroke="#4f9a6a" stroke-width="2.4"/>`,

  /** Le parapluie de l'assurance chômage */
  unedic: () => `
    <path d="M24 6 V3.5" stroke-width="1.6"/>
    <path d="M5 24 Q8 8 24 6 Q40 8 43 24 Q40 21 36.6 24 Q33.3 21 30.3 24 Q27 21 24 24 Q21 21 17.7 24 Q14.7 21 11.4 24 Q8 21 5 24 Z" fill="#3b6fb6"/>
    <path d="M24 6 Q18 12 17.7 24 M24 6 Q30 12 30.3 24 M24 6 Q12 10 11.4 24 M24 6 Q36 10 36.6 24" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="1"/>
    <path d="M24 24 V38 a3 3 0 0 1 -6 0" fill="none" stroke-width="2"/>
    <circle cx="32.5" cy="31" r="2.6" fill="${SL}" stroke="none"/>
    <path d="M28.5 42 Q28.5 35 32.5 35 Q36.5 35 36.5 42 Z" fill="${SL}" stroke="none"/>
    <path d="M6 30 l-1 3 M11 34 l-1 3 M42 31 l-1 3 M4 39 l-1 3" stroke="#3b6fb6" stroke-width="1.4"/>`,

  /** La tirelire des retraites complémentaires */
  'agirc-arrco': () => `
    <circle cx="22" cy="7" r="4.5" fill="${GD}"/>
    <path d="M20.3 7 H23.7" stroke-width="1"/>
    <path d="M9 25 Q4.5 24 5.5 20.5 Q7 18.5 8.5 21" fill="none" stroke-width="1.4"/>
    <rect x="13" y="32" width="4.5" height="9" rx="1" fill="#e2a69c"/>
    <rect x="27" y="32" width="4.5" height="9" rx="1" fill="#e2a69c"/>
    <path d="M27 18 L30 11 L33.5 19 Z" fill="#e2a69c"/>
    <ellipse cx="22.5" cy="26.5" rx="14.5" ry="10.5" fill="#efbdb3"/>
    <ellipse cx="38" cy="27" rx="3.2" ry="4" fill="#e2a69c"/>
    <circle cx="37.3" cy="25.8" r="0.7" fill="${K}" stroke="none"/><circle cx="37.3" cy="28.2" r="0.7" fill="${K}" stroke="none"/>
    <circle cx="31" cy="22.5" r="1.1" fill="${K}" stroke="none"/>
    <path d="M18 17.5 H26" stroke-width="2.2"/>
    <path d="M14 23 Q16 20 20 20" stroke="#fff" stroke-opacity="0.7" stroke-width="1.4" fill="none"/>`,

  // ── Société civile & influence ──
  /** Le mégaphone de la manifestation */
  syndicats: () => `
    <path d="M11 21 L31 10 V38 L11 29 Z" fill="${RD}"/>
    <ellipse cx="31" cy="24" rx="3.2" ry="14" fill="#a92f2c"/>
    <path d="M14 21.8 L28 14.2" stroke="#fff" stroke-opacity="0.55" stroke-width="1.4"/>
    <rect x="5" y="20" width="7" height="10" rx="2" fill="${K}"/>
    <path d="M17 31 L15.5 39 H20 L21.5 32.5" fill="${K}"/>
    <path d="M37.5 17 Q40.5 24 37.5 31 M41.5 12.5 Q46.5 24 41.5 35.5" fill="none" stroke="${RD}" stroke-width="2"/>`,

  /** Costume, cravate */
  patronat: () => `
    <path d="M5 45 L9 25 Q12 16 19 13.5 L24 23 L29 13.5 Q36 16 39 25 L43 45 Z" fill="#2b3550"/>
    <path d="M19 13.5 L24 32 L29 13.5 Z" fill="${P}"/>
    <path d="M22.4 18.5 H25.6 L26.8 22 L25.2 37 L24 39 L22.8 37 L21.2 22 Z" fill="#8c2f39"/>
    <path d="M21.8 15 H26.2 L25.4 19 H22.6 Z" fill="#8c2f39"/>
    <path d="M19 13.5 L15 22 L18.5 24 L16.5 27 L22.5 36 Z" fill="#202840"/>
    <path d="M29 13.5 L33 22 L29.5 24 L31.5 27 L25.5 36 Z" fill="#202840"/>
    <path d="M31.5 30 L36 29.2 L35.5 31.3 Z" fill="${P}" stroke-width="0.8"/>`,

  /** L'usine et la tour de bureaux */
  entreprises: () => `
    <rect x="27" y="6" width="14" height="34" fill="#c9d3df"/>
    <path d="M27 12 H41 M27 18 H41 M27 24 H41 M27 30 H41 M31.7 6 V40 M36.3 6 V40" stroke="#fff" stroke-width="1"/>
    <rect x="8" y="12" width="4.5" height="13" fill="${SL}"/>
    <circle cx="13" cy="8" r="2.6" fill="#dfe3ea" stroke="none"/>
    <circle cx="17" cy="5" r="2" fill="#dfe3ea" stroke="none"/>
    <path d="M5 40 V24 L12 28 V24 L19 28 V24 L26 28 V40 Z" fill="${ST}"/>
    ${windows([8, 14.5, 21], 32, 3, 4, SL)}
    <path d="M3 40.5 H45" stroke-width="1.8"/>`,

  /** Main dans la main */
  associations: () => `
    <path d="M24 9 C19 5.5 20 1.5 24 3.6 C28 1.5 29 5.5 24 9 Z" fill="${RD}" stroke-width="1"/>
    <circle cx="11" cy="17" r="3.8" fill="#7fa6d6"/>
    <path d="M6 40 V25.5 Q6 21.5 11 21.5 Q16 21.5 16 25.5 V40 Z" fill="#7fa6d6"/>
    <circle cx="24" cy="14.5" r="3.8" fill="#e6a15a"/>
    <path d="M19 40 V23 Q19 19 24 19 Q29 19 29 23 V40 Z" fill="#e6a15a"/>
    <circle cx="37" cy="17" r="3.8" fill="#6fb38a"/>
    <path d="M32 40 V25.5 Q32 21.5 37 21.5 Q42 21.5 42 25.5 V40 Z" fill="#6fb38a"/>
    <path d="M14.5 29 L20.5 27 M27.5 27 L33.5 29" stroke-width="2.2"/>
    <path d="M3 40.5 H45" stroke-width="1.8"/>`,

  /** La mallette dans les couloirs */
  lobbies: () => `
    <polygon points="3,3 18,11 18,27 3,45" fill="#f4eedf"/>
    <polygon points="45,3 30,11 30,27 45,45" fill="#f4eedf"/>
    <polygon points="3,45 18,27 30,27 45,45" fill="${SD}"/>
    <rect x="18" y="11" width="12" height="16" fill="${ST}"/>
    <polygon points="7,12 12.5,14.5 12.5,30 7,35" fill="${WD}" stroke-width="1"/>
    <polygon points="41,12 35.5,14.5 35.5,30 41,35" fill="${WD}" stroke-width="1"/>
    <rect x="15" y="31" width="18" height="12" rx="1.8" fill="#5a3d2b"/>
    <path d="M20.5 31 V28.5 H27.5 V31" fill="none" stroke-width="1.6"/>
    <path d="M15 36 H33" stroke-width="1"/>
    <rect x="22.5" y="34.5" width="3" height="3" fill="${GD}" stroke-width="0.8"/>`,

  /** La table ronde des trois composantes (économique, sociale, environnementale) */
  cese: () => `
    ${Array.from({ length: 12 }, (_, i) => {
      const a = ((i * 30 - 75) * Math.PI) / 180
      const col = ['#e6a15a', '#c95a5a', '#5aa36f'][Math.floor(i / 4)]
      return `<circle cx="${n(24 + 17 * Math.cos(a))}" cy="${n(24 + 17 * Math.sin(a))}" r="3" fill="${col}" stroke-width="1.1"/>`
    }).join('')}
    <circle cx="24" cy="24" r="12.5" fill="${WD}"/>
    <circle cx="24" cy="24" r="6.5" fill="${P}"/>
    <path d="M24 20.5 Q28.5 21 27 26.5 Q22 27.5 21 23 Q22 20.5 24 20.5 Z M21.5 27 L24.5 23.5" fill="#5aa36f" stroke-width="1"/>`,

  /** La télé et le micro */
  medias: () => `
    <path d="M17 17 L11 8 M17 17 L23 8" stroke-width="1.4"/>
    <rect x="3" y="17" width="27" height="21" rx="3" fill="${SL}"/>
    <rect x="6" y="20" width="18" height="15" rx="2" fill="#9fc4de"/>
    <path d="M8 23 Q10 21.5 12.5 21.5" stroke="#fff" stroke-width="1.4" fill="none"/>
    <circle cx="27" cy="23" r="1.3" fill="${P}" stroke="none"/><circle cx="27" cy="28" r="1.3" fill="${P}" stroke="none"/>
    <path d="M8 38 L7 41 M25 38 L26 41" stroke-width="1.4"/>
    <path d="M33 18 Q33 26 38.5 26 Q44 26 44 18" fill="none" stroke-width="1.4"/>
    <rect x="34.5" y="8" width="8" height="13" rx="4" fill="${MT}"/>
    <path d="M34.8 12 H42.2 M34.8 15 H42.2 M34.8 18 H42.2" stroke="${SL}" stroke-width="0.8"/>
    <path d="M38.5 26 V40 M34 41 H43" stroke-width="1.6"/>`,

  // ── Europe & international ──
  /** Le cercle de douze étoiles */
  ue: () => `
    <circle cx="24" cy="24" r="20" fill="${EU}"/>
    ${starRing(24, 24, 12.5, 2.7)}`,

  /** Le temple de Luxembourg, frappé du cercle d'étoiles */
  cjue: () => `
    <path d="M5 18 L24 6 L43 18 Z" fill="${ST}"/>
    <circle cx="24" cy="13.5" r="3.8" fill="${EU}" stroke-width="1"/>
    ${starRing(24, 13.5, 2.5, 0.42, true)}
    <rect x="5" y="18" width="38" height="3.5" fill="${SD}"/>
    ${[8.5, 15.5, 22.5, 29.5, 36.5].map((x) => `<rect x="${x}" y="21.5" width="3" height="15" fill="#e8ecf6" stroke-width="1.2"/>`).join('')}
    <rect x="4" y="36.5" width="40" height="3" fill="${SD}"/>
    <rect x="2" y="39.5" width="44" height="3" fill="${ST}"/>`,

  /** La pièce à l'euro */
  bce: () => `
    <circle cx="24" cy="24" r="19" fill="${GD}"/>
    <circle cx="24" cy="24" r="15" fill="#e8c35a" stroke="#b78b1c" stroke-width="1"/>
    ${starRing(24, 24, 17, 0.75, true).split(GD).join('#fff3c4')}
    ${euro(23.6, 24, 8.5, '#5c4307', 2.8)}`,

  /** Les tables des droits, sous le cercle d'étoiles du Conseil de l'Europe */
  cedh: () => `
    <path d="M6 42 V17 Q6 9 14.5 9 Q23 9 23 17 V42 Z" fill="${ST}"/>
    <path d="M25 42 V17 Q25 9 33.5 9 Q42 9 42 17 V42 Z" fill="${ST}"/>
    ${lines(9.5, 19.5, [20, 24, 28, 32, 36])}
    ${lines(28.5, 38.5, [20, 24, 28, 32, 36])}
    <circle cx="24" cy="9" r="5.5" fill="${EU}" stroke-width="1.2"/>
    ${starRing(24, 9, 3.6, 0.55, true)}`,
}

/** Vignette de secours : un édifice public générique */
export const FALLBACK_ICON: Icon = (c) => `
    <path d="M6 17 L24 7 L42 17 Z" fill="${c.tint}"/>
    <rect x="6" y="17" width="36" height="3" fill="${c.accent}"/>
    ${[9, 17, 25, 33].map((x) => `<rect x="${x + 1}" y="20" width="4" height="16" fill="${P}" stroke-width="1.2"/>`).join('')}
    <rect x="4" y="36" width="40" height="4" fill="${c.tint}"/>`

/** SVG complet d'une vignette (48 × 48), prêt à être inséré dans le DOM ou dans une data-URI */
export function iconSvg(id: string, colors: IconColors, size = 48): string {
  const body = (ICONS[id] ?? FALLBACK_ICON)(colors)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}">` +
    `<g fill="none" stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
  )
}
