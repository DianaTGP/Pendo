// Formulario de creación/edición de tareas
import { useState, useEffect } from 'react'
import { useTasks } from '../../hooks/useTasks'

const PRIORITIES = ['alta', 'media', 'baja']
const CATEGORIES = ['trabajo', 'personal', 'estudio', 'otro']

export default function TaskForm({ task, onClose }) {
    const { createTask, updateTask } = useTasks()
    const isEditing = !!task

    const [form, setForm] = useState({
        title: '',
        description: '',
        priority: 'media',
        category: 'personal',
        due_date: '',
    })
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    // Prellenar formulario al editar
    useEffect(() => {
        if (task) {
            setForm({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'media',
                category: task.category || 'personal',
                due_date: task.due_date ? task.due_date.slice(0, 16) : '',
            })
        }
    }, [task])

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.title.trim()) { setError('El título es obligatorio'); return }
        setSubmitting(true)
        setError('')
        try {
            const data = {
                ...form,
                due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
            }
            if (isEditing) {
                await updateTask(task.id, data)
            } else {
                await createTask(data)
            }
            onClose()
        } catch (err) {
            setError(err.message || 'Error al guardar tarea')
        } finally {
            setSubmitting(false)
        }
    }

    const labelCls = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1'
    const PRIORITY_OPTS = { alta: '🔴 Alta', media: '🟡 Media', baja: '🟢 Baja' }
    const CATEGORY_OPTS = { trabajo: '🔵 Trabajo', personal: '🟢 Personal', estudio: '🟡 Estudio', otro: '⚪ Otro' }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Título */}
            <div>
                <label className={labelCls} htmlFor="task-title">Título *</label>
                <input
                    id="task-title"
                    name="title"
                    className="input-base"
                    placeholder="¿Qué necesitas hacer?"
                    value={form.title}
                    onChange={handleChange}
                    autoFocus
                />
            </div>

            {/* Descripción */}
            <div>
                <label className={labelCls} htmlFor="task-desc">Descripción</label>
                <textarea
                    id="task-desc"
                    name="description"
                    className="input-base resize-none"
                    placeholder="Describe la tarea (opcional)"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                />
            </div>

            {/* Prioridad + Categoría en fila */}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className={labelCls} htmlFor="task-priority">Prioridad</label>
                    <select id="task-priority" name="priority" className="input-base" value={form.priority} onChange={handleChange}>
                        {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_OPTS[p]}</option>)}
                    </select>
                </div>
                <div>
                    <label className={labelCls} htmlFor="task-category">Categoría</label>
                    <select id="task-category" name="category" className="input-base" value={form.category} onChange={handleChange}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_OPTS[c]}</option>)}
                    </select>
                </div>
            </div>

            {/* Fecha límite */}
            <div>
                <label className={labelCls} htmlFor="task-due">Fecha límite</label>
                <input
                    id="task-due"
                    type="datetime-local"
                    name="due_date"
                    className="input-base"
                    value={form.due_date}
                    onChange={handleChange}
                />
            </div>

            {/* Error */}
            {error && <p className="text-sm text-red-500">{error}</p>}

            {/* Botones */}
            <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="btn-accent flex-1"
                    disabled={submitting}
                >
                    {submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear tarea'}
                </button>
            </div>
        </form>
    )
}
