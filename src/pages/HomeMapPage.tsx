/**
 * Pagina di apertura dell'applicazione.
 * La mappa occupa il 91% dello spazio disponibile, centrata su sfondo scuro.
 * La cornice decorativa in oro (CSS/SVG) riempie il margine attorno alla mappa.
 */

import { useRef, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorldData } from '@/hooks/useWorldData'
import { FullPageLoader } from '@/components/ui/LoadingSpinner'

const HOME_IMAGE_URL = '/assets/maps/home-page.jpg'

// Mostra solo le città principali, non "Altri luoghi"
const MAIN_CITY_IDS = new Set(['drift', 'dustmere', 'frostgate', 'garth', 'greendale', 'hillfort', 'saltbay'])

// La mappa occupa questa percentuale dello spazio disponibile
const MAP_SIZE = 91

// Distanza dei bordi della mappa dai bordi dell'area (in %)
const GAP = (100 - MAP_SIZE) / 2  // 4.5%

/**
 * Calcola la posizione in percentuale del container tenendo conto del crop CSS cover.
 */
function computePinPosition(
  pinX: number,
  pinY: number,
  imgNatW: number,
  imgNatH: number,
  containerW: number,
  containerH: number,
): { left: number; top: number } {
  const scale      = Math.max(containerW / imgNatW, containerH / imgNatH)
  const displayedW = imgNatW * scale
  const displayedH = imgNatH * scale
  const offsetX    = (containerW - displayedW) / 2
  const offsetY    = (containerH - displayedH) / 2

  return {
    left: ((offsetX + pinX * displayedW) / containerW) * 100,
    top:  ((offsetY + pinY * displayedH) / containerH) * 100,
  }
}

// ── Componente principale ─────────────────────────────────────────────────────

export function HomeMapPage() {
  const { cities, isLoading } = useWorldData()
  const navigate              = useNavigate()
  const containerRef          = useRef<HTMLDivElement>(null)

  const [imgDims,       setImgDims]       = useState<{ w: number; h: number } | null>(null)
  const [containerDims, setContainerDims] = useState<{ w: number; h: number } | null>(null)
  const [hoveredCity,   setHoveredCity]   = useState<string | null>(null)

  // Dimensioni naturali dell'immagine
  useEffect(() => {
    const img = new Image()
    img.onload = () => setImgDims({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = HOME_IMAGE_URL
    return () => { img.onload = null }
  }, [])

  // Dimensioni container mappa (si aggiornano al resize)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setContainerDims({ w: width, h: height })
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const handleCityClick = useCallback((cityId: string) => {
    navigate(`/city/${cityId}`)
  }, [navigate])

  if (isLoading) return <FullPageLoader label="Caricamento mappa…" />

  const mainCities = cities.filter(c => MAIN_CITY_IDS.has(c.id))
  const ready      = imgDims && containerDims

  return (
    // Outer: sfondo scuro, centra la mappa al 91%
    <div className="w-full h-full bg-[#0a0a0f] flex items-center justify-center relative overflow-hidden">

      {/* ── Cornice decorativa fantasy ───────────────────────────────────── */}
      <FantasyMapFrame />
      <CornerOrnament position="top-left" />
      <CornerOrnament position="top-right" />
      <CornerOrnament position="bottom-left" />
      <CornerOrnament position="bottom-right" />

      {/* ── Container mappa al 91% ───────────────────────────────────────── */}
      <div
        ref={containerRef}
        className="relative overflow-hidden"
        style={{
          width:  `${MAP_SIZE}%`,
          height: `${MAP_SIZE}%`,
          zIndex: 20,
          boxShadow: [
            '0 0 0 1px rgba(201,168,76,0.28)',
            '0 0 0 2px rgba(201,168,76,0.06)',
            '0 0 40px rgba(201,168,76,0.04)',
          ].join(', '),
        }}
      >
        {/* Immagine a copertura del container */}
        <img
          src={HOME_IMAGE_URL}
          alt="Mappa di Aeryndor"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          draggable={false}
        />

        {/* Vignette atmosferica */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background: `radial-gradient(ellipse at center,
              transparent 50%,
              rgba(10,10,15,0.2) 80%,
              rgba(10,10,15,0.5) 100%
            )`,
          }}
        />

        {/* Pin delle città */}
        {ready && mainCities.map(city => {
          const pos       = computePinPosition(
            city.pinX, city.pinY,
            imgDims.w, imgDims.h,
            containerDims.w, containerDims.h,
          )
          const isHovered = hoveredCity === city.id

          return (
            <button
              key={city.id}
              className="absolute z-20 -translate-x-1/2 -translate-y-full
                         cursor-pointer bg-transparent border-none p-0
                         transition-transform duration-150 hover:scale-110 focus:outline-none"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
              onClick={() => handleCityClick(city.id)}
              onMouseEnter={() => setHoveredCity(city.id)}
              onMouseLeave={() => setHoveredCity(null)}
              aria-label={`Vai a ${city.name}`}
            >
              <PinIcon hovered={isHovered} />
              {isHovered && (
                <span
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1
                             whitespace-nowrap font-display text-[11px] tracking-wider
                             text-gold bg-bg-deep/90 border border-gold/30
                             px-2 py-0.5 rounded-sm pointer-events-none shadow-lg"
                >
                  {city.name}
                </span>
              )}
            </button>
          )
        })}

        {/* Hint mobile */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-none z-20 lg:hidden">
          <p className="font-body text-[11px] text-parchment/40 bg-bg-deep/60 px-3 py-1 rounded-sm">
            Tocca un pin per esplorare
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Cornice decorativa: overlay SVG ──────────────────────────────────────────

function FantasyMapFrame() {
  const g = `${GAP}%`
  const g2 = `${100 - GAP}%`

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 10 }}
    >
      {/* Rettangolo esterno molto sottile — doppio bordo a distanza */}
      <rect
        x="1.6%" y="1.6%" width="96.8%" height="96.8%"
        fill="none" stroke="#c9a84c" strokeWidth="0.5" strokeOpacity="0.1"
      />

      {/* Punti decorativi a metà di ogni lato (sulla linea del bordo mappa) */}
      <circle cx="50%" cy={g}  r="2.5" fill="#c9a84c" fillOpacity="0.45"/>
      <circle cx="50%" cy={g2} r="2.5" fill="#c9a84c" fillOpacity="0.45"/>
      <circle cx={g}  cy="50%" r="2.5" fill="#c9a84c" fillOpacity="0.45"/>
      <circle cx={g2} cy="50%" r="2.5" fill="#c9a84c" fillOpacity="0.45"/>

      {/* Punti ai quarti (più piccoli) */}
      <circle cx="25%" cy={g}  r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx="75%" cy={g}  r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx="25%" cy={g2} r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx="75%" cy={g2} r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx={g}  cy="25%" r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx={g}  cy="75%" r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx={g2} cy="25%" r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
      <circle cx={g2} cy="75%" r="1.5" fill="#c9a84c" fillOpacity="0.28"/>
    </svg>
  )
}

// ── Cornice decorativa: angoli ────────────────────────────────────────────────

type CornerPos = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

function CornerOrnament({ position }: { position: CornerPos }) {
  // Centra il SVG sull'angolo della mappa tramite translate(-50%, -50%)
  const wrapperStyle: React.CSSProperties = {
    position:  'absolute',
    zIndex:    30,
    transform: 'translate(-50%, -50%)',
    ...(position === 'top-left'     && { top: `${GAP}%`, left: `${GAP}%` }),
    ...(position === 'top-right'    && { top: `${GAP}%`, left: `${100 - GAP}%` }),
    ...(position === 'bottom-left'  && { top: `${100 - GAP}%`, left: `${GAP}%` }),
    ...(position === 'bottom-right' && { top: `${100 - GAP}%`, left: `${100 - GAP}%` }),
  }

  // Specchia il SVG (i bracci puntano sempre verso il gap dell'angolo corretto)
  const svgStyle: React.CSSProperties = {
    transformOrigin: 'center',
    ...(position === 'top-right'    && { transform: 'scaleX(-1)' }),
    ...(position === 'bottom-left'  && { transform: 'scaleY(-1)' }),
    ...(position === 'bottom-right' && { transform: 'scale(-1, -1)' }),
  }

  return (
    <div style={wrapperStyle} className="pointer-events-none">
      {/*
        viewBox "-35 -35 70 70": il punto (0,0) è il centro dell'SVG = angolo mappa.
        I bracci si estendono in direzione negativa (verso il gap):
          - braccio orizzontale: da x=-7 a x=-30 (nel gap)
          - braccio verticale:   da y=-7 a y=-30 (nel gap)
        Il diamante centrale è sull'angolo della mappa (intorno a 0,0).
      */}
      <svg viewBox="-35 -35 70 70" width="70" height="70" fill="none" style={svgStyle}>
        {/* Braccio principale orizzontale (nel gap) */}
        <line x1="-7" y1="0" x2="-29" y2="0"
              stroke="#c9a84c" strokeWidth="1.3" strokeOpacity="0.65"/>
        {/* Braccio principale verticale (nel gap) */}
        <line x1="0" y1="-7" x2="0" y2="-29"
              stroke="#c9a84c" strokeWidth="1.3" strokeOpacity="0.65"/>

        {/* Linea parallela interna orizzontale (sottile) */}
        <line x1="-7" y1="6" x2="-22" y2="6"
              stroke="#c9a84c" strokeWidth="0.5" strokeOpacity="0.28"/>
        {/* Linea parallela interna verticale (sottile) */}
        <line x1="6" y1="-7" x2="6" y2="-22"
              stroke="#c9a84c" strokeWidth="0.5" strokeOpacity="0.28"/>

        {/* Diamante all'estremità del braccio orizzontale */}
        <path d="M -29 -4.5 L -24.5 0 L -29 4.5 L -33.5 0 Z"
              fill="#c9a84c" fillOpacity="0.72"/>
        {/* Diamante all'estremità del braccio verticale */}
        <path d="M -4.5 -29 L 0 -33.5 L 4.5 -29 L 0 -24.5 Z"
              fill="#c9a84c" fillOpacity="0.72"/>

        {/* Curva decorativa all'innesto dei due bracci */}
        <path d="M -7 0 Q 0 0 0 -7"
              stroke="#c9a84c" strokeWidth="0.9" strokeOpacity="0.48"/>

        {/* Diamante centrale sull'angolo della mappa */}
        <path d="M 0 -5.5 L 5.5 0 L 0 5.5 L -5.5 0 Z"
              fill="#c9a84c" fillOpacity="0.5"/>
        {/* Diamante interno (più piccolo, più luminoso) */}
        <path d="M 0 -2.5 L 2.5 0 L 0 2.5 L -2.5 0 Z"
              fill="#c9a84c" fillOpacity="0.85"/>

        {/* Punti a metà braccio */}
        <circle cx="-15" cy="0"  r="1.5" fill="#c9a84c" fillOpacity="0.42"/>
        <circle cx="0"  cy="-15" r="1.5" fill="#c9a84c" fillOpacity="0.42"/>
      </svg>
    </div>
  )
}

// ── Icone SVG pin ─────────────────────────────────────────────────────────────

function PinIcon({ hovered }: { hovered: boolean }) {
  if (hovered) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
        <defs>
          <filter id="glow-hp">
            <feGaussianBlur stdDeviation="2" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <path
          d="M16 2 C8.3 2 2 8.3 2 16 C2 24.5 16 40 16 40 C16 40 30 24.5 30 16 C30 8.3 23.7 2 16 2Z"
          fill="#e0c070" stroke="#c9a84c" strokeWidth="2" filter="url(#glow-hp)"
        />
        <circle cx="16" cy="15" r="6" fill="#0a0a0f" stroke="#e0c070" strokeWidth="1.5"/>
        <circle cx="16" cy="15" r="2.5" fill="#e0c070"/>
      </svg>
    )
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <defs>
        <filter id="shadow-hp" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="rgba(0,0,0,0.8)"/>
        </filter>
      </defs>
      <path
        d="M14 2 C7.4 2 2 7.4 2 14 C2 21 14 34 14 34 C14 34 26 21 26 14 C26 7.4 20.6 2 14 2Z"
        fill="#c9a84c" stroke="#7a5a1a" strokeWidth="1.5" filter="url(#shadow-hp)"
      />
      <circle cx="14" cy="13" r="5" fill="#0a0a0f" stroke="#c9a84c" strokeWidth="1"/>
      <circle cx="14" cy="13" r="2" fill="#c9a84c"/>
    </svg>
  )
}
