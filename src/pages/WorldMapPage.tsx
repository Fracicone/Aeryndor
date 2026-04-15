/**
 * Cartina del Continente di Aeryndor.
 * Mappa esplorabile con zoom e pan completo, senza pin delle città.
 */

import { FullPageLoader } from '@/components/ui/LoadingSpinner'
import { ContinentMap }   from '@/components/maps/ContinentMap'
import { useWorldData }   from '@/hooks/useWorldData'

export function WorldMapPage() {
  const { world, isLoading, error } = useWorldData()

  if (isLoading) {
    return <FullPageLoader label="Caricamento cartina…" />
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="font-body text-crimson-light text-lg">
          Errore nel caricamento della cartina: {error}
        </p>
      </div>
    )
  }

  if (!world) {
    return <FullPageLoader label="Inizializzazione…" />
  }

  return (
    <div className="w-full h-full relative">
      <ContinentMap
        cities={[]}
        mapImageUrl={world.mapImageUrl}
        showPins={false}
        fitPadding={[0, 0]}
      />
    </div>
  )
}
