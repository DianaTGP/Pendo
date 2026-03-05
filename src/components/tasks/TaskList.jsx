// Lista de tareas agrupada en "Pendientes" y "Completadas"
import TaskCard from './TaskCard'
import { ClipboardList } from 'lucide-react'

export default function TaskList({ tasks, onEdit, onDelete }) {
    const pending = tasks.filter((t) => !t.completed)
    const completed = tasks.filter((t) => t.completed)

    if (tasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
                <ClipboardList size={48} className="text-slate-300 dark:text-slate-600 mb-3" />
                <h3 className="font-semibold text-slate-500 dark:text-slate-400 text-lg">¡Sin tareas!</h3>
                <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Crea tu primera tarea con el botón "+"</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Sección Pendientes */}
            {pending.length > 0 && (
                <section>
                    <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
                        Pendientes ({pending.length})
                    </h2>
                    <div className="space-y-2">
                        {pending.map((task) => (
                            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
                        ))}
                    </div>
                </section>
            )}

            {/* Sección Completadas */}
            {completed.length > 0 && (
                <section>
                    <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                        Completadas ({completed.length})
                    </h2>
                    <div className="space-y-2 opacity-80">
                        {completed.map((task) => (
                            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}
