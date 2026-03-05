// Hook de analytics y gamificación
// Calcula estadísticas, gestiona XP, niveles, racha y badges
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import toast from 'react-hot-toast'

// Reglas de XP por prioridad
const XP_RULES = {
    baja: 10,
    media: 20,
    alta: 35,
    bonus_before_due: 15,
    bonus_streak: 5,
}

// Definición de badges desbloqueables
export const BADGES = [
    { id: 'primera_tarea', emoji: '🥇', nombre: 'Primera tarea', descripcion: 'Completar la primera tarea' },
    { id: 'en_racha', emoji: '🔥', nombre: 'En racha', descripcion: '3 días consecutivos con tareas' },
    { id: 'productivo', emoji: '⚡', nombre: 'Productivo', descripcion: '5 tareas completadas en un día' },
    { id: 'sin_vencidos', emoji: '📅', nombre: 'Sin vencidos', descripcion: '0 tareas vencidas por 7 días' },
    { id: 'colaborador', emoji: '🤝', nombre: 'Colaborador', descripcion: 'Compartir una lista con otro usuario' },
    { id: 'perfeccionista', emoji: '🎯', nombre: 'Perfeccionista', descripcion: '10 tareas de alta prioridad completadas' },
]

export function useStats() {
    const { user } = useAuth()
    const userId = user?.id
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)

    // Cargar stats del usuario
    const fetchStats = useCallback(async () => {
        if (!userId) return
        setLoading(true)
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 12000)
        try {
            const { data, error } = await supabase
                .from('user_stats')
                .select('*')
                .eq('user_id', userId)
                .abortSignal(controller.signal)
                .single()

            clearTimeout(timeoutId)

            if (error) {
                console.error('Error cargando stats de usuario:', error)
                setStats(null)
            } else {
                setStats(data)
            }
        } catch (error) {
            console.error('Excepción cargando stats:', error)
            setStats(null)
        } finally {
            setLoading(false)
        }
    }, [userId])

    useEffect(() => {
        fetchStats()
    }, [fetchStats])

    /**
     * Añadir XP al usuario al completar una tarea
     * @param {Object} task - Tarea completada
     */
    async function addXP(task) {
        if (!stats) return

        let xpGanado = XP_RULES[task.priority] || 10

        // Bonus si se completó antes del due_date
        if (task.due_date && new Date(task.due_date) > new Date()) {
            xpGanado += XP_RULES.bonus_before_due
        }

        const nuevoXP = stats.total_xp + xpGanado
        // Cada 100 XP = 1 nivel
        const nuevoNivel = Math.floor(nuevoXP / 100) + 1
        const nuevoTotal = (stats.total_completed || 0) + 1

        // Actualizar racha diaria
        const hoy = new Date().toISOString().split('T')[0]
        const ayer = new Date(Date.now() - 86400000).toISOString().split('T')[0]
        const ultimaActiva = stats.last_active

        let nuevaRacha = stats.streak_days || 0
        let xpStreakBonus = 0

        if (ultimaActiva === ayer) {
            // Continuó la racha
            nuevaRacha += 1
            xpStreakBonus = XP_RULES.bonus_streak
        } else if (ultimaActiva !== hoy) {
            // Reiniciar racha si no fue ayer ni hoy
            nuevaRacha = 1
        }

        const xpFinal = nuevoXP + xpStreakBonus

        const updatedStats = {
            total_xp: xpFinal,
            level: Math.floor(xpFinal / 100) + 1,
            streak_days: nuevaRacha,
            last_active: hoy,
            total_completed: nuevoTotal,
        }

        // Verificar y desbloquear badges
        const badgesActuales = stats.badges || []
        const nuevosBadges = await checkBadges(badgesActuales, { ...stats, ...updatedStats }, task)

        await supabase.from('user_stats').upsert(
            { user_id: userId, ...updatedStats, badges: nuevosBadges },
            { onConflict: 'user_id' }
        )

        setStats((prev) => ({ ...prev, ...updatedStats, badges: nuevosBadges }))
        return xpGanado + xpStreakBonus
    }

    /**
     * Verificar qué badges se deben desbloquear y mostrar toast de celebración
     */
    async function checkBadges(badgesActuales, nuevoStats, task) {
        const nuevos = [...badgesActuales]
        const agregarBadge = (id) => {
            if (!nuevos.includes(id)) {
                nuevos.push(id)
                const badge = BADGES.find((b) => b.id === id)
                if (badge) {
                    // Toast animado de celebración al desbloquear badge
                    toast.success(`${badge.emoji} ¡Badge desbloqueado: ${badge.nombre}!`, {
                        duration: 5000,
                        style: { fontWeight: '600' },
                    })
                }
            }
        }

        // 🥇 Primera tarea
        if (nuevoStats.total_completed >= 1) agregarBadge('primera_tarea')

        // 🔥 En racha (3 días consecutivos)
        if (nuevoStats.streak_days >= 3) agregarBadge('en_racha')

        // ⚡ Productivo: 5 tareas hoy — hay que consultar tareas de hoy
        const hoy = new Date().toISOString().split('T')[0]
        const { count } = await supabase
            .from('tasks')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('completed', true)
            .gte('updated_at', `${hoy}T00:00:00Z`)

        if (count >= 5) agregarBadge('productivo')

        // 🎯 Perfeccionista: 10 tareas de alta prioridad completadas
        const { count: altaCount } = await supabase
            .from('tasks')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('priority', 'alta')
            .eq('completed', true)

        if (altaCount >= 10) agregarBadge('perfeccionista')

        return nuevos
    }

    /**
     * Desbloquear badge de colaborador manualmente
     */
    async function unlockCollaboratorBadge() {
        if (!stats) return
        const badgesActuales = stats.badges || []
        if (badgesActuales.includes('colaborador')) return

        const nuevos = [...badgesActuales, 'colaborador']
        await supabase.from('user_stats').upsert(
            { user_id: userId, badges: nuevos },
            { onConflict: 'user_id' }
        )
        setStats((prev) => ({ ...prev, badges: nuevos }))
        toast.success('🤝 ¡Badge desbloqueado: Colaborador!', { duration: 5000 })
    }

    /**
     * Calcular XP necesario para el próximo nivel
     */
    function xpForNextLevel() {
        if (!stats) return { current: 0, needed: 100, percent: 0 }
        const xpEnNivel = stats.total_xp % 100
        const percent = xpEnNivel
        return { current: xpEnNivel, needed: 100, percent }
    }

    return {
        stats,
        loading,
        fetchStats,
        addXP,
        unlockCollaboratorBadge,
        xpForNextLevel,
        BADGES,
    }
}
