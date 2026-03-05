// Página principal: lista de tareas con CRUD, filtros y búsqueda
import { useState, useMemo } from 'react'
import { Plus, Share2 } from 'lucide-react'
import { useTasks } from '../hooks/useTasks'
import TaskList from '../components/tasks/TaskList'
import TaskFilters from '../components/tasks/TaskFilters'
import TaskForm from '../components/tasks/TaskForm'
import Modal from '../components/ui/Modal'
import ShareModal from '../components/sharing/ShareModal'
import Loader from '../components/ui/Loader'
import ThemeToggle from '../components/ui/ThemeToggle'
import toast from 'react-hot-toast'
import { useCalendar } from '../hooks/useCalendar'

const DEFAULT_FILTERS = {
    search: '', category: 'all', priority: 'all', sortBy: 'created_at', dateFrom: '', dateTo: ''
}

export default function Home() {
    const { tasks, loading, deleteTask } = useTasks()
    const { removeFromCalendar } = useCalendar()

    const [filters, setFilters] = useState(DEFAULT_FILTERS)
    const [showCreate, setShowCreate] = useState(false)
    const [editTask, setEditTask] = useState(null)
    const [deleteTarget, setDeleteTarget] = useState(null)
    const [shareCategory, setShareCategory] = useState(null)

    // Filtrar y ordenar tareas en tiempo real
    const filteredTasks = useMemo(() => {
        let result = [...tasks]

        // Búsqueda en tiempo real (título o descripción)
        if (filters.search) {
            const q = filters.search.toLowerCase()
            result = result.filter((t) =>
                t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
            )
        }
        if (filters.category !== 'all') result = result.filter((t) => t.category === filters.category)
        if (filters.priority !== 'all') result = result.filter((t) => t.priority === filters.priority)
        if (filters.dateFrom) result = result.filter((t) => t.due_date && t.due_date >= filters.dateFrom)
        if (filters.dateTo) result = result.filter((t) => t.due_date && t.due_date <= filters.dateTo + 'T23:59')

        // Ordenar
        if (filters.sortBy === 'due_date') {
            result.sort((a, b) => {
                if (!a.due_date) return 1
                if (!b.due_date) return -1
                return new Date(a.due_date) - new Date(b.due_date)
            })
        } else if (filters.sortBy === 'priority') {
            const order = { alta: 0, media: 1, baja: 2 }
            result.sort((a, b) => order[a.priority] - order[b.priority])
        } else {
            result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        }

        return result
    }, [tasks, filters])

    // Eliminar tarea con confirmación (pregunta si también eliminar evento de Calendar)
    const handleDelete = async () => {
        if (!deleteTarget) return
        try {
            if (deleteTarget.calendar_event_id) {
                // Preguntar si también eliminar evento de Calendar (en producción: toast con acción)
                await removeFromCalendar(deleteTarget.calendar_event_id)
            }
            await deleteTask(deleteTarget.id)
        } catch (err) {
            toast.error('Error al eliminar')
        }
        setDeleteTarget(null)
    }

    return (
        <main className="main-with-sidebar pb-24 lg:pb-8 min-h-screen">
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
                {/* Encabezado */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mis tareas</h1>
                        <p className="text-sm text-slate-400 mt-0.5">{tasks.filter((t) => !t.completed).length} pendientes</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        {/* Botón compartir categoría actual */}
                        {filters.category !== 'all' && (
                            <button
                                onClick={() => setShareCategory(filters.category)}
                                className="btn-ghost flex items-center gap-2 text-sm"
                                title="Compartir esta categoría"
                            >
                                <Share2 size={16} /> Compartir
                            </button>
                        )}
                        <button
                            id="create-task-btn"
                            onClick={() => setShowCreate(true)}
                            className="btn-accent flex items-center gap-2"
                            title="Nueva tarea"
                        >
                            <Plus size={18} />
                            <span className="hidden sm:inline">Nueva tarea</span>
                        </button>
                    </div>
                </div>

                {/* Filtros */}
                <TaskFilters filters={filters} onChange={setFilters} />

                {/* Lista de tareas */}
                {loading ? (
                    <Loader text="Cargando tareas..." />
                ) : (
                    <TaskList
                        tasks={filteredTasks}
                        onEdit={setEditTask}
                        onDelete={setDeleteTarget}
                    />
                )}
            </div>

            {/* Modales */}
            <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Nueva tarea">
                <TaskForm onClose={() => setShowCreate(false)} />
            </Modal>

            <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Editar tarea">
                {editTask && <TaskForm task={editTask} onClose={() => setEditTask(null)} />}
            </Modal>

            {/* Confirmación de eliminación */}
            <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Eliminar tarea">
                {deleteTarget && (
                    <div className="space-y-4">
                        <p className="text-slate-600 dark:text-slate-300 text-sm">
                            ¿Eliminar <strong>"{deleteTarget.title}"</strong>?
                            {deleteTarget.calendar_event_id && (
                                <span className="block mt-1 text-blue-500">También se eliminará el evento de Google Calendar.</span>
                            )}
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteTarget(null)} className="btn-ghost flex-1">Cancelar</button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-all duration-200"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Modal para compartir categoría */}
            <Modal isOpen={!!shareCategory} onClose={() => setShareCategory(null)} title="Compartir lista">
                {shareCategory && <ShareModal category={shareCategory} onClose={() => setShareCategory(null)} />}
            </Modal>
        </main>
    )
}
