/**
 * Mappa interattiva del continente di Aeryndor.
 * Usa Leaflet con CRS.Simple per mappe custom non-geografiche.
 * Le dimensioni dell'immagine vengono rilevate dinamicamente.
 */

import { useEffect, useRef, useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import type { City } from '@/types'

const MIN_ZOOM = -2
const MAX_ZOOM =  3

/** Converte coordinate normalizzate (0–1) in coordinate Leaflet CRS.Simple */
function toLatLng(pinX: number, pinY: number, imgH: number, imgW: number): L.LatLngExpression {
  // Y invertita: pinY=0 è in alto → lat alta
  return [(1 - pinY) * imgH, pinX * imgW]
}

function createCityIcon(_cityName: string): L.DivIcon {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <defs>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.8)"/>
        </filter>
      </defs>
      <path
        d="M14 2 C7.4 2 2 7.4 2 14 C2 21 14 34 14 34 C14 34 26 21 26 14 C26 7.4 20.6 2 14 2Z"
        fill="#c9a84c" stroke="#7a5a1a" stroke-width="1.5"
        filter="url(#shadow)"
      />
      <circle cx="14" cy="13" r="5" fill="#0a0a0f" stroke="#c9a84c" stroke-width="1"/>
      <circle cx="14" cy="13" r="2" fill="#c9a84c"/>
    </svg>
  `
  return L.divIcon({
    html:          svg,
    className:     'city-pin',
    iconSize:      [28, 36],
    iconAnchor:    [14, 34],
    popupAnchor:   [0, -36],
    tooltipAnchor: [14, -20],
  })
}

function createCityIconHover(): L.DivIcon {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path
        d="M16 2 C8.3 2 2 8.3 2 16 C2 24.5 16 40 16 40 C16 40 30 24.5 30 16 C30 8.3 23.7 2 16 2Z"
        fill="#e0c070" stroke="#c9a84c" stroke-width="2"
        filter="url(#glow)"
      />
      <circle cx="16" cy="15" r="6" fill="#0a0a0f" stroke="#e0c070" stroke-width="1.5"/>
      <circle cx="16" cy="15" r="2.5" fill="#e0c070"/>
    </svg>
  `
  return L.divIcon({
    html:          svg,
    className:     'city-pin city-pin--hover',
    iconSize:      [32, 42],
    iconAnchor:    [16, 40],
    popupAnchor:   [0, -42],
    tooltipAnchor: [16, -24],
  })
}

interface ContinentMapProps {
  cities:      City[]
  mapImageUrl: string
  /** Mostra i pin delle città (default: true) */
  showPins?:   boolean
  /** Padding per fitBounds in pixel (default: [20, 20]) */
  fitPadding?: [number, number]
}

export function ContinentMap({
  cities,
  mapImageUrl,
  showPins   = true,
  fitPadding = [20, 20],
}: ContinentMapProps) {
  const mapRef       = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate     = useNavigate()
  const [imgDims, setImgDims] = useState<{ w: number; h: number } | null>(null)

  // Rileva le dimensioni naturali dell'immagine prima di inizializzare Leaflet
  useEffect(() => {
    setImgDims(null)
    if (mapRef.current) {
      mapRef.current.remove()
      mapRef.current = null
    }
    const img = new Image()
    img.onload = () => setImgDims({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => console.error('[ContinentMap] Impossibile caricare:', mapImageUrl)
    img.src = mapImageUrl
    return () => { img.onload = null; img.onerror = null }
  }, [mapImageUrl])

  const handleCityClick = useCallback((cityId: string) => {
    navigate(`/city/${cityId}`)
  }, [navigate])

  useEffect(() => {
    if (!imgDims || !containerRef.current || mapRef.current) return

    const { w: imgW, h: imgH } = imgDims
    const bounds: L.LatLngBoundsExpression = [[0, 0], [imgH, imgW]]

    const map = L.map(containerRef.current, {
      crs:                L.CRS.Simple,
      minZoom:            MIN_ZOOM,
      maxZoom:            MAX_ZOOM,
      zoomControl:        true,
      attributionControl: false,
      maxBounds:          [[-50, -50], [imgH + 50, imgW + 50]],
      maxBoundsViscosity: 0.8,
    })

    mapRef.current = map
    map.fitBounds(bounds, { padding: fitPadding })

    L.imageOverlay(mapImageUrl, bounds, { opacity: 1 }).addTo(map)

    if (showPins) {
      for (const city of cities) {
        const position = toLatLng(city.pinX, city.pinY, imgH, imgW)
        const icon     = createCityIcon(city.name)

        const marker = L.marker(position, { icon, title: city.name, riseOnHover: true })

        marker.bindTooltip(city.name, {
          direction:  'top',
          offset:     [0, -32],
          className:  'city-tooltip',
          permanent:  false,
          opacity:    1,
        })

        marker.on('mouseover', () => {
          marker.setIcon(createCityIconHover())
          marker.openTooltip()
        })
        marker.on('mouseout', () => {
          marker.setIcon(createCityIcon(''))
        })
        marker.on('click', () => handleCityClick(city.id))

        marker.addTo(map)
      }
    }

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [imgDims, cities, mapImageUrl, showPins, fitPadding, handleCityClick])

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Vignette atmosferica ai bordi */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center,
            transparent 55%,
            rgba(10,10,15,0.4) 80%,
            rgba(10,10,15,0.75) 100%
          )`,
        }}
      />

      {showPins && (
        <div className="absolute bottom-6 right-6 pointer-events-none text-right z-[1000]">
          <p className="font-display text-xs tracking-[0.3em] text-gold/50 uppercase">Aeryndor</p>
          <p className="font-body text-[10px] text-muted/30 mt-0.5">{cities.length} città</p>
        </div>
      )}

      {showPins && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none z-[1000] lg:hidden">
          <p className="font-body text-[11px] text-parchment/40 bg-bg-deep/60 px-3 py-1 rounded-sm">
            Tocca un pin per esplorare
          </p>
        </div>
      )}
    </div>
  )
}
