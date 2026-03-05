// Tarjeta de gamificación: XP, nivel, racha y badges desbloqueados
import { Zap, Flame } from 'lucide-react'
import { BADGES } from '../../hooks/useStats'

export default function GamificationCard({ stats }) {
    if (!stats) return null
    const xpEnNivel = stats.total_xp % 100
    const unlocked = stats.badges || []

    return (
        <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 dark:text-white">Gamificación</h3>
                <div className="flex items-center gap-3 text-sm">
                    <span className="flex items-center gap-1 font-medium" style={{ color: 'var(--accent)' }}>
                        <Zap size={14} /> Nivel {stats.level}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-orange-500">
                        <Flame size={14} /> {stats.streak_days} días
                    </span>
                </div>
            </div>

            {/* Barra de XP */}
            <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>{stats.total_xp} XP total</span>
                    <span>{xpEnNivel}/100 XP hacia nivel {stats.level + 1}</span>
                </div>
                <div className="xp-bar h-2">
                    <div className="xp-bar-fill" style={{ width: `${xpEnNivel}%` }} />
                </div>
            </div>

            {/* Badges */}
            <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                    Badges ({unlocked.length}/{BADGES.length})
                </p>
                <div className="flex flex-wrap gap-2">
                    {BADGES.map((badge) => {
                        const isUnlocked = unlocked.includes(badge.id)
                        return (
                            <div
                                key={badge.id}
                                title={badge.descripcion}
                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200
                  ${isUnlocked
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 shadow-sm'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 opacity-50'
                                    }`}
                            >
                                <span className={isUnlocked ? '' : 'grayscale'}>{badge.emoji}</span>
                                {badge.nombre}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
