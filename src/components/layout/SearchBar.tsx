/**
 * Barra di ricerca globale con overlay.
 * Funzionalità complete: navigazione tastiera (↑↓ Enter Esc),
 * evidenziazione del testo trovato, risultati raggruppati per tipo,
 * ricerca su città / NPC / lore / extra content.
 */

import { useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSearch } from '@/hooks/useSearch'
import type { SearchResult, SearchResultType } from '@/types'

// ── Icone per tipo risultato ───────────────────────────────────────────────────

const TYPE_ICONS: Record<SearchResultType, string> = {
  city:  '🏰',
  npc:   '👤',
  lore:  '📜',
  extra: '📎',
}

const TYPE_LABELS: Record<SearchResultType, string> = {
  city:  'Città',
  npc:   'Personaggi',
  lore:  'Lore',
  extra: 'Contenuti extra',
}

// ── Componente principale ─────────────────────────────────────────────────────

export function SearchBar() {
  const navigate  = useNavigate()
  const inputRef  = useRef<HTMLInputElement>(null)
  const listRef   = useRef<HTMLUListElement>(null)

  const {
    query, results, isOpen, selectedIndex,
    setQuery, clearSearch, openSearch, closeSearch,
    handleKeyDown,
  } = useSearch()

  // Focus automatico quando si apre l'overlay
  useEffect(() => {
    if (isOpen) {
      // Piccolo delay per assicurarsi che il DOM sia pronto
      const t = setTimeout(() => inputRef.current?.focus(), 10)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  // Scorre automaticamente il risultato selezionato in vista
  useEffect(() => {
    if (selectedIndex < 0 || !listRef.current) return
    const item = listRef.current.children[selectedIndex] as HTMLElement | undefined
    item?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const handleSelect = useCallback((url: string) => {
    navigate(url)
    closeSearch()
  }, [navigate, closeSearch])

  // Raggruppamento risultati per tipo
  const grouped = groupResults(results)

  return (
    <>
      {/* ── Trigger button nella top bar ──────────────────────────────── */}
      <button
        onClick={openSearch}
        aria-label="Apri ricerca (⌘K)"
        className="flex items-center gap-2 w-full px-3 py-2
                   bg-bg-elevated border border-border-dark rounded-sm
                   text-muted/60 text-sm font-body
                   hover:border-gold/30 hover:text-muted
                   transition-all duration-200 group"
      >
        <SearchIcon />
        <span className="flex-1 text-left truncate">
          Cerca nel mondo…
        </span>
        <kbd className="hidden sm:flex items-center gap-0.5
                        text-[10px] text-muted/30 font-mono">
          <span className="border border-border-dark rounded px-1">⌘</span>
          <span className="border border-border-dark rounded px-1">K</span>
        </kbd>
      </button>

      {/* ── Overlay ───────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ricerca globale"
          className="fixed inset-0 z-50 flex flex-col items-center pt-[10vh] px-4"
          style={{ background: 'rgba(10,10,15,0.88)', backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) closeSearch() }}
        >
          {/* ── Pannello ────────────────────────────────────────────── */}
          <div
            className="w-full max-w-xl flex flex-col overflow-hidden rounded-sm
                       bg-bg-card border border-border-dark
                       shadow-[0_24px_80px_rgba(0,0,0,0.8)]
                       animate-page"
            style={{ maxHeight: '80vh' }}
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3.5
                            border-b border-border-dark flex-shrink-0">
              <span className="text-gold/50 flex-shrink-0">
                <SearchIcon />
              </span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => handleKeyDown(e, handleSelect)}
                placeholder="Cerca città, personaggi, lore…"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent text-parchment font-body text-base
                           placeholder-muted/30 outline-none caret-gold"
                aria-label="Campo di ricerca"
                aria-autocomplete="list"
                aria-controls="search-results"
                aria-activedescendant={
                  selectedIndex >= 0 ? `result-${selectedIndex}` : undefined
                }
              />
              {query && (
                <button
                  onClick={clearSearch}
                  className="text-muted/40 hover:text-parchment text-base
                             transition-colors flex-shrink-0"
                  aria-label="Cancella"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Lista risultati */}
            <div className="flex-1 overflow-y-auto">
              {!query && <EmptyPrompt />}

              {query && results.length === 0 && (
                <NoResults query={query} />
              )}

              {results.length > 0 && (
                <ul
                  id="search-results"
                  ref={listRef}
                  role="listbox"
                  aria-label="Risultati ricerca"
                  className="py-2"
                >
                  {grouped.map(({ type, items }) => (
                    <li key={type} role="presentation">
                      {/* Intestazione gruppo */}
                      <div className="px-4 py-1.5 flex items-center gap-2">
                        <span className="text-[10px] font-display tracking-widest
                                         uppercase text-muted/40">
                          {TYPE_LABELS[type]}
                        </span>
                        <div className="flex-1 h-px bg-border-dark/60" />
                      </div>

                      {/* Risultati del gruppo */}
                      {items.map(result => {
                        const globalIdx = results.indexOf(result)
                        const isSelected = globalIdx === selectedIndex
                        return (
                          <ResultItem
                            key={result.id}
                            id={`result-${globalIdx}`}
                            result={result}
                            query={query}
                            isSelected={isSelected}
                            onSelect={handleSelect}
                          />
                        )
                      })}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer shortcuts */}
            <div className="flex-shrink-0 flex items-center justify-between
                            px-4 py-2 border-t border-border-dark
                            bg-bg-elevated/40">
              <div className="flex items-center gap-3 text-[10px] text-muted/30 font-body">
                {results.length > 0 && (
                  <>
                    <ShortcutHint keys={['↑', '↓']} label="naviga" />
                    <ShortcutHint keys={['↵']} label="apri" />
                  </>
                )}
                <ShortcutHint keys={['Esc']} label="chiudi" />
              </div>
              <span className="text-[10px] text-muted/30 font-body">
                {results.length > 0 ? `${results.length} risultati` : ''}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Singolo risultato ──────────────────────────────────────────────────────────

interface ResultItemProps {
  id:         string
  result:     SearchResult
  query:      string
  isSelected: boolean
  onSelect:   (url: string) => void
}

function ResultItem({ id, result, query, isSelected, onSelect }: ResultItemProps) {
  return (
    <button
      id={id}
      role="option"
      aria-selected={isSelected}
      onClick={() => onSelect(result.url)}
      className={[
        'w-full flex items-center gap-3 px-4 py-2.5 text-left',
        'transition-colors duration-75',
        isSelected
          ? 'bg-gold/10 border-l-2 border-gold pl-[14px]'
          : 'border-l-2 border-transparent hover:bg-bg-elevated',
      ].join(' ')}
    >
      <span className="text-sm flex-shrink-0 w-5 text-center">
        {TYPE_ICONS[result.type]}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-body text-sm leading-tight truncate">
          <HighlightText text={result.title} query={query} />
        </p>
        {result.subtitle && (
          <p className="text-muted/50 text-[11px] truncate mt-0.5">
            {result.subtitle}
          </p>
        )}
      </div>
      <span className={`text-xs flex-shrink-0 transition-colors ${
        isSelected ? 'text-gold' : 'text-muted/20'
      }`}>›</span>
    </button>
  )
}

// ── Evidenziazione del testo trovato ──────────────────────────────────────────

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <span className="text-parchment">{text}</span>

  const normalize = (s: string) =>
    s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  const idx = normalize(text).indexOf(normalize(query))
  if (idx === -1) return <span className="text-parchment">{text}</span>

  return (
    <span className="text-parchment">
      {text.slice(0, idx)}
      <mark className="bg-gold/25 text-gold rounded-[2px] px-0.5 not-italic font-normal">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </span>
  )
}

// ── Stati vuoti ────────────────────────────────────────────────────────────────

function EmptyPrompt() {
  return (
    <div className="px-4 py-10 text-center space-y-3">
      <div className="text-3xl opacity-20">🔍</div>
      <p className="font-body text-muted/40 text-sm">
        Cerca nel mondo di Aeryndor
      </p>
      <p className="font-body text-muted/25 text-xs">
        Città · Personaggi · Lore · Contenuti extra
      </p>
    </div>
  )
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="px-4 py-10 text-center space-y-2">
      <div className="text-3xl opacity-20">✦</div>
      <p className="font-body text-muted/50 text-sm">
        Nessun risultato per <span className="text-parchment/60">"{query}"</span>
      </p>
    </div>
  )
}

// ── Utility ────────────────────────────────────────────────────────────────────

/** Raggruppa i risultati per tipo mantenendo l'ordine di priorità */
function groupResults(results: SearchResult[]) {
  const order: SearchResultType[] = ['city', 'npc', 'lore', 'extra']
  const map = new Map<SearchResultType, SearchResult[]>()
  for (const r of results) {
    const list = map.get(r.type) ?? []
    list.push(r)
    map.set(r.type, list)
  }
  return order
    .filter(type => map.has(type))
    .map(type => ({ type, items: map.get(type)! }))
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
         stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="5.5" cy="5.5" r="4" />
      <line x1="9" y1="9" x2="13" y2="13" />
    </svg>
  )
}

function ShortcutHint({ keys, label }: { keys: string[]; label: string }) {
  return (
    <span className="flex items-center gap-1">
      {keys.map(k => (
        <kbd key={k}
             className="border border-border-dark rounded px-1 py-0.5 text-[9px] font-mono">
          {k}
        </kbd>
      ))}
      <span>{label}</span>
    </span>
  )
}
