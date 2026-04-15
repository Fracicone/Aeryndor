/**
 * Pagina Admin — pannello di stato e roadmap per la futura modalità editing.
 * Mostra: stats correnti, stato repository, feature in arrivo (Supabase).
 */

import { Link }            from 'react-router-dom'
import { Breadcrumb }      from '@/components/layout/Breadcrumb'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useWorldStore }   from '@/stores/world-store'

// ── Tipi interni ───────────────────────────────────────────────────────────────

type StatusLevel = 'done' | 'wip' | 'planned'

interface FeatureItem {
  label:       string
  status:      StatusLevel
  description: string
}

interface RepoMethod {
  name:        string
  implemented: boolean
  note?:       string
}

// ── Dati statici ───────────────────────────────────────────────────────────────

const FEATURES: FeatureItem[] = [
  {
    label:       'Lettura dati JSON',
    status:      'done',
    description: 'Città, NPC, lore e contenuti extra caricati da world-data.json statico.',
  },
  {
    label:       'Mappe interattive',
    status:      'done',
    description: 'Mappa del continente Leaflet CRS.Simple + mappe singole città.',
  },
  {
    label:       'Ricerca globale',
    status:      'done',
    description: 'Full-text con highlight, navigazione tastiera ↑↓ Enter.',
  },
  {
    label:       'Supabase integration',
    status:      'planned',
    description: 'Backend real-time per persistenza. Richiede configurazione progetto Supabase.',
  },
  {
    label:       'Aggiunta / modifica città',
    status:      'planned',
    description: 'Form CRUD: nome, descrizione, pin mappa, immagine copertina.',
  },
  {
    label:       'Aggiunta / modifica NPC',
    status:      'planned',
    description: 'Upload ritratto, assegnazione città e gruppo, testo scheda personaggio.',
  },
  {
    label:       'Editor articoli lore',
    status:      'planned',
    description: 'Rich text editor con preview, assegnazione categoria, ordinamento.',
  },
  {
    label:       'Autenticazione DM',
    status:      'planned',
    description: 'Login con Supabase Auth — solo il DM accede alla modalità editing.',
  },
]

const REPO_METHODS: RepoMethod[] = [
  { name: 'cityRepo.getAll()',         implemented: true  },
  { name: 'cityRepo.getById()',        implemented: true  },
  { name: 'cityRepo.create()',         implemented: false, note: 'TODO Supabase' },
  { name: 'cityRepo.update()',         implemented: false, note: 'TODO Supabase' },
  { name: 'cityRepo.delete()',         implemented: false, note: 'TODO Supabase' },
  { name: 'npcRepo.getAll()',          implemented: true  },
  { name: 'npcRepo.getByCityId()',     implemented: true  },
  { name: 'npcRepo.getById()',         implemented: true  },
  { name: 'npcRepo.create()',          implemented: false, note: 'TODO Supabase' },
  { name: 'npcRepo.update()',          implemented: false, note: 'TODO Supabase' },
  { name: 'loreRepo.getAll()',         implemented: true  },
  { name: 'loreRepo.getByCategory()',  implemented: true  },
  { name: 'loreRepo.getById()',        implemented: true  },
  { name: 'loreRepo.create()',         implemented: false, note: 'TODO Supabase' },
  { name: 'loreRepo.update()',         implemented: false, note: 'TODO Supabase' },
]

// ── Costanti colori per status ─────────────────────────────────────────────────

const STATUS_META: Record<StatusLevel, { label: string; color: string; dot: string }> = {
  done:    { label: 'Completato', color: 'text-emerald-400',   dot: 'bg-emerald-400'  },
  wip:     { label: 'In corso',   color: 'text-amber-400',     dot: 'bg-amber-400'    },
  planned: { label: 'Pianificato', color: 'text-muted/60',     dot: 'bg-muted/30'     },
}

// ── Componente principale ─────────────────────────────────────────────────────

export function AdminPage() {
  useDocumentTitle('Admin')

  const { cities, npcs, loreArticles, extraContent } = useWorldStore()

  const doneCount    = FEATURES.filter(f => f.status === 'done').length
  const plannedCount = FEATURES.filter(f => f.status === 'planned').length
  const implCount    = REPO_METHODS.filter(m => m.implemented).length

  return (
    <div className="p-6 max-w-4xl animate-page">
      <Breadcrumb items={[{ label: 'Mondo', to: '/' }, { label: 'Admin' }]} />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="mt-6 mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-gold/50 text-xl">⚙</span>
          <h1 className="font-display text-3xl text-gold tracking-wide">
            Pannello di Amministrazione
          </h1>
        </div>
        <p className="font-body text-muted text-sm ml-8">
          Stato del progetto, roadmap funzionalità e architettura repository.
        </p>
      </div>

      {/* ── Statistiche mondo ────────────────────────────────────────────────── */}
      <Section title="Dati del Mondo" icon="🌍">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard value={cities.length}       label="Città"          icon="🏰" />
          <StatCard value={npcs.length}         label="Personaggi"     icon="👤" />
          <StatCard value={loreArticles.length} label="Articoli Lore"  icon="📜" />
          <StatCard value={extraContent.length} label="Extra Content"  icon="🗃" />
        </div>
      </Section>

      {/* ── Avanzamento progetto ─────────────────────────────────────────────── */}
      <Section title="Avanzamento Progetto" icon="📋">
        {/* Barra progresso */}
        <div className="mb-5">
          <div className="flex justify-between mb-1.5">
            <span className="font-body text-xs text-muted">
              {doneCount} / {FEATURES.length} funzionalità completate
            </span>
            <span className="font-mono text-xs text-gold/60">
              {Math.round((doneCount / FEATURES.length) * 100)}%
            </span>
          </div>
          <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold/60 to-gold rounded-full
                         transition-all duration-700"
              style={{ width: `${(doneCount / FEATURES.length) * 100}%` }}
            />
          </div>
          <p className="font-body text-xs text-muted/40 mt-1">
            {plannedCount} funzionalità pianificate (richiedono Supabase)
          </p>
        </div>

        {/* Lista feature */}
        <div className="space-y-2">
          {FEATURES.map(f => (
            <FeatureRow key={f.label} feature={f} />
          ))}
        </div>
      </Section>

      {/* ── Repository status ────────────────────────────────────────────────── */}
      <Section title="Stato Repository" icon="🗄">
        <p className="font-body text-xs text-muted mb-3">
          {implCount} / {REPO_METHODS.length} metodi implementati · Architettura:{' '}
          <code className="font-mono text-gold/60 bg-bg-elevated px-1 rounded-sm">
            IWorldRepository
          </code>{' '}
          → JSON (ora) → Supabase (futuro)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {REPO_METHODS.map(m => (
            <RepoMethodRow key={m.name} method={m} />
          ))}
        </div>
      </Section>

      {/* ── Stack tecnico ────────────────────────────────────────────────────── */}
      <Section title="Stack Tecnico" icon="⚗">
        <div className="flex flex-wrap gap-2">
          {[
            'Vite 6', 'React 18', 'TypeScript 5', 'Tailwind CSS 3',
            'React Router v6', 'Zustand', 'Leaflet / react-leaflet',
            'mammoth', 'tsx', 'React.lazy + Suspense',
          ].map(tech => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-sm border border-border-dark
                         font-mono text-[11px] text-parchment/50
                         bg-bg-elevated hover:text-gold/70 hover:border-gold/20
                         transition-colors duration-150"
            >
              {tech}
            </span>
          ))}
        </div>
      </Section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <div className="mt-10 pt-6 border-t border-border-dark flex items-center
                      justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-body text-sm
                     text-muted hover:text-gold transition-colors duration-150"
        >
          <span className="text-xs">←</span>
          <span>Torna alla mappa</span>
        </Link>
        <p className="font-mono text-[10px] text-muted/25 tracking-widest uppercase">
          Aeryndor World Explorer · v0.10
        </p>
      </div>
    </div>
  )
}

// ── Sezione generica ──────────────────────────────────────────────────────────

function Section({
  title, icon, children,
}: {
  title: string; icon: string; children: React.ReactNode
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base opacity-60">{icon}</span>
        <h2 className="font-display text-sm tracking-widest uppercase text-gold/70">
          {title}
        </h2>
        <div className="flex-1 h-px bg-border-dark ml-2" />
      </div>
      {children}
    </div>
  )
}

// ── Card statistica ───────────────────────────────────────────────────────────

function StatCard({ value, label, icon }: { value: number; label: string; icon: string }) {
  return (
    <div className="card p-4 text-center hover:border-gold/20 transition-colors duration-200">
      <div className="text-2xl mb-1 opacity-60">{icon}</div>
      <div className="font-display text-2xl text-gold">{value}</div>
      <div className="font-body text-xs text-muted mt-0.5">{label}</div>
    </div>
  )
}

// ── Riga feature ──────────────────────────────────────────────────────────────

function FeatureRow({ feature }: { feature: FeatureItem }) {
  const meta = STATUS_META[feature.status]
  return (
    <div className="flex items-start gap-3 px-3 py-2.5 rounded-sm
                    hover:bg-bg-elevated/50 transition-colors duration-150 group">
      {/* Dot */}
      <div className="flex-shrink-0 mt-1.5">
        <div className={`w-2 h-2 rounded-full ${meta.dot}`} />
      </div>
      {/* Testo */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm text-parchment/80 group-hover:text-parchment
                           transition-colors duration-150">
            {feature.label}
          </span>
          <span className={`font-body text-[10px] ${meta.color} tracking-wide`}>
            {meta.label}
          </span>
        </div>
        <p className="font-body text-xs text-muted/50 mt-0.5 leading-relaxed">
          {feature.description}
        </p>
      </div>
    </div>
  )
}

// ── Riga metodo repository ────────────────────────────────────────────────────

function RepoMethodRow({ method }: { method: RepoMethod }) {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-sm
                    hover:bg-bg-elevated/50 transition-colors duration-150">
      <span className={`text-xs flex-shrink-0 ${
        method.implemented ? 'text-emerald-400' : 'text-muted/30'
      }`}>
        {method.implemented ? '✓' : '○'}
      </span>
      <code className={`font-mono text-[11px] flex-1 ${
        method.implemented ? 'text-parchment/60' : 'text-muted/40'
      }`}>
        {method.name}
      </code>
      {method.note && (
        <span className="font-mono text-[9px] text-muted/30 tracking-wide">
          {method.note}
        </span>
      )}
    </div>
  )
}
