/**
 * Mappa interattiva di una singola città.
 * Come ContinentMap ma per le mappe delle città (dimensioni variabili).
 * Carica le dimensioni dell'immagine dinamicamente prima di inizializzare Leaflet.
 */

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'

interface CityMapProps {
  mapImageUrl: string
  cityName:    string
}

export function CityMap({ mapImageUrl, cityName }: CityMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef       = useRef<L.Map | null>(null)
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null)
  const [imgError, setImgError] = useState(false)

  // Step 1 — carica l'immagine per ottenere le dimensioni naturali
  useEffect(() => {
    const img = new Image()
    img.onload  = () => setDims({ w: img.naturalWidth, h: img.naturalHeight })
    img.onerror = () => setImgError(true)
    img.src = mapImageUrl
  }, [mapImageUrl])

  // Step 2 — inizializza Leaflet quando il DOM e le dimensioni sono pronti
  useEffect(() => {
    if (!dims || !containerRef.current || mapRef.current) return

    const { w, h } = dims
    const bounds: L.LatLngBoundsExpression = [[0, 0], [h, w]]

    const map = L.map(containerRef.current, {
      crs:                L.CRS.Simple,
      minZoom:            -3,
      maxZoom:            2,
      zoomControl:        true,
      attributionControl: false,
      maxBounds:          [[-50, -50], [h + 50, w + 50]],
      maxBoundsViscosity: 0.85,
    })

    mapRef.current = map
    map.fitBounds(bounds, { padding: [10, 10] })

    L.imageOverlay(mapImageUrl, bounds, { opacity: 1 }).addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [dims, mapImageUrl])

  if (imgError) return null

  if (!dims) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-bg-elevated">
        <div className="w-6 h-6 rounded-full border-2 border-border-dark border-t-gold animate-spin" />
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {/* Label città */}
      <div className="absolute bottom-2 right-2 pointer-events-none z-[1000]">
        <p className="font-display text-[10px] tracking-[0.2em] text-gold/40 uppercase">
          {cityName}
        </p>
      </div>
    </div>
  )
}
