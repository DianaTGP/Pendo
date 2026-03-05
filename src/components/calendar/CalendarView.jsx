// Vista mensual del calendario con tareas en su due_date
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const PRIORITY_DOT = { alta: '#EF4444', media: '#F59E0B', baja: '#10B981' }
const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function isSameDay(dateA, dateB) {
    return dateA.getDate() === dateB.getDate() &&
        dateA.getMonth() === dateB.getMonth() &&
        dateA.getFullYear() === dateB.getFullYear()
}

export default function CalendarView({ tasks, onDayClick, selectedDay }) {
    const [current, setCurrent] = useState(new Date())
    const today = new Date()

    const year = current.getFullYear()
    const month = current.getMonth()
    const firstDay = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    // Generar celdas del calendario (días del mes + rellenos)
    const cells = []
    for (let i = 0; i < firstDay.getDay(); i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))

    const getTasksForDay = (day) =>
        tasks.filter((t) => t.due_date && isSameDay(new Date(t.due_date), day))

    const monthLabel = current.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })

    return (
        <div className="card p-4">
            {/* Encabezado de navegación */}
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => setCurrent(new Date(year, month - 1, 1))}
                    className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                    <ChevronLeft size={18} />
                </button>
                <h2 className="font-semibold text-slate-900 dark:text-white capitalize text-sm sm:text-base">{monthLabel}</h2>
                <button
                    onClick={() => setCurrent(new Date(year, month + 1, 1))}
                    className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 mb-2">
                {WEEKDAYS.map((d) => (
                    <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
                ))}
            </div>

            {/* Celdas de días */}
            <div className="grid grid-cols-7 gap-1">
                {cells.map((day, i) => {
                    if (!day) return <div key={i} />
                    const dayTasks = getTasksForDay(day)
                    const isToday = isSameDay(day, today)
                    const isSelected = selectedDay && isSameDay(day, selectedDay)
                    const hasOverdue = dayTasks.some((t) => !t.completed && new Date(t.due_date) < today)

                    return (
                        <button
                            key={i}
                            onClick={() => onDayClick(day)}
                            className={`relative flex flex-col items-center p-1.5 rounded-xl transition-all duration-200 min-h-[44px]
                ${isSelected ? 'text-white shadow-sm' : isToday ? 'ring-2' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}
                ${!isSelected && !isToday ? 'text-slate-700 dark:text-slate-300' : ''}`}
                            style={{
                                ...(isSelected ? { backgroundColor: 'var(--accent)', color: 'white' } : {}),
                                ...(isToday && !isSelected ? { '--tw-ring-color': 'var(--accent)' } : {}),
                            }}
                        >
                            <span className="text-sm font-medium leading-none">{day.getDate()}</span>
                            {/* Puntos de tareas por prioridad */}
                            {dayTasks.length > 0 && (
                                <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                                    {dayTasks.slice(0, 3).map((t, ti) => (
                                        <span key={ti} className="w-1.5 h-1.5 rounded-full"
                                            style={{ backgroundColor: PRIORITY_DOT[t.priority] || '#94A3B8' }} />
                                    ))}
                                </div>
                            )}
                            {/* Punto rojo si hay vencidas */}
                            {hasOverdue && !isSelected && (
                                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-red-500" />
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
