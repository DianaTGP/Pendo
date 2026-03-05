import { useTheme } from '../../hooks/useTheme'

const ACCENTS = [
    { key: 'violet', color: '#7C3AED', label: 'Violeta' },
    { key: 'cyan', color: '#06B6D4', label: 'Cyan' },
    { key: 'orange', color: '#F97316', label: 'Naranja' },
    { key: 'rose', color: '#EC4899', label: 'Rosa' },
]

export default function AccentPicker() {
    const { accent, setAccent } = useTheme()
    return (
        <div className="flex items-center gap-2">
            {ACCENTS.map(({ key, color, label }) => (
                <button
                    key={key}
                    onClick={() => setAccent(key)}
                    title={label}
                    className={`w-8 h-8 rounded-full transition-all duration-200 min-w-[32px] min-h-[32px]
            ${accent === key ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : 'hover:scale-110'}`}
                    style={{ backgroundColor: color, ...(accent === key ? { '--tw-ring-color': color } : {}) }}
                />
            ))}
        </div>
    )
}
