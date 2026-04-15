/**
 * Resetta lo scroll a 0 ad ogni cambio di route.
 * Da montare dentro BrowserRouter, una sola volta.
 */

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // Cerca l'area di scroll principale (il <main> con overflow-y-auto)
    const main = document.querySelector('main')
    if (main) main.scrollTop = 0
    else window.scrollTo(0, 0)
  }, [pathname])

  return null
}
