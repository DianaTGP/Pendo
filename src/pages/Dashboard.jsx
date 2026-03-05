// Dashboard: primera pantalla al iniciar sesión — analytics y gamificación
import { useTasks } from '../hooks/useTasks'
import { useStats } from '../hooks/useStats'
import StatsCards from '../components/dashboard/StatsCards'
import BarChart from '../components/dashboard/BarChart'
import DonutChart from '../components/dashboard/DonutChart'
import LineChart from '../components/dashboard/LineChart'
import GamificationCard from '../components/dashboard/GamificationCard'
import Loader from '../components/ui/Loader'
import ThemeToggle from '../components/ui/ThemeToggle'
import { BarChart2, Trophy } from 'lucide-react'

export default function Dashboard() {
    const { tasks, loading: tasksLoading } = useTasks()
    const { stats, loading: statsLoading } = useStats()

    if (tasksLoading || statsLoading) return <Loader text="Cargando dashboard..." />

    // Insight: categoría más productiva
    const cats = ['trabajo', 'personal', 'estudio', 'otro']
    const catCounts = cats.map((c) => ({
        cat: c,
        count: tasks.filter((t) => t.completed && t.category === c).length,
    }))
    const topCat = catCounts.reduce((a, b) => (b.count > a.count ? b : a), catCounts[0])

    const total = tasks.length
    const completadas = tasks.filter((t) => t.completed).length
    const vencidas = tasks.filter((t) => !t.completed && t.due_date && new Date(t.due_date) < new Date())
    const pctTiempo = total > 0 ? Math.round(((completadas - vencidas.length) / Math.max(completadas, 1)) * 100) : 0

    const ICONS = { trabajo: '🔵', personal: '🟢', estudio: '🟡', otro: '⚪' }

    return (
        <main className="main-with-sidebar pb-24 lg:pb-8 min-h-screen page-enter">
            <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
                {/* Encabezado */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <BarChart2 size={26} style={{ color: 'var(--accent)' }} /> Dashboard
                        </h1>
                        <p className="text-sm text-slate-400 mt-0.5">Resumen de rendimiento y analytics</p>
                    </div>
                    <ThemeToggle />
                </div>

                {/* Tarjetas de resumen */}
                <StatsCards tasks={tasks} stats={stats} />

                {/* Gráficos principales */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <BarChart tasks={tasks} />
                    <DonutChart tasks={tasks} />
                    <LineChart tasks={tasks} />

                    {/* Insights panel */}
                    <div className="card p-5 space-y-4">
                        <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                            <Trophy size={18} style={{ color: 'var(--accent)' }} /> Insights
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <span className="text-sm text-slate-600 dark:text-slate-300">Categoría más productiva</span>
                                <span className="font-semibold text-slate-900 dark:text-white text-sm">
                                    {ICONS[topCat?.cat] || '—'} {topCat?.cat || '—'} ({topCat?.count || 0})
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <span className="text-sm text-slate-600 dark:text-slate-300">Completadas a tiempo</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{pctTiempo}%</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <span className="text-sm text-slate-600 dark:text-slate-300">Tareas vencidas</span>
                                <span className="font-semibold text-red-500">{vencidas.length}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                <span className="text-sm text-slate-600 dark:text-slate-300">Total completadas</span>
                                <span className="font-semibold" style={{ color: 'var(--accent)' }}>{completadas}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Gamificación */}
                <GamificationCard stats={stats} />
            </div>
        </main>
    )
}
