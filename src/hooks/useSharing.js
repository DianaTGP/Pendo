// Hook para colaboración multiusuario
// Gestiona: compartir listas por categoría, revocar acceso y listas compartidas con el usuario
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import toast from 'react-hot-toast'

export function useSharing() {
    const { user } = useAuth()
    const userId = user?.id
    const [sharedLists, setSharedLists] = useState([])

    // Cargar listas compartidas (como propietario o miembro)
    const fetchSharedLists = useCallback(async () => {
        if (!userId) return
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 12000)
        try {
            const { data } = await supabase
                .from('shared_lists')
                .select('*')
                .or(`owner_id.eq.${userId},member_id.eq.${userId}`)
                .abortSignal(controller.signal)
            setSharedLists(data || [])
        } catch (e) { console.error(e) }
        finally { clearTimeout(timeoutId) }
    }, [userId])

    useEffect(() => {
        fetchSharedLists()
    }, [fetchSharedLists])

    /**
     * Compartir una categoría de tareas con otro usuario por email
     * Busca el usuario por email, crea la relación y actualiza shared_with en las tareas
     * @param {string} email - Email del colaborador
     * @param {string} category - Categoría a compartir ('trabajo','personal','estudio','otro')
     */
    async function shareWithUser(email, category) {
        // Buscar el usuario por email en auth.users (vía RPC o profiles)
        const { data: profile, error: profileError } = await supabase
            .from('user_preferences') // usamos esta tabla como proxy de usuarios registrados
            .select('user_id')
            .eq('user_id', (
                await supabase.rpc('get_user_id_by_email', { email_input: email })
            ).data)
            .single()

        if (profileError || !profile) {
            // Fallback: insertar directamente por email buscando en shared_lists metadatos
            toast.error('No se encontró un usuario con ese email')
            return
        }

        const memberId = profile.user_id

        if (memberId === userId) {
            toast.error('No puedes compartir contigo mismo')
            return
        }

        // Crear relación en shared_lists
        const { error } = await supabase.from('shared_lists').insert([
            { owner_id: userId, member_id: memberId, category },
        ])

        if (error) {
            toast.error('Error al compartir lista')
            throw error
        }

        // Actualizar shared_with en todas las tareas de esa categoría
        const { data: tareasCategoria } = await supabase
            .from('tasks')
            .select('id, shared_with')
            .eq('user_id', userId)
            .eq('category', category)

        for (const tarea of tareasCategoria || []) {
            const actual = tarea.shared_with || []
            if (!actual.includes(memberId)) {
                await supabase
                    .from('tasks')
                    .update({ shared_with: [...actual, memberId] })
                    .eq('id', tarea.id)
            }
        }

        toast.success(`✅ Lista compartida con ${email}`)
        fetchSharedLists()
    }

    /**
     * Revocar acceso de un colaborador a una categoría
     * @param {string} sharedListId - ID de la relación en shared_lists
     * @param {string} memberId - ID del usuario cuyo acceso se revoca
     * @param {string} category - Categoría afectada
     */
    async function revokeAccess(sharedListId, memberId, category) {
        // Eliminar la relación
        await supabase.from('shared_lists').delete().eq('id', sharedListId)

        // Quitar memberId de shared_with en todas las tareas de esa categoría
        const { data: tareas } = await supabase
            .from('tasks')
            .select('id, shared_with')
            .eq('user_id', userId)
            .eq('category', category)

        for (const tarea of tareas || []) {
            const filtrado = (tarea.shared_with || []).filter((id) => id !== memberId)
            await supabase.from('tasks').update({ shared_with: filtrado }).eq('id', tarea.id)
        }

        toast.success('Acceso revocado')
        setSharedLists((prev) => prev.filter((sl) => sl.id !== sharedListId))
    }

    return { sharedLists, fetchSharedLists, shareWithUser, revokeAccess }
}
