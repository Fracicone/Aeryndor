/**
 * Componente riutilizzabile per contenuti testuali estratti da docx.
 * Preprocessa il testo (label:valore, ALL_CAPS, liste) in markdown strutturato,
 * poi lo renderizza con gerarchia visiva coerente al tema fantasy di Aeryndor.
 */

import ReactMarkdown from 'react-markdown'
import remarkGfm    from 'remark-gfm'
import type { Components } from 'react-markdown'
import { formatDocxText } from '@/utils/helpers'

// ── Mappe emoji ───────────────────────────────────────────────────────────────

// Emoji per le ETICHETTE (city, NPC, extra)
const LABEL_EMOJI: Array<[RegExp, string]> = [
  [/soprannom/i,                        '🏷️'],
  [/fondator|regnant/i,                 '👑'],
  [/motto/i,                            '📜'],
  [/personaggi\s*chiave|personaggi\s*import/i, '⚔️'],
  [/punti\s*di\s*interesse/i,           '📍'],
  [/taverne/i,                          '🍺'],
  [/culti|accadem|fazioni/i,            '🏛️'],
  [/difese|milizia/i,                   '🛡️'],
  [/posizion|geografia/i,               '🌍'],
  [/storia\b/i,                         '📖'],
  [/religion/i,                         '🕯️'],
  [/commercio|economia/i,               '💰'],
  [/cultura|tradizion/i,                '🎭'],
  [/pericoli|minacce/i,                 '⚠️'],
  // NPC-specific
  [/razza/i,                            '🧬'],
  [/età|anni\s*apparente/i,             '⌛'],
  [/ruolo|funzione|professione/i,       '📋'],
  [/carattere|personalità|indole/i,     '🎭'],
  [/aspetto|apparenza|fisico/i,         '👁️'],
  [/abilità|capacità|poteri/i,          '✨'],
  [/segreti|segreto/i,                  '🔮'],
  [/obiettivi|scopi|desideri/i,         '🎯'],
  [/alleanze|relazioni|nemici/i,        '🤝'],
  [/gruppo\b|fazione\b/i,               '🏛️'],
]

// Emoji per gli HEADING ALL_CAPS (lore articles)
const HEADING_EMOJI: Array<[RegExp, string]> = [
  [/\b(battaglia|combattimento|guerra|scontro|duello)\b/i,   '⚔️'],
  [/\b(città|luogo|palazzo|torre|castello|dungeon)\b/i,      '🏰'],
  [/\b(personagg|eroe|re |regina|mago|sacerdote)\b/i,        '👤'],
  [/\b(magia|incantesimo|arcano|profezia|runa)\b/i,          '✨'],
  [/\b(morte|caduta|fine|distruzione|sacrificio)\b/i,        '💀'],
  [/\b(dio|dea|tempio|culto|preghiera|religione)\b/i,        '🕯️'],
  [/\b(storia|origini|fondazione|leggenda|era|epoca)\b/i,    '📖'],
  [/\b(distanza|viaggio|rotta|continente|spostament)\b/i,    '🗺️'],
  [/\b(calend|stagione|mese\b|decimana)\b/i,                 '📅'],
]

function getLabelEmoji(label: string): string {
  for (const [re, emoji] of LABEL_EMOJI) if (re.test(label)) return emoji + '\u00a0'
  return '◆\u00a0'
}

function getHeadingEmoji(text: string): string {
  for (const [re, emoji] of HEADING_EMOJI) if (re.test(text)) return emoji + ' '
  return ''
}

function childrenToText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(childrenToText).join('')
  return ''
}

// ── Preprocessore docx → markdown ────────────────────────────────────────────

type BlockKind =
  | { k: 'caps';   text: string }
  | { k: 'label-inline'; label: string; value: string }
  | { k: 'label-block';  label: string }
  | { k: 'quote';  text: string }
  | { k: 'text';   text: string }

const LABEL_BLOCK_RE  = /^[A-ZÀ-Üa-zà-ü][^:\n]{1,70}:\s*$/
const LABEL_INLINE_RE = /^([A-ZÀ-Üa-zà-ü][^:\n"«]{1,60}?):\s+(.+)$/
const CAPS_RE         = /^[^a-z«"']{4,120}$/  // nessuna minuscola, non troppo corta

function classify(raw: string): BlockKind {
  const t = raw.trim()
  // ALL_CAPS heading
  if (CAPS_RE.test(t) && /[A-Z]{2}/.test(t) && !t.endsWith(':'))
    return { k: 'caps', text: t }
  // Standalone label
  if (LABEL_BLOCK_RE.test(t))
    return { k: 'label-block', label: t.replace(/:\s*$/, '').trim() }
  // Inline label: valore (non inizia con virgolette)
  const m = t.match(LABEL_INLINE_RE)
  if (m && !t.startsWith('"') && !t.startsWith('\u201c') && !t.startsWith('\u00ab'))
    return { k: 'label-inline', label: m[1].trim(), value: m[2].trim() }
  // Citazione / motto
  if (t.startsWith('"') || t.startsWith('\u201c') || t.startsWith('\u00ab'))
    return { k: 'quote', text: t }
  return { k: 'text', text: t }
}

function isLabelOrCaps(b: BlockKind) {
  return b.k === 'label-block' || b.k === 'label-inline' || b.k === 'caps'
}

function renderValue(v: string): string {
  if (v.startsWith('"') || v.startsWith('\u201c') || v.startsWith('\u00ab')) return `> ${v}`
  return v
}

function docxToMarkdown(text: string): string {
  const blocks = formatDocxText(text)
    .split(/\n\n+/)
    .map(b => b.trim())
    .filter(Boolean)
    .map(classify)

  const out: string[] = []
  let firstSection = true

  let i = 0
  while (i < blocks.length) {
    const b = blocks[i]

    if (b.k === 'caps') {
      const cap = b.text.split(/\s+/)
        .map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ')
      const emoji = getHeadingEmoji(cap)
      if (!firstSection) out.push('', '---', '')
      out.push('', `## ${emoji}${cap}`, '')
      firstSection = false
      i++; continue
    }

    if (b.k === 'label-inline') {
      const emoji = getLabelEmoji(b.label)
      out.push('', `### ${emoji}${b.label}`, '')
      out.push(renderValue(b.value), '')
      firstSection = false
      i++; continue
    }

    if (b.k === 'label-block') {
      const emoji = getLabelEmoji(b.label)
      out.push('', `### ${emoji}${b.label}`, '')
      firstSection = false
      i++
      // Raccoglie tutti i blocchi valore fino alla prossima etichetta/heading
      const items: string[] = []
      while (i < blocks.length && !isLabelOrCaps(blocks[i])) {
        const v = blocks[i]
        if (v.k === 'text' || v.k === 'quote') items.push(v.text)
        i++
      }
      if (items.length === 0) {
        // nessun valore
      } else if (items.length === 1) {
        out.push(renderValue(items[0]), '')
      } else {
        for (const item of items) {
          out.push(item.startsWith('"') || item.startsWith('\u201c')
            ? `> ${item}` : `- ${item}`)
        }
        out.push('')
      }
      continue
    }

    if (b.k === 'quote') {
      out.push(`> ${b.text}`, '')
      i++; continue
    }

    // Testo normale
    out.push(b.text, '')
    i++
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

// ── Componenti styled ─────────────────────────────────────────────────────────

const MD: Components = {
  // Titoli sezione lore (da ALL_CAPS → ##)
  h2: ({ children }) => {
    const t = childrenToText(children)
    return (
      <h2 className="font-display text-xl text-gold tracking-wide
                     mt-2 mb-2 pb-2 border-b border-gold/25">
        {getHeadingEmoji(t)}{children}
      </h2>
    )
  },
  // Etichette città / NPC (da Label: → ###)
  h3: ({ children }) => (
    <h3 className="font-display text-[1.1rem] text-gold tracking-wide
                   mt-8 mb-1.5 first:mt-0 leading-snug">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-display text-[0.95rem] text-gold/70 tracking-widest
                   uppercase mt-5 mb-1 first:mt-0">
      {children}
    </h4>
  ),
  // Paragrafi valore
  p: ({ children }) => (
    <p className="font-body text-[1rem] text-parchment leading-relaxed">
      {children}
    </p>
  ),
  // Motti e citazioni
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-gold/50 pl-4 py-0.5 my-1
                           [&>p]:italic [&>p]:text-[#d4c5a0] [&>p]:text-[1rem]
                           [&>p]:font-body [&>p]:leading-relaxed">
      {children}
    </blockquote>
  ),
  // Separatori tra sezioni lore
  hr: () => (
    <div className="flex items-center gap-3 my-7">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-gold/25" />
      <span className="text-gold/40 text-base">⚜️</span>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-gold/25" />
    </div>
  ),
  // Liste (elenchi di taverne, NPC, fazioni…)
  ul: ({ children }) => <ul className="space-y-1.5 my-1">{children}</ul>,
  ol: ({ children }) => (
    <ol className="space-y-1.5 my-1 pl-5 list-decimal marker:text-gold/50">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="font-body text-[1rem] text-parchment/90 leading-relaxed relative pl-4">
      <span className="absolute left-0 top-[0.1em] text-gold/60 text-xs" aria-hidden>›</span>
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-parchment">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-parchment/75">{children}</em>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-4">
      <table className="w-full border-collapse text-sm font-body">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="border-b border-gold/20">{children}</thead>,
  th: ({ children }) => (
    <th className="font-display text-gold/70 text-left p-2 text-xs tracking-wide uppercase">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-border-dark/40 p-2 text-parchment/80 align-top">{children}</td>
  ),
  code: ({ children }) => (
    <code className="font-mono text-xs bg-bg-elevated px-1.5 py-0.5
                     rounded text-gold/80 border border-border-dark">
      {children}
    </code>
  ),
  a: ({ children, href }) => (
    <a href={href}
       className="text-gold hover:text-gold-light underline decoration-gold/30
                  transition-colors duration-150">
      {children}
    </a>
  ),
}

// ── Export ────────────────────────────────────────────────────────────────────

interface MarkdownContentProps {
  content:    string
  className?: string
}

export function MarkdownContent({ content, className = '' }: MarkdownContentProps) {
  const md = docxToMarkdown(content)
  return (
    <div className={`space-y-0 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
        {md}
      </ReactMarkdown>
    </div>
  )
}

// ── ContentDisplay ────────────────────────────────────────────────────────────
// Renderizza HTML (da RichTextEditor) o markdown (contenuti importati da docx).

export function ContentDisplay({ content, className = '' }: MarkdownContentProps) {
  if (/^\s*</.test(content)) {
    return (
      <div
        className={`rte-content-view font-body text-parchment text-base leading-relaxed ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    )
  }
  return <MarkdownContent content={content} className={className} />
}
