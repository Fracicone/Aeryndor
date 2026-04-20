/**
 * Root dell'applicazione Aeryndor World Explorer.
 * Routing completo con code splitting via React.lazy per le pagine più pesanti.
 */

import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ErrorBoundary }  from '@/components/ui/ErrorBoundary'
import { MainLayout }     from '@/components/layout/MainLayout'
import { ScrollToTop }    from '@/components/layout/ScrollToTop'
import { FullPageLoader } from '@/components/ui/LoadingSpinner'
import { CityPageSkeleton, NPCPageSkeleton } from '@/components/ui/Skeleton'

// Pagine leggere — import sincrono
import { LorePage }              from '@/pages/LorePage'
import { LoreArticlePage }       from '@/pages/LoreArticlePage'
import { AllCitiesPage }         from '@/pages/AllCitiesPage'
import { AllPlacesPage }         from '@/pages/AllPlacesPage'
import { AllNPCsPage }           from '@/pages/AllNPCsPage'
import { SearchResultsPage }     from '@/pages/SearchResultsPage'
import { AdminPage }             from '@/pages/AdminPage'
import { LoginPage }             from '@/pages/LoginPage'
import { PlacePage }             from '@/pages/PlacePage'
import { GildaPage }             from '@/pages/GildaPage'
import { GuildDiaryEntryPage }   from '@/pages/GuildDiaryEntryPage'
import { GuildMemberPage }       from '@/pages/GuildMemberPage'

// Pagine con Leaflet — lazy load per code splitting (Leaflet ~200KB)
const HomeMapPage = lazy(() =>
  import('@/pages/HomeMapPage').then(m => ({ default: m.HomeMapPage }))
)
const WorldMapPage = lazy(() =>
  import('@/pages/WorldMapPage').then(m => ({ default: m.WorldMapPage }))
)
const CityPage = lazy(() =>
  import('@/pages/CityPage').then(m => ({ default: m.CityPage }))
)
const NPCPage = lazy(() =>
  import('@/pages/NPCPage').then(m => ({ default: m.NPCPage }))
)

// ── Wrapper Suspense con fallback contestuale ──────────────────────────────────

function MapSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<FullPageLoader label="Caricamento mappa…" />}>
      {children}
    </Suspense>
  )
}

function CitySuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<CityPageSkeleton />}>
      {children}
    </Suspense>
  )
}

function NPCSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<NPCPageSkeleton />}>
      {children}
    </Suspense>
  )
}

// ── App ────────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <Routes>
          {/* Login — fuori dal MainLayout, accessibile solo da non autenticati */}
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/*"
            element={
              <MainLayout>
                <Routes>
                  {/* Homepage — immagine con pin (niente Leaflet) */}
                  <Route index element={
                    <MapSuspense><HomeMapPage /></MapSuspense>
                  } />

                  {/* Cartina del Continente — mappa esplorabile (Leaflet) */}
                  <Route path="world-map" element={
                    <MapSuspense><WorldMapPage /></MapSuspense>
                  } />

                  {/* Città (Leaflet) */}
                  <Route path="cities" element={<AllCitiesPage />} />
                  <Route path="city/:cityId" element={
                    <CitySuspense><CityPage /></CitySuspense>
                  } />
                  <Route path="city/:cityId/npc/:npcId" element={
                    <NPCSuspense><NPCPage /></NPCSuspense>
                  } />

                  {/* Altri Luoghi */}
                  <Route path="altri-luoghi" element={<AllPlacesPage />} />
                  <Route path="altri-luoghi/:placeId" element={<PlacePage />} />
                  <Route path="altri-luoghi/:placeId/npc/:npcId" element={
                    <NPCSuspense><NPCPage /></NPCSuspense>
                  } />

                  {/* Gilda dei Frammenti */}
                  <Route path="gilda-dei-frammenti" element={<GildaPage />} />
                  <Route path="gilda-dei-frammenti/diario/:entryId" element={<GuildDiaryEntryPage />} />
                  <Route path="gilda-dei-frammenti/membri/:npcId"   element={<GuildMemberPage />} />
                  {/* Redirect da vecchio URL lore */}
                  <Route path="lore/gilda-dei-frammenti"   element={<Navigate to="/gilda-dei-frammenti" replace />} />
                  <Route path="lore/gilda-dei-frammenti/*" element={<Navigate to="/gilda-dei-frammenti" replace />} />

                  {/* Personaggi */}
                  <Route path="characters" element={<AllNPCsPage />} />

                  {/* Lore */}
                  <Route path="lore/:sectionId"                       element={<LorePage />} />
                  <Route path="lore/:sectionId/:articleId"            element={<LoreArticlePage />} />

                  {/* Ricerca */}
                  <Route path="search" element={<SearchResultsPage />} />

                  {/* Admin */}
                  <Route path="admin" element={<AdminPage />} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </MainLayout>
            }
          />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
