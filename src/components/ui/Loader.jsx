import { Loader2 } from 'lucide-react'

export default function Loader({ text = 'Cargando...' }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-3">
            <Loader2 className="animate-spin" size={36} style={{ color: 'var(--accent)' }} />
            <p className="text-sm text-slate-400 dark:text-slate-500">{text}</p>
        </div>
    )
}
