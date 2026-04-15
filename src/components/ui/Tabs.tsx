/**
 * Componente Tabs con stile fantasy/dorato.
 */

interface Tab {
  id:    string
  label: string
  icon?: string
}

interface TabsProps {
  tabs:      Tab[]
  active:    string
  onChange:  (id: string) => void
  className?: string
}

export function Tabs({ tabs, active, onChange, className = '' }: TabsProps) {
  return (
    <div
      role="tablist"
      className={`flex border-b border-border-dark ${className}`}
    >
      {tabs.map(tab => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={tab.id === active}
          onClick={() => onChange(tab.id)}
          className={[
            'flex items-center gap-1.5 px-4 py-2.5 font-display text-xs tracking-widest uppercase',
            'border-b-2 transition-all duration-150 -mb-px',
            tab.id === active
              ? 'border-gold text-gold'
              : 'border-transparent text-muted/60 hover:text-parchment hover:border-border-dark',
          ].join(' ')}
        >
          {tab.icon && <span>{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
    </div>
  )
}
