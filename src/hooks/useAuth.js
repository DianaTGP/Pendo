// Hook de autenticación con Supabase
// Maneja: login, registro, logout, Google OAuth y estado de sesión
import { useState, useEffect, useContext, createContext } from 'react'
import { supabase } from '../lib/supabaseClient'

// Contexto de autenticación para toda la app
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let isMounted = true

        // Obtener sesión inicial al montar
        supabase.auth.getSession()
            .then(({ data: { session } }) => {
                if (isMounted) {
                    setSession(session)
                    setUser(session?.user ?? null)
                    setLoading(false)
                }
            })
            .catch((error) => {
                console.error('Error fetching session:', error)
                if (isMounted) {
                    setSession(null)
                    setUser(null)
                    setLoading(false)
                }
            })

        // Escuchar cambios de autenticación (login, logout, refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                if (!isMounted) return

                setSession(session)
                setUser(session?.user ?? null)
                setLoading(false)

                // Al registrarse (SIGNED_IN sin sesión previa), inicializar filas de usuario
                if (_event === 'SIGNED_IN' && session?.user) {
                    await initializeUserData(session.user.id)
                }
            }
        )

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    // Inicializar user_stats y user_preferences con valores por defecto
    async function initializeUserData(userId) {
        // upsert para no duplicar si ya existen
        await supabase.from('user_stats').upsert(
            { user_id: userId, total_xp: 0, level: 1, streak_days: 0, total_completed: 0, badges: [] },
            { onConflict: 'user_id', ignoreDuplicates: true }
        )
        await supabase.from('user_preferences').upsert(
            { user_id: userId, theme: 'dark', accent: 'violet', email_notif: true, push_notif: true },
            { onConflict: 'user_id', ignoreDuplicates: true }
        )
    }

    // Registro con correo y contraseña
    async function signUp(email, password, name) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: name } },
        })
        if (error) throw error
        return data
    }

    // Login con correo y contraseña
    async function signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        return data
    }

    // Login con Google OAuth (reutiliza token para Calendar API)
    async function signInWithGoogle() {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                // Solicitar scopes de Google Calendar para sincronización
                scopes: 'https://www.googleapis.com/auth/calendar.events',
                redirectTo: window.location.origin,
                queryParams: {
                    access_type: 'offline',
                    prompt: 'consent',
                },
            },
        })
        if (error) throw error
        return data
    }

    // Cerrar sesión
    async function signOut() {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
    }

    const value = {
        user,
        session,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook para consumir el contexto de autenticación
export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider')
    }
    return context
}
