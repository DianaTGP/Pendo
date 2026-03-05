// Vista de calendario mensual con panel lateral de tareas del día
import { useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import CalendarView from '../components/calendar/CalendarView'
import DayPanel from '../components/calendar/DayPanel'
import Modal from '../components/ui/Modal'
import TaskForm from '../components/tasks/TaskForm'
import ThemeToggle from '../components/ui/ThemeToggle'
import { Calendar as CalIcon } from 'lucide-react'

function isSameDay(a, b) {
    return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
}

export default function Calendar() {
    const { tasks, deleteTask } = useTasks()
    const [selectedDay, setSelectedDay] = useState(null)
    const [editTask, setEditTask] = useState(null)

    // Tareas del día seleccionado (por due_date)
    const dayTasks = selectedDay
        ? tasks.filter((t) => t.due_date && isSameDay(new Date(t.due_date), selectedDay))
        : []

    return (
        <main className="main-with-sidebar pb-24 lg:pb-8 min-h-screen page-enter">
            <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <CalIcon size={26} style={{ color: 'var(--accent)' }} /> Calendario
                        </h1>
                        <p className="text-sm text-slate-400 mt-0.5">Vista mensual de tus tareas</p>
                    </div>
                    <ThemeToggle />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Calendario — ocupa 2 columnas en desktop */}
                    <div className="lg:col-span-2">
                        <CalendarView
                            tasks={tasks}
                            selectedDay={selectedDay}
                            onDayClick={(day) => setSelectedDay(day)}
                        />
                    </div>

                    {/* Panel lateral del día */}
                    <div>
                        {selectedDay ? (
                            <DayPanel
                                day={selectedDay}
                                tasks={dayTasks}
                                onClose={() => setSelectedDay(null)}
                                onEdit={setEditTask}
                                onDelete={async (t) => { await deleteTask(t.id); }}
                            />
                        ) : (
                            <div className="card p-5 flex flex-col items-center justify-center min-h-[200px] text-center">
                                <CalIcon size={36} className="text-slate-300 dark:text-slate-600 mb-2" />
                                <p className="text-sm text-slate-400">Selecciona un día para ver sus tareas</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de edición */}
            <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Editar tarea">
                {editTask && <TaskForm task={editTask} onClose={() => setEditTask(null)} />}
            </Modal>
        </main>
    )
}
