// Gráfico de línea: completadas vs creadas por semana (últimas 4 semanas)
import { LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

function getLast4Weeks(tasks) {
    return Array.from({ length: 4 }, (_, i) => {
        const start = new Date()
        start.setDate(start.getDate() - (3 - i) * 7 - 6)
        const end = new Date()
        end.setDate(end.getDate() - (3 - i) * 7)
        const label = `Sem ${i + 1}`
        const creadas = tasks.filter((t) => {
            const d = new Date(t.created_at)
            return d >= start && d <= end
        }).length
        const completadas = tasks.filter((t) => {
            if (!t.completed || !t.updated_at) return false
            const d = new Date(t.updated_at)
            return d >= start && d <= end
        }).length
        return { label, creadas, completadas }
    })
}

export default function LineChart({ tasks }) {
    const data = getLast4Weeks(tasks)
    return (
        <div className="card p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Creadas vs Completadas (4 semanas)</h3>
            <ResponsiveContainer width="100%" height={180}>
                <ReLineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip
                        contentStyle={{ background: '#1E293B', border: 'none', borderRadius: 12, fontSize: 12 }}
                        itemStyle={{ color: '#F1F5F9' }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="creadas" name="Creadas" stroke="#94A3B8" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="completadas" name="Completadas" stroke="var(--accent)" strokeWidth={2} dot={{ r: 4 }} strokeDasharray="0" />
                </ReLineChart>
            </ResponsiveContainer>
        </div>
    )
}
