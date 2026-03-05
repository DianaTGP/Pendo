// Modal para compartir una categoría de tareas con otro usuario por email
import { useState } from 'react'
import { useSharing } from '../../hooks/useSharing'
import { useStats } from '../../hooks/useStats'
import { Mail, X, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORY_OPTS = { trabajo: '🔵 Trabajo', personal: '🟢 Personal', estudio: '🟡 Estudio', otro: '⚪ Otro' }

export default function ShareModal({ category, onClose }) {
    const { sharedLists, shareWithUser, revokeAccess } = useSharing()
    const { unlockCollaboratorBadge } = useStats()
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)

    const myShared = sharedLists.filter((sl) => sl.category === category)

    const handleShare = async (e) => {
        e.preventDefault()
        if (!email.trim()) return
        setLoading(true)
        try {
            await shareWithUser(email.trim(), category)
            await unlockCollaboratorBadge()
            setEmail('')
        } catch (err) {
            toast.error(err.message || 'Error al compartir')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-5">
            <p className="text-sm text-slate-500 dark:text-slate-400">
                Comparte la categoría <strong className="text-slate-900 dark:text-white">{CATEGORY_OPTS[category]}</strong> con otro usuario de Pendo.
            </p>

            <form onSubmit={handleShare} className="flex gap-2">
                <div className="relative flex-1">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                        type="email"
                        className="input-base pl-9"
                        placeholder="email@colaborador.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" className="btn-accent px-5 whitespace-nowrap" disabled={loading}>
                    {loading ? '...' : 'Invitar'}
                </button>
            </form>

            {/* Lista de colaboradores actuales */}
            {myShared.length > 0 && (
                <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase mb-2">Colaboradores</p>
                    <ul className="space-y-2">
                        {myShared.map((sl) => (
                            <li key={sl.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-2.5">
                                <span className="text-sm text-slate-700 dark:text-slate-300">{sl.member_id}</span>
                                <button
                                    onClick={() => revokeAccess(sl.id, sl.member_id, category)}
                                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all"
                                    title="Revocar acceso"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <button onClick={onClose} className="btn-ghost w-full">Cerrar</button>
        </div>
    )
}
