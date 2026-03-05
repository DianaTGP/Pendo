// Tarjeta de tarea individual con toda la información visual
// Incluye: prioridad (borde izquierdo), badge de vencida, ícono de Calendar, indicador de compartida
import { useState } from 'react'
import { Calendar, Share2, Trash2, Edit2, Clock, CheckCircle2, Circle } from 'lucide-react'
import { useTasks } from '../../hooks/useTasks'
import { useCalendar } from '../../hooks/useCalendar'
import { useStats } from '../../hooks/useStats'
import toast from 'react-hot-toast'

const PRIORITY_LABELS = { alta: 'Alta', media: 'Media', baja: 'Baja' }
const PRIORITY_COLORS = { alta: '#EF4444', media: '#F59E0B', baja: '#10B981' }
const CATEGORY_ICONS = { trabajo: '🔵', personal: '🟢', estudio: '🟡', otro: '⚪' }
const PRIORITY_BADGE = {
    alta: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    media: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    baja: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
}

function formatDate(dateStr) {
    if (!dateStr) return null
    return new Date(dateStr).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function TaskCard({ task, onEdit, onDelete }) {
    const { toggleComplete } = useTasks()
    const { syncToCalendar, hasGoogleToken } = useCalendar()
    const { addXP } = useStats()
    const [completing, setCompleting] = useState(false)

    const isOverdue = !task.completed && task.due_date && new Date(task.due_date) < new Date()
    const isShared = task.shared_with?.length > 0

    const handleToggle = async () => {
        if (completing) return
        setCompleting(true)
        try {
            await toggleComplete(task)
            if (!task.completed) {
                // Sumar XP al completar
                const xpGanado = await addXP(task)
                if (xpGanado) toast.success(`+${xpGanado} XP ⚡`, { duration: 2000 })
            }
        } finally {
            setCompleting(false)
        }
    }

    const handleCalendarSync = async () => {
        if (!hasGoogleToken) {
            toast.error('Inicia sesión con Google para sincronizar')
            return
        }
        await syncToCalendar(task)
    }

    return (
        <div
            className={`card p-4 hover:shadow-md transition-all duration-200 animate-fade-in
        ${task.completed ? 'opacity-60' : ''}
        priority-border-${task.priority === 'alta' ? 'high' : task.priority === 'media' ? 'medium' : 'low'}`}
            style={{ borderLeft: `3px solid ${PRIORITY_COLORS[task.priority] || '#94A3B8'}` }}
        >
            <div className="flex items-start gap-3">
                {/* Checkbox de completar */}
                <button
                    onClick={handleToggle}
                    disabled={completing}
                    className="mt-0.5 flex-shrink-0 transition-all duration-200 hover:scale-110 min-w-[24px] min-h-[24px]"
                    title={task.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
                >
                    {task.completed
                        ? <CheckCircle2 size={22} style={{ color: 'var(--accent)' }} />
                        : <Circle size={22} className="text-slate-300 dark:text-slate-600" />
                    }
                </button>

                {/* Contenido */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                        <h3 className={`font-medium text-slate-900 dark:text-white leading-snug ${task.completed ? 'task-completed' : ''}`}>
                            {task.title}
                        </h3>
                        {/* Badge de tarea vencida */}
                        {isOverdue && (
                            <span className="flex-shrink-0 text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                                ⏰ Vencida
                            </span>
                        )}
                        {/* Ícono de tarea compartida */}
                        {isShared && (
                            <span title="Tarea compartida" className="flex-shrink-0 text-xs bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full">
                                🤝
                            </span>
                        )}
                        {/* Ícono de tarea en Calendar */}
                        {task.calendar_event_id && (
                            <span title="Sincronizada con Google Calendar" className="flex-shrink-0 text-xs">📅</span>
                        )}
                    </div>

                    {task.description && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                    )}

                    {/* Metadata: categoría, prioridad, fecha */}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-xs text-slate-500">
                            {CATEGORY_ICONS[task.category]} {task.category}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[task.priority]}`}>
                            {PRIORITY_LABELS[task.priority]}
                        </span>
                        {task.due_date && (
                            <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>
                                <Clock size={11} />
                                {formatDate(task.due_date)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Botón Google Calendar (solo si tiene due_date y no está sincronizado) */}
                    {task.due_date && !task.calendar_event_id && (
                        <button
                            onClick={handleCalendarSync}
                            title="Agregar a Google Calendar"
                            className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 min-w-[36px] min-h-[36px] flex items-center justify-center"
                        >
                            <Calendar size={16} />
                        </button>
                    )}
                    <button
                        onClick={() => onEdit(task)}
                        title="Editar tarea"
                        className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => onDelete(task)}
                        title="Eliminar tarea"
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 min-w-[36px] min-h-[36px] flex items-center justify-center"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}
