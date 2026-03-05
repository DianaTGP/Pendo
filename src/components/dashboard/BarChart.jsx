// Gráfico de barras: tareas completadas por día (últimos 7 días)
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function getLast7Days(tasks) {
    const result = []
    for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const key = d.toISOString().split('T')[0]
        const label = d.toLocaleDateString('es-MX', { weekday: 'short' })
        const count = tasks.filter((t) => t.completed && t.updated_at?.startsWith(key)).length
        result.push({ label, count, key })
    }
    return result
}

export default function BarChart({ tasks }) {
    const data = getLast7Days(tasks)
    const max = Math.max(...data.map((d) => d.count), 1)

    return (
        <div className="card p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Completadas por día</h3>
            <ResponsiveContainer width="100%" height={180}>
                <ReBarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                        contentStyle={{ background: '#1E293B', border: 'none', borderRadius: 12, fontSize: 12 }}
                        labelStyle={{ color: '#94A3B8' }}
                        itemStyle={{ color: '#F1F5F9' }}
                        formatter={(v) => [`${v} tareas`]}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {data.map((entry, i) => (
                            <Cell key={i} fill={entry.count > 0 ? 'var(--accent)' : 'rgba(148,163,184,0.3)'} />
                        ))}
                    </Bar>
                </ReBarChart>
            </ResponsiveContainer>
        </div>
    )
}
