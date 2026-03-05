// Módulo para interactuar con Google Calendar API v3
// Usa el token OAuth de Supabase (Google provider) para autenticar las peticiones

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3'

/**
 * Obtiene el token de acceso de Google desde la sesión de Supabase
 * @param {Object} session - Sesión activa de Supabase
 * @returns {string|null} - Token de acceso o null si no hay sesión Google
 */
export function getGoogleToken(session) {
    return session?.provider_token || null
}

/**
 * Crea un evento en Google Calendar a partir de una tarea
 * @param {string} accessToken - Token OAuth de Google
 * @param {Object} task - Tarea con título, descripción y due_date
 * @returns {Object} - Evento creado con su ID
 */
export async function createCalendarEvent(accessToken, task) {
    const event = {
        summary: task.title,
        description: task.description || '',
        start: {
            dateTime: task.due_date,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
            // Duración predeterminada: 1 hora después del due_date
            dateTime: new Date(new Date(task.due_date).getTime() + 60 * 60 * 1000).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        // Recordatorio automático: 30 minutos antes
        reminders: {
            useDefault: false,
            overrides: [
                { method: 'popup', minutes: 30 },
                { method: 'email', minutes: 30 },
            ],
        },
    }

    const response = await fetch(
        `${CALENDAR_API_BASE}/calendars/primary/events`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(event),
        }
    )

    if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Error al crear evento en Calendar')
    }

    return await response.json()
}

/**
 * Elimina un evento de Google Calendar
 * @param {string} accessToken - Token OAuth de Google
 * @param {string} eventId - ID del evento a eliminar
 */
export async function deleteCalendarEvent(accessToken, eventId) {
    const response = await fetch(
        `${CALENDAR_API_BASE}/calendars/primary/events/${eventId}`,
        {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    )

    // 204 = eliminado correctamente, 404 = ya no existe (igualmente ok)
    if (!response.ok && response.status !== 404) {
        throw new Error('Error al eliminar evento de Calendar')
    }
}

/**
 * Actualiza el título de un evento (por ejemplo al completar una tarea)
 * @param {string} accessToken - Token OAuth de Google
 * @param {string} eventId - ID del evento
 * @param {Object} updates - Campos a actualizar (summary, description, etc.)
 */
export async function updateCalendarEvent(accessToken, eventId, updates) {
    const response = await fetch(
        `${CALENDAR_API_BASE}/calendars/primary/events/${eventId}`,
        {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
        }
    )

    if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Error al actualizar evento en Calendar')
    }

    return await response.json()
}
