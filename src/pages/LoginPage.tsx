/**
 * Pagina di login admin.
 * Accessibile solo agli utenti non autenticati — redirect alla home se già loggati.
 * Non è presente la registrazione: l'account si crea solo dalla dashboard Supabase.
 */

import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function LoginPage() {
  const { isAuthenticated, loading, login } = useAuth()
  const navigate = useNavigate()

  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [error,      setError]      = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Se già autenticato, torna alla home
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, loading, navigate])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const errorMsg = await login(email, password)
    if (errorMsg) {
      setError('Credenziali non valide. Riprova.')
      setSubmitting(false)
    } else {
      navigate('/', { replace: true })
    }
  }

  // Attende il check sessione prima di rendere il form
  if (loading) return null

  return (
    <div className="min-h-screen bg-bg-deep flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex items-center gap-2 mb-3 justify-center">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-gold/40" />
            <span className="text-gold/60 text-[10px]">✦</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-gold/40" />
          </div>
          <h1 className="font-display text-3xl tracking-[0.3em] text-gold">AERYNDOR</h1>
          <p className="font-body text-xs text-muted tracking-[0.15em] mt-1">World Explorer</p>
          <div className="flex items-center gap-2 mt-3 justify-center">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-gold/40" />
            <span className="text-gold/60 text-[10px]">✦</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-gold/40" />
          </div>
        </div>

        {/* Card form */}
        <div className="bg-bg-card border border-border-dark p-8 rounded-sm
                        shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
          <h2 className="font-display text-lg text-parchment tracking-wide text-center mb-6">
            Accesso Admin
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block font-body text-xs text-muted/70
                                tracking-widest uppercase mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full bg-bg-elevated border border-border-dark rounded-sm
                           px-3 py-2.5 font-body text-sm text-parchment
                           focus:outline-none focus:border-gold/50
                           transition-colors duration-150 placeholder:text-muted/30"
                placeholder="admin@aeryndor.com"
              />
            </div>

            <div>
              <label className="block font-body text-xs text-muted/70
                                tracking-widest uppercase mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full bg-bg-elevated border border-border-dark rounded-sm
                           px-3 py-2.5 font-body text-sm text-parchment
                           focus:outline-none focus:border-gold/50
                           transition-colors duration-150 placeholder:text-muted/30"
                placeholder="••••••••"
              />
            </div>

            {/* Messaggio di errore */}
            {error && (
              <p className="font-body text-sm text-crimson-light text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 font-display tracking-[0.2em] text-sm
                         bg-gold/10 border border-gold/30 text-gold
                         hover:bg-gold/20 hover:border-gold/50
                         disabled:opacity-40 disabled:cursor-not-allowed
                         transition-all duration-150 rounded-sm mt-2"
            >
              {submitting ? 'Accesso in corso…' : 'Accedi'}
            </button>
          </form>
        </div>

        <p className="text-center font-body text-xs text-muted/30 mt-6">
          L'account si crea solo dalla dashboard Supabase.
        </p>
      </div>
    </div>
  )
}
