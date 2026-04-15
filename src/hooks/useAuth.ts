/**
 * Hook per la gestione dell'autenticazione Supabase.
 * Espone: user, isAuthenticated, loading, login(), logout()
 */

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface AuthState {
  user:            User | null
  isAuthenticated: boolean
  loading:         boolean
  login:           (email: string, password: string) => Promise<string | null>
  logout:          () => Promise<void>
}

export function useAuth(): AuthState {
  const [user,    setUser]    = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Recupera la sessione corrente al mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Ascolta i cambiamenti di stato auth (login, logout, refresh token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function login(email: string, password: string): Promise<string | null> {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? error.message : null
  }

  async function logout(): Promise<void> {
    await supabase.auth.signOut()
  }

  return {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
  }
}
