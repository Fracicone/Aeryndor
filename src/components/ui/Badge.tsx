/**
 * Badge per categorie e tag.
 */

interface BadgeProps {
  children:  React.ReactNode
  variant?:  'gold' | 'crimson' | 'muted'
  className?: string
}

export function Badge({ children, variant = 'muted', className = '' }: BadgeProps) {
  const variantClasses = {
    gold:    'bg-gold/10 text-gold border-gold/20',
    crimson: 'bg-crimson/10 text-crimson-light border-crimson/20',
    muted:   'bg-bg-elevated text-muted border-border-dark',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-display
                  tracking-widest uppercase px-2 py-0.5 rounded-sm border
                  ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
