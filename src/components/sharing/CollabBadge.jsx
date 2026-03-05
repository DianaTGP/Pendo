// Ícono que indica que una tarea es compartida
import { Users } from 'lucide-react'

export default function CollabBadge({ count = 0 }) {
    if (count === 0) return null
    return (
        <span className="inline-flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
            <Users size={10} />
            {count}
        </span>
    )
}
