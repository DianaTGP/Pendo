// Hook para gestión de tema (dark/light) y color de acento
// Sincroniza con user_preferences en Supabase y clase CSS en <html>
import { useState, useEffect, useContext, createContext } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'

const ThemeContext = createContext(null)

const ACCENT_VARS = {
    violet: '#7C3AED',
    cyan: '#06B6D4',
    orange: '#F97316',
    rose: '#EC4899',
}

export function ThemeProvider({ children }) {
    const { user } = useAuth()
    const [theme, setThemeState] = useState('dark')
    const [accent, setAccentState] = useState('violet')

    // Cargar preferencias desde localStorage (evita parpadeo) y luego de Supabase
    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('pendo_preferences') || '{}')
            if (stored.theme) applyTheme(stored.theme)
            if (stored.accent) applyAccent(stored.accent)
        } catch (e) { }
    }, [])

    // Sincronizar con Supabase cuando el usuario inicia sesión
    useEffect(() => {
        if (!user) return
        supabase
            .from('user_preferences')
            .select('theme, accent')
            .eq('user_id', user.id)
            .single()
            .then(({ data }) => {
                if (data) {
                    setThemeState(data.theme || 'dark')
                    setAccentState(data.accent || 'violet')
                    applyTheme(data.theme || 'dark')
                    applyAccent(data.accent || 'violet')
                    // Persistir en localStorage para carga rápida siguiente vez
                    localStorage.setItem('pendo_preferences', JSON.stringify(data))
                }
            })
    }, [user])

    // Aplicar clase dark en <html> y guardar
    function applyTheme(t) {
        setThemeState(t)
        if (t === 'dark') {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }

    // Aplicar data-accent en <html> (usado por variables CSS)
    function applyAccent(a) {
        setAccentState(a)
        document.documentElement.setAttribute('data-accent', a)
    }

    // Cambiar tema y persistir en Supabase + localStorage
    async function setTheme(t) {
        applyTheme(t)
        const prefs = { theme: t, accent }
        localStorage.setItem('pendo_preferences', JSON.stringify(prefs))
        if (user) {
            await supabase
                .from('user_preferences')
                .upsert({ user_id: user.id, theme: t, accent }, { onConflict: 'user_id' })
        }
    }

    // Cambiar acento y persistir
    async function setAccent(a) {
        applyAccent(a)
        const prefs = { theme, accent: a }
        localStorage.setItem('pendo_preferences', JSON.stringify(prefs))
        if (user) {
            await supabase
                .from('user_preferences')
                .upsert({ user_id: user.id, theme, accent: a }, { onConflict: 'user_id' })
        }
    }

    return (
        <ThemeContext.Provider value={{ theme, accent, setTheme, setAccent, ACCENT_VARS }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const ctx = useContext(ThemeContext)
    if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider')
    return ctx
}
