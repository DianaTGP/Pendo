import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export default function ThemeToggle() {
    const { theme, setTheme } = useTheme()
    const isDark = theme === 'dark'

    return (
        <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-200 min-h-[44px]
        border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300
        hover:bg-slate-100 dark:hover:bg-slate-800"
            title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
            <span className="text-sm font-medium hidden sm:block">{isDark ? 'Claro' : 'Oscuro'}</span>
        </button>
    )
}
