/**
 * Custom hook per la ricerca globale.
 * Espone query, risultati, navigazione da tastiera e azioni.
 */

import { useCallback } from 'react'
import { useSearchStore } from '@/stores/search-store'

export function useSearch() {
  const {
    query, results, isOpen, selectedIndex,
    setQuery, clearSearch, openSearch, closeSearch,
    selectNext, selectPrev, resetSelected,
  } = useSearchStore()

  /** Handler tastiera: frecce, Invio, Escape */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, onSelect: (url: string) => void) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          selectNext()
          break
        case 'ArrowUp':
          e.preventDefault()
          selectPrev()
          break
        case 'Enter':
          e.preventDefault()
          if (selectedIndex >= 0 && results[selectedIndex]) {
            onSelect(results[selectedIndex].url)
          }
          break
        case 'Escape':
          closeSearch()
          break
      }
    },
    [selectedIndex, results, selectNext, selectPrev, closeSearch]
  )

  return {
    query,
    results,
    isOpen,
    selectedIndex,
    setQuery,
    clearSearch,
    openSearch,
    closeSearch,
    resetSelected,
    handleKeyDown,
    hasResults: results.length > 0,
  }
}
