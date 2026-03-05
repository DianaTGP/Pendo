// Hook para integración con Google Calendar API
// Usa el token OAuth de Google obtenido a través de Supabase Auth
import { useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import { createCalendarEvent, deleteCalendarEvent, updateCalendarEvent } from '../lib/googleCalendar'
import toast from 'react-hot-toast'

export function useCalendar() {
    const { session } = useAuth()

    // Obtener token de acceso Google desde la sesión de Supabase
    const getToken = useCallback(() => {
        const token = session?.provider_token
        if (!token) {
            toast.error('Necesitas iniciar sesión con Google para usar Calendar')
        }
        return token
    }, [session])

    /**
     * Sincronizar tarea con Google Calendar
     * Crea el evento y guarda el calendar_event_id en Supabase
     * @param {Object} task - Tarea a sincronizar
     */
    async function syncToCalendar(task) {
        if (!task.due_date) {
            toast.error('La tarea debe tener una fecha límite para sincronizar')
            return
        }
        const token = getToken()
        if (!token) return

        try {
            toast.loading('Sincronizando con Google Calendar...')

            // Crear evento en Google Calendar con recordatorio de 30 min
            const event = await createCalendarEvent(token, task)

            // Guardar el ID del evento en Supabase para referencia futura
            await supabase
                .from('tasks')
                .update({ calendar_event_id: event.id })
                .eq('id', task.id)

            toast.dismiss()
            toast.success('📅 Evento creado en Google Calendar')
            return event.id
        } catch (error) {
            toast.dismiss()
            toast.error(`Error: ${error.message}`)
        }
    }

    /**
     * Eliminar evento de Calendar al eliminar tarea
     * @param {string} eventId - ID del evento de Calendar
     */
    async function removeFromCalendar(eventId) {
        const token = getToken()
        if (!token || !eventId) return
        try {
            await deleteCalendarEvent(token, eventId)
            toast.success('Evento eliminado de Google Calendar')
        } catch (error) {
            toast.error(`Error eliminando evento: ${error.message}`)
        }
    }

    /**
     * Marcar evento como completado en Calendar (actualiza el título con ✅)
     * @param {string} eventId - ID del evento
     * @param {string} taskTitle - Título de la tarea
     */
    async function markEventCompleted(eventId, taskTitle) {
        const token = getToken()
        if (!token || !eventId) return
        try {
            await updateCalendarEvent(token, eventId, {
                summary: `✅ ${taskTitle}`,
            })
        } catch (error) {
            console.error('Error actualizando evento en Calendar:', error)
        }
    }

    return {
        syncToCalendar,
        removeFromCalendar,
        markEventCompleted,
        hasGoogleToken: !!session?.provider_token,
    }
}
