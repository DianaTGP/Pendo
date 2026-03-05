// Página de ajustes: tema, acento, notificaciones y badges
import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { useStats } from '../hooks/useStats'
import { useNotifications } from '../hooks/useNotifications'
import { supabase } from '../lib/supabaseClient'
import ThemeToggle from '../components/ui/ThemeToggle'
import AccentPicker from '../components/ui/AccentPicker'
import GamificationCard from '../components/dashboard/GamificationCard'
import { Settings as Cog, Bell, Mail } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
    const { user } = useAuth()
    const { stats } = useStats()
    const { pushEnabled, requestPushPermission } = useNotifications()
    const [emailNotif, setEmailNotif] = useState(true)
    const [saving, setSaving] = useState(false)

    // Cargar preferencias actuales de notificaciones
    useEffect(() => {
        if (!user) return
        supabase.from('user_preferences').select('email_notif, push_notif').eq('user_id', user.id).single()
            .then(({ data }) => {
                if (data) setEmailNotif(data.email_notif ?? true)
            })
    }, [user])

    const saveNotifPrefs = async (key, val) => {
        setSaving(true)
        await supabase.from('user_preferences').upsert(
            { user_id: user.id, [key]: val },
            { onConflict: 'user_id' }
        )
        setSaving(false)
        toast.success('Preferencias guardadas')
    }

    const Section = ({ icon: Icon, title, children }) => (
        <div className="card p-5 space-y-4">
            <div className="flex items-center gap-2">
                <Icon size={18} style={{ color: 'var(--accent)' }} />
                <h2 className="font-semibold text-slate-900 dark:text-white">{title}</h2>
            </div>
            {children}
        </div>
    )

    const Toggle = ({ label, sub, value, onChange }) => (
        <div className="flex items-center justify-between py-1">
            <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</p>
                {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
            </div>
            <button
                onClick={onChange}
                className={`relative w-11 h-6 rounded-full transition-all duration-300 ${value ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'}`}
                style={value ? { backgroundColor: 'var(--accent)' } : {}}
                role="switch"
                aria-checked={value}
            >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${value ? 'translate-x-5' : ''}`} />
            </button>
        </div>
    )

    return (
        <main className="main-with-sidebar pb-24 lg:pb-8 min-h-screen page-enter">
            <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Cog size={26} style={{ color: 'var(--accent)' }} /> Ajustes
                        </h1>
                        <p className="text-sm text-slate-400 mt-0.5">{user?.email}</p>
                    </div>
                </div>

                {/* Apariencia */}
                <Section icon={Cog} title="Apariencia">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Modo</p>
                                <p className="text-xs text-slate-400">Claro u oscuro</p>
                            </div>
                            <ThemeToggle />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Color de acento</p>
                                <p className="text-xs text-slate-400">Personaliza la interfaz</p>
                            </div>
                            <AccentPicker />
                        </div>
                    </div>
                </Section>

                {/* Notificaciones push */}
                <Section icon={Bell} title="Notificaciones push">
                    <Toggle
                        label="Notificaciones push"
                        sub="Recordatorios al vencer tareas"
                        value={pushEnabled}
                        onChange={() => {
                            if (!pushEnabled) requestPushPermission()
                            saveNotifPrefs('push_notif', !pushEnabled)
                        }}
                    />
                </Section>

                {/* Email */}
                <Section icon={Mail} title="Email">
                    <Toggle
                        label="Recordatorios por email"
                        sub="Resumen diario y alertas de vencimiento (via Resend)"
                        value={emailNotif}
                        onChange={() => {
                            const newVal = !emailNotif
                            setEmailNotif(newVal)
                            saveNotifPrefs('email_notif', newVal)
                        }}
                    />
                </Section>

                {/* Gamificación */}
                <GamificationCard stats={stats} />
            </div>
        </main>
    )
}
