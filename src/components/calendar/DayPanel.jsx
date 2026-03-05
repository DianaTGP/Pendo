// Panel lateral que muestra las tareas de un día seleccionado
import { X } from 'lucide-react'
import TaskCard from '../tasks/TaskCard'

const PRIORITY_DOT = { alta: '#EF4444', media: '#F59E0B', baja: '#10B981' }

export default function DayPanel({ day, tasks, onClose, onEdit, onDelete }) {
    if (!day) return null

    const label = day.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

    return (
        <div className="card p-5 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 dark:text-white capitalize text-sm">{label}</h3>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <X size={16} />
                </button>
            </div>

            {tasks.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">Sin tareas este día</p>
            ) : (
                <div className="space-y-2">
                    {tasks.map((task) => (
                        <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
                    ))}
                </div>
            )}
        </div>
    )
}
