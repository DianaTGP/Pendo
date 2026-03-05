// Gráfico de dona: distribución de tareas por categoría
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = { trabajo: '#7C3AED', personal: '#10B981', estudio: '#F59E0B', otro: '#94A3B8' }
const LABELS = { trabajo: '🔵 Trabajo', personal: '🟢 Personal', estudio: '🟡 Estudio', otro: '⚪ Otro' }

export default function DonutChart({ tasks }) {
    const cats = ['trabajo', 'personal', 'estudio', 'otro']
    const data = cats
        .map((c) => ({ name: LABELS[c], value: tasks.filter((t) => t.category === c).length, color: COLORS[c] }))
        .filter((d) => d.value > 0)

    if (data.length === 0) {
        return (
            <div className="card p-5 flex items-center justify-center min-h-[220px]">
                <p className="text-sm text-slate-400">Sin datos todavía</p>
            </div>
        )
    }

    return (
        <div className="card p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Por categoría</h3>
            <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                    <Pie data={data} cx="50%" cy="45%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                        {data.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{ background: '#1E293B', border: 'none', borderRadius: 12, fontSize: 12 }}
                        itemStyle={{ color: '#F1F5F9' }}
                        formatter={(v) => [`${v} tareas`]}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    )
}
