/**
 * Aggiorna il titolo del documento (tab del browser) per ogni pagina.
 */

import { useEffect } from 'react'

const BASE_TITLE = 'Aeryndor — World Explorer'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Aeryndor` : BASE_TITLE
    return () => { document.title = BASE_TITLE }
  }, [title])
}
