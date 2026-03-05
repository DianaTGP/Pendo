import { useState, useEffect } from 'react'
import { Loader2, RefreshCcw } from 'lucide-react'

export default function Loader({ text = 'Cargando...' }) {
    const [isTakingLong, setIsTakingLong] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => setIsTakingLong(true), 10000)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
            <Loader2 className="animate-spin" size={40} style={{ color: 'var(--accent)' }} />

            {isTakingLong ? (
                <div className="text-center space-y-3 animate-fade-in flex flex-col items-center">
                    <p className="text-sm text-red-400 font-medium">
                        La conexión está tardando más de lo normal.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn-ghost text-xs flex items-center gap-2 mt-2"
                    >
                        <RefreshCcw size={14} /> Recargar página
                    </button>
                </div>
            ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 animate-pulse">{text}</p>
            )}
        </div>
    )
}
