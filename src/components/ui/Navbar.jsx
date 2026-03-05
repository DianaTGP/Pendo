// Navbar: sidebar en desktop (≥1024px) y bottom nav en mobile (≤768px)
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CheckSquare, Calendar, Settings, LogOut, Zap, Flame } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useStats } from '../../hooks/useStats'
import toast from 'react-hot-toast'

const NAV_ITEMS = [
    { to: '/', label: 'Tareas', Icon: CheckSquare },
    { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { to: '/calendar', label: 'Calendario', Icon: Calendar },
    { to: '/settings', label: 'Ajustes', Icon: Settings },
]

export default function Navbar() {
    const { user, signOut } = useAuth()
    const { stats, xpForNextLevel } = useStats()
    const navigate = useNavigate()

    const handleSignOut = async () => {
        try {
            await signOut()
            navigate('/login')
        } catch {
            toast.error('Error al cerrar sesión')
        }
    }

    const xp = xpForNextLevel ? xpForNextLevel() : { current: 0, needed: 100, percent: 0 }

    const NavItem = ({ to, label, Icon }) => (
        <NavLink
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium group
        ${isActive
                    ? 'bg-accent text-white shadow-lg'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`
            }
            style={({ isActive }) => isActive ? { backgroundColor: 'var(--accent)', color: 'white' } : {}}
        >
            <Icon size={20} />
            <span className="hidden lg:block">{label}</span>
        </NavLink>
    )

    return (
        <>
            {/* ── Sidebar Desktop ── */}
            <aside className="sidebar hidden lg:flex">
                {/* Logo */}
                <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-200 dark:border-slate-700">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm bg-accent" style={{ backgroundColor: 'var(--accent)' }}>
                        P
                    </div>
                    <span className="font-bold text-lg text-slate-900 dark:text-white">Pendo</span>
                </div>

                {/* Navegación */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {NAV_ITEMS.map((item) => (
                        <NavItem key={item.to} {...item} />
                    ))}
                </nav>

                {/* XP / Nivel / Racha */}
                {stats && (
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                                <Zap size={12} className="text-yellow-500" />
                                Nivel {stats.level}
                            </span>
                            <span className="flex items-center gap-1">
                                <Flame size={12} className="text-orange-500" />
                                Racha: {stats.streak_days}d
                            </span>
                        </div>
                        <div className="xp-bar">
                            <div className="xp-bar-fill" style={{ width: `${xp.percent}%` }} />
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{xp.current}/100 XP</p>
                    </div>
                )}

                {/* Usuario + Logout */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: 'var(--accent)' }}>
                            {user?.email?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuario'}
                            </p>
                            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-all duration-200"
                    >
                        <LogOut size={16} />
                        Cerrar sesión
                    </button>
                </div>
            </aside>

            {/* ── Bottom Navigation Mobile ── */}
            <nav className="bottom-nav lg:hidden">
                <div className="flex items-center justify-around py-2">
                    {NAV_ITEMS.map(({ to, label, Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/'}
                            className={({ isActive }) =>
                                `flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 min-w-[44px] min-h-[44px] justify-center
                ${isActive ? 'text-accent' : 'text-slate-400 dark:text-slate-500'}`
                            }
                            style={({ isActive }) => isActive ? { color: 'var(--accent)' } : {}}
                        >
                            <Icon size={22} />
                            <span className="text-[10px] font-medium">{label}</span>
                        </NavLink>
                    ))}
                    <button
                        onClick={handleSignOut}
                        className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-slate-400 hover:text-red-500 transition-all duration-200 min-w-[44px] min-h-[44px] justify-center"
                    >
                        <LogOut size={22} />
                        <span className="text-[10px] font-medium">Salir</span>
                    </button>
                </div>
            </nav>
        </>
    )
}
