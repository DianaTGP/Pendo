// Hook para notificaciones push (Web Push API) y email (Resend)
import { useState, useEffect } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export function useNotifications() {
    const { user } = useAuth()
    const [pushEnabled, setPushEnabled] = useState(false)
    const [permissionStatus, setPermissionStatus] = useState('default')

    useEffect(() => {
        if ('Notification' in window) {
            setPermissionStatus(Notification.permission)
            setPushEnabled(Notification.permission === 'granted')
        }
    }, [])

    // Solicitar permiso para notificaciones push
    async function requestPushPermission() {
        if (!('Notification' in window)) {
            toast.error('Tu navegador no soporta notificaciones push')
            return false
        }
        const permission = await Notification.requestPermission()
        setPermissionStatus(permission)
        setPushEnabled(permission === 'granted')
        if (permission === 'granted') {
            toast.success('🔔 Notificaciones push activadas')
            return true
        } else {
            toast.error('Notificaciones denegadas por el navegador')
            return false
        }
    }

    // Enviar notificación push local (para recordatorios de tareas)
    function sendLocalNotification(title, body, icon = '/pendo-icon.svg') {
        if (Notification.permission !== 'granted') return
        new Notification(title, { body, icon })
    }

    // Enviar email de recordatorio via Resend API (llamada directa desde frontend)
    async function sendEmailReminder(task) {
        const apiKey = import.meta.env.VITE_RESEND_API_KEY
        if (!apiKey || !user?.email) return

        try {
            await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    from: 'Pendo <notificaciones@pendo.app>',
                    to: user.email,
                    subject: `⏰ Recordatorio: ${task.title} vence pronto`,
                    html: `
            <div style="font-family: Inter, sans-serif; max-width: 600px; margin: auto;">
              <h1 style="color: #7C3AED;">⏰ Tarea por vencer</h1>
              <p>Tu tarea <strong>${task.title}</strong> vence en menos de 1 hora.</p>
              ${task.description ? `<p>${task.description}</p>` : ''}
              <p>Ingresa a <a href="${window.location.origin}">Pendo</a> para completarla.</p>
            </div>
          `,
                }),
            })
        } catch (error) {
            console.error('Error enviando email:', error)
        }
    }

    // Verificar tareas próximas a vencer y notificar (llamar periódicamente)
    async function checkUpcomingTasks(tasks) {
        if (!pushEnabled) return
        const ahora = new Date()
        const en30min = new Date(ahora.getTime() + 30 * 60 * 1000)

        const proximas = tasks.filter((t) => {
            if (!t.due_date || t.completed) return false
            const due = new Date(t.due_date)
            return due > ahora && due <= en30min
        })

        for (const tarea of proximas) {
            sendLocalNotification(
                `⏰ "${tarea.title}" vence pronto`,
                `Tienes 30 minutos para completarla.`
            )
            // También enviar email si está configurado
            if (user) {
                const { data: prefs } = await supabase
                    .from('user_preferences')
                    .select('email_notif')
                    .eq('user_id', user.id)
                    .single()
                if (prefs?.email_notif) sendEmailReminder(tarea)
            }
        }
    }

    return {
        pushEnabled,
        permissionStatus,
        requestPushPermission,
        sendLocalNotification,
        checkUpcomingTasks,
    }
}
