// Tarjetas de resumen para el dashboard
import { CheckSquare, Clock, AlertCircle, Flame, Zap, TrendingUp } from 'lucide-react'

function StatCard({ icon: Icon, label, value, sub, color = 'var(--accent)', bgColor }) {
    return (
        <div className="card p-5 flex items-center gap-4 hover:shadow-md transition-all duration-200 animate-fade-in">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bgColor || `${color}20` }}>
                <Icon size={22} style={{ color }} />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">{label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">{value}</p>
                {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
            </div>
        </div>
    )
}

export default function StatsCards({ tasks, stats }) {
    const hoy = new Date().toISOString().split('T')[0]
    const completadasHoy = tasks.filter(
        (t) => t.completed && t.updated_at?.startsWith(hoy)
    ).length
    const activas = tasks.filter((t) => !t.completed).length
    const vencidas = tasks.filter(
        (t) => !t.completed && t.due_date && new Date(t.due_date) < new Date()
    ).length

    return (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            <StatCard icon={CheckSquare} label="Activas" value={activas} color="#7C3AED" />
            <StatCard icon={Clock} label="Completadas hoy" value={completadasHoy} color="#10B981" />
            <StatCard icon={AlertCircle} label="Vencidas" value={vencidas} color="#EF4444" />
            <StatCard icon={Flame} label="Racha" value={`${stats?.streak_days || 0}d`} color="#F97316" sub="días consecutivos" />
            <StatCard icon={Zap} label="XP Total" value={stats?.total_xp || 0} color="#F59E0B" />
            <StatCard icon={TrendingUp} label="Nivel" value={stats?.level || 1} color="#06B6D4" sub="nivel actual" />
        </div>
    )
}
