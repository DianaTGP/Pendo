// Filtros de búsqueda y ordenación para la lista de tareas
import { Search, X } from 'lucide-react'

const CATEGORIES = [
    { key: 'all', label: 'Todas', icon: '⬜' },
    { key: 'trabajo', label: 'Trabajo', icon: '🔵' },
    { key: 'personal', label: 'Personal', icon: '🟢' },
    { key: 'estudio', label: 'Estudio', icon: '🟡' },
    { key: 'otro', label: 'Otro', icon: '⚪' },
]
const PRIORITIES = [
    { key: 'all', label: 'Todas' },
    { key: 'alta', label: '🔴 Alta' },
    { key: 'media', label: '🟡 Media' },
    { key: 'baja', label: '🟢 Baja' },
]
const SORTS = [
    { key: 'created_at', label: 'Creación' },
    { key: 'due_date', label: 'Vencimiento' },
    { key: 'priority', label: 'Prioridad' },
]

export default function TaskFilters({ filters, onChange }) {
    const set = (key, val) => onChange({ ...filters, [key]: val })

    return (
        <div className="space-y-3">
            {/* Buscador en tiempo real */}
            <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                    type="text"
                    placeholder="Buscar por título o descripción..."
                    className="input-base pl-10"
                    value={filters.search}
                    onChange={(e) => set('search', e.target.value)}
                />
                {filters.search && (
                    <button
                        onClick={() => set('search', '')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            {/* Chips de categoría */}
            <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(({ key, label, icon }) => (
                    <button
                        key={key}
                        onClick={() => set('category', key)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200
              ${filters.category === key
                                ? 'text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                        style={filters.category === key ? { backgroundColor: 'var(--accent)', color: 'white' } : {}}
                    >
                        {icon} {label}
                    </button>
                ))}
            </div>

            {/* Prioridad + Ordenar */}
            <div className="flex flex-wrap gap-2">
                <select
                    className="input-base w-auto text-sm"
                    value={filters.priority}
                    onChange={(e) => set('priority', e.target.value)}
                >
                    {PRIORITIES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                </select>

                <select
                    className="input-base w-auto text-sm"
                    value={filters.sortBy}
                    onChange={(e) => set('sortBy', e.target.value)}
                >
                    <option value="" disabled>Ordenar por...</option>
                    {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>

                {/* Rango de fechas */}
                <input
                    type="date"
                    className="input-base w-auto text-sm"
                    value={filters.dateFrom}
                    onChange={(e) => set('dateFrom', e.target.value)}
                    placeholder="Desde"
                    title="Desde"
                />
                <input
                    type="date"
                    className="input-base w-auto text-sm"
                    value={filters.dateTo}
                    onChange={(e) => set('dateTo', e.target.value)}
                    placeholder="Hasta"
                    title="Hasta"
                />
            </div>
        </div>
    )
}
