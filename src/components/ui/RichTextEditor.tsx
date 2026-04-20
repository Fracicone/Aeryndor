/**
 * Editor rich text riutilizzabile basato su Tiptap.
 * Toolbar: formattazione, titoli, allineamento, liste, link, colori, emoji, cronologia.
 */

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit                    from '@tiptap/starter-kit'
import UnderlineExt                  from '@tiptap/extension-underline'
import { TextStyle as TextStyleExt } from '@tiptap/extension-text-style'
import { Color }                     from '@tiptap/extension-color'
import TextAlign                     from '@tiptap/extension-text-align'
import Placeholder                   from '@tiptap/extension-placeholder'
import LinkExt                       from '@tiptap/extension-link'
import { useState, useEffect, useRef, useCallback } from 'react'
import EmojiPicker                   from 'emoji-picker-react'
import type { EmojiClickData }       from 'emoji-picker-react'

// ── Helper ────────────────────────────────────────────────────────────────────

function toEditorHtml(content: string): string {
  if (!content) return ''
  if (/^\s*</.test(content)) return content
  // Plain text / markdown: wrap paragraphs in <p> for Tiptap
  return content
    .split(/\n\n+/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
}

// ── Costanti ──────────────────────────────────────────────────────────────────

const COLORS = [
  '#e8dcc8', '#c9a84c', '#d4c5a0', '#ffffff',
  '#aaaaaa', '#8b2500', '#cc6633', '#ff9966',
  '#4488cc', '#66aaff', '#44aa77', '#66ddaa',
]

// ── Componente pulsante toolbar ───────────────────────────────────────────────

interface BtnProps {
  active?:   boolean
  onClick:   () => void
  title:     string
  children:  React.ReactNode
  danger?:   boolean
}

function TBtn({ active, onClick, title, children, danger }: BtnProps) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick() }}
      className={[
        'w-7 h-7 rounded-sm flex items-center justify-center text-xs transition-colors',
        active
          ? 'bg-gold/30 text-gold border border-gold/40'
          : danger
            ? 'text-crimson/70 hover:text-crimson hover:bg-crimson/10'
            : 'text-parchment/50 hover:text-parchment hover:bg-white/5',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function Sep() {
  return <div className="w-px h-5 bg-gold/15 mx-0.5" />
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  content:     string
  onChange:    (html: string) => void
  placeholder?: string
  minHeight?:  number
}

// ── Componente principale ─────────────────────────────────────────────────────

export function RichTextEditor({ content, onChange, placeholder, minHeight = 200 }: Props) {
  const [showColors,  setShowColors]  = useState(false)
  const [showEmoji,   setShowEmoji]   = useState(false)
  const [showLink,    setShowLink]    = useState(false)
  const [linkUrl,     setLinkUrl]     = useState('')
  const colorRef = useRef<HTMLDivElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExt,
      TextStyleExt,
      Color,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: placeholder ?? 'Scrivi qui…' }),
      LinkExt.configure({ openOnClick: false }),
    ],
    content: toEditorHtml(content || ''),
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  // Sincronizza contenuto esterno (riapertura modale)
  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    const incoming = content || ''
    const converted = toEditorHtml(incoming)
    if (editor.getHTML() !== converted) {
      editor.commands.setContent(converted)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content])

  // Chiudi popover cliccando fuori
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (colorRef.current && !colorRef.current.contains(e.target as Node)) setShowColors(false)
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) setShowEmoji(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const setLink = useCallback(() => {
    if (!editor) return
    if (!linkUrl.trim()) { editor.chain().focus().unsetLink().run(); setShowLink(false); return }
    editor.chain().focus().setLink({ href: linkUrl.trim() }).run()
    setShowLink(false)
    setLinkUrl('')
  }, [editor, linkUrl])

  const insertEmoji = useCallback((data: EmojiClickData) => {
    editor?.chain().focus().insertContent(data.emoji).run()
    setShowEmoji(false)
  }, [editor])

  if (!editor) return null

  const isH = (l: 1 | 2 | 3) => editor.isActive('heading', { level: l })

  return (
    <div className="border border-gold/20 rounded-sm bg-bg-deep overflow-hidden focus-within:border-gold/50 transition-colors">

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gold/15 bg-bg-card">

        {/* Cronologia */}
        <TBtn title="Annulla" onClick={() => editor.chain().focus().undo().run()}>↩</TBtn>
        <TBtn title="Ripeti"  onClick={() => editor.chain().focus().redo().run()}>↪</TBtn>
        <Sep />

        {/* Formattazione testo */}
        <TBtn active={editor.isActive('bold')}          title="Grassetto"      onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></TBtn>
        <TBtn active={editor.isActive('italic')}        title="Corsivo"        onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></TBtn>
        <TBtn active={editor.isActive('underline')}     title="Sottolineato"   onClick={() => editor.chain().focus().toggleUnderline().run()}><u>U</u></TBtn>
        <TBtn active={editor.isActive('strike')}        title="Barrato"        onClick={() => editor.chain().focus().toggleStrike().run()}><s>S</s></TBtn>
        <Sep />

        {/* Titoli */}
        <TBtn active={isH(1)} title="Titolo 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</TBtn>
        <TBtn active={isH(2)} title="Titolo 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</TBtn>
        <TBtn active={isH(3)} title="Titolo 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</TBtn>
        <Sep />

        {/* Allineamento */}
        <TBtn active={editor.isActive({ textAlign: 'left' })}    title="Sinistra" onClick={() => editor.chain().focus().setTextAlign('left').run()}>≡</TBtn>
        <TBtn active={editor.isActive({ textAlign: 'center' })}  title="Centro"   onClick={() => editor.chain().focus().setTextAlign('center').run()}>≡</TBtn>
        <TBtn active={editor.isActive({ textAlign: 'right' })}   title="Destra"   onClick={() => editor.chain().focus().setTextAlign('right').run()}>≡</TBtn>
        <Sep />

        {/* Liste */}
        <TBtn active={editor.isActive('bulletList')}  title="Lista puntata"    onClick={() => editor.chain().focus().toggleBulletList().run()}>•—</TBtn>
        <TBtn active={editor.isActive('orderedList')} title="Lista numerata"   onClick={() => editor.chain().focus().toggleOrderedList().run()}>1.</TBtn>
        <TBtn active={editor.isActive('blockquote')}  title="Citazione"        onClick={() => editor.chain().focus().toggleBlockquote().run()}>❝</TBtn>
        <Sep />

        {/* Link */}
        <div className="relative">
          <TBtn active={editor.isActive('link')} title="Inserisci link" onClick={() => { setLinkUrl(editor.getAttributes('link').href ?? ''); setShowLink(v => !v) }}>
            🔗
          </TBtn>
          {showLink && (
            <div className="absolute top-8 left-0 z-50 bg-bg-card border border-gold/25 rounded-sm p-2 flex gap-1.5 shadow-xl min-w-[220px]">
              <input
                autoFocus
                type="url"
                value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && setLink()}
                placeholder="https://…"
                className="flex-1 bg-bg-deep border border-gold/20 rounded-sm px-2 py-1 text-xs text-parchment focus:outline-none focus:border-gold/50"
              />
              <button type="button" onMouseDown={e => { e.preventDefault(); setLink() }}
                className="px-2 py-1 bg-gold/15 hover:bg-gold/25 border border-gold/35 text-gold text-xs rounded-sm">OK</button>
              <button type="button" onMouseDown={e => { e.preventDefault(); setShowLink(false) }}
                className="px-1 text-parchment/40 hover:text-parchment text-xs">✕</button>
            </div>
          )}
        </div>

        {/* Colore testo */}
        <div ref={colorRef} className="relative">
          <TBtn title="Colore testo" onClick={() => setShowColors(v => !v)}>
            <span className="flex flex-col items-center gap-px leading-none">
              <span className="text-[10px] font-bold text-parchment/70">A</span>
              <span className="w-3 h-1 rounded-sm" style={{ backgroundColor: editor.getAttributes('textStyle').color ?? '#e8dcc8' }} />
            </span>
          </TBtn>
          {showColors && (
            <div className="absolute top-8 left-0 z-50 bg-bg-card border border-gold/25 rounded-sm p-2 shadow-xl">
              <div className="grid grid-cols-4 gap-1">
                {COLORS.map(c => (
                  <button key={c} type="button"
                    onMouseDown={e => { e.preventDefault(); editor.chain().focus().setColor(c).run(); setShowColors(false) }}
                    className="w-6 h-6 rounded-sm border border-white/10 hover:scale-110 transition-transform"
                    style={{ backgroundColor: c }} title={c} />
                ))}
              </div>
              <button type="button"
                onMouseDown={e => { e.preventDefault(); editor.chain().focus().unsetColor().run(); setShowColors(false) }}
                className="mt-1.5 w-full text-[10px] text-parchment/40 hover:text-parchment transition-colors">
                Rimuovi colore
              </button>
            </div>
          )}
        </div>

        {/* Emoji */}
        <div ref={emojiRef} className="relative">
          <TBtn title="Inserisci emoji" onClick={() => setShowEmoji(v => !v)}>😊</TBtn>
          {showEmoji && (
            <div className="absolute top-8 right-0 z-50 shadow-xl" onMouseDown={e => e.preventDefault()}>
              <EmojiPicker onEmojiClick={insertEmoji} theme={'dark' as never} height={350} width={300} />
            </div>
          )}
        </div>

      </div>

      {/* ── Area di scrittura ────────────────────────────────────────────── */}
      <EditorContent
        editor={editor}
        className="rte-content px-3 py-2 text-parchment font-body text-sm"
        style={{ minHeight }}
      />

    </div>
  )
}
