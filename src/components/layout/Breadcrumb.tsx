/**
 * Componente Breadcrumb per la navigazione gerarchica.
 * Es: Mondo → Drift → Azza (regina drift)
 */

import { Link } from 'react-router-dom'

export interface BreadcrumbItem {
  label: string
  to?:   string // se assente, è l'elemento corrente (non linkato)
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm font-body">
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={index} className="flex items-center gap-1.5">
            {/* Separatore (non prima del primo elemento) */}
            {index > 0 && (
              <span className="text-muted/40 text-xs select-none">›</span>
            )}

            {/* Link o testo corrente */}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-muted hover:text-gold transition-colors duration-150
                           tracking-wide truncate max-w-[120px]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={isLast
                  ? 'text-parchment/90 font-semibold tracking-wide truncate max-w-[200px]'
                  : 'text-muted tracking-wide'
                }
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
