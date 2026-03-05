// Hook para CRUD de tareas con Supabase Realtime
// Gestiona: crear, leer, actualizar, eliminar tareas + suscripción en tiempo real
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import toast from 'react-hot-toast'

export function useTasks() {
    const { user } = useAuth()
    const userId = user?.id
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)

    // Cargar todas las tareas del usuario (propias + compartidas via RLS)
    const fetchTasks = useCallback(async () => {
        if (!userId) return
        setLoading(true)
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 12000)
        try {
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .abortSignal(controller.signal)
                .order('created_at', { ascending: false })

            clearTimeout(timeoutId)

            if (error) {
                console.error('Error cargando tareas:', error)
            } else {
                setTasks(data || [])
            }
        } catch (error) {
            console.error('Excepción cargando tareas:', error)
        } finally {
            setLoading(false)
        }
    }, [userId])

    // Configurar Realtime para cambios instantáneos sin recargar
    useEffect(() => {
        if (!userId) return
        fetchTasks()

        // Suscripción a cambios en la tabla tasks para este usuario
        const channel = supabase
            .channel(`tasks-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',           // INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'tasks',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setTasks((prev) => [payload.new, ...prev])
                    } else if (payload.eventType === 'UPDATE') {
                        setTasks((prev) =>
                            prev.map((t) => (t.id === payload.new.id ? payload.new : t))
                        )
                    } else if (payload.eventType === 'DELETE') {
                        setTasks((prev) => prev.filter((t) => t.id !== payload.old.id))
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [userId, fetchTasks])

    // Crear nueva tarea
    async function createTask(taskData) {
        const { data, error } = await supabase.from('tasks').insert([
            {
                ...taskData,
                user_id: userId,
                completed: false,
            },
        ]).select().single()

        if (error) {
            toast.error('Error al crear tarea')
            throw error
        }
        toast.success('✅ Tarea creada')
        return data
    }

    // Actualizar tarea existente
    async function updateTask(id, updates) {
        const { data, error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', id)
            .select()
            .single()

        if (error) {
            toast.error('Error al actualizar tarea')
            throw error
        }
        return data
    }

    // Eliminar tarea con verificación de pertenencia
    async function deleteTask(id) {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id)

        if (error) {
            toast.error('Error al eliminar tarea')
            throw error
        }
        toast.success('🗑️ Tarea eliminada')
    }

    // Marcar tarea como completada o pendiente (toggle)
    async function toggleComplete(task) {
        const newCompleted = !task.completed
        const { data, error } = await supabase
            .from('tasks')
            .update({ completed: newCompleted })
            .eq('id', task.id)
            .select()
            .single()

        if (error) {
            toast.error('Error al actualizar tarea')
            throw error
        }

        if (newCompleted) {
            toast.success('🎉 ¡Tarea completada!')
        }
        return data
    }

    return {
        tasks,
        loading,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        toggleComplete,
    }
}
