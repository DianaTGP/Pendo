// Formulario de login con email/contraseña y Google OAuth
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Chrome, Eye, EyeOff } from 'lucide-react'

export default function LoginForm({ onToggle }) {
    const { signIn, signInWithGoogle } = useAuth()
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await signIn(form.email, form.password)
        } catch (err) {
            setError(err.message || 'Credenciales incorrectas')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogle = async () => {
        setError('')
        try {
            await signInWithGoogle()
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="space-y-5">
            {/* Google OAuth */}
            <button
                type="button"
                onClick={handleGoogle}
                className="flex items-center justify-center gap-3 w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 
          bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 
          transition-all duration-200 min-h-[44px]"
            >
                <Chrome size={18} />
                Continuar con Google
            </button>

            <div className="flex items-center gap-3">
                <hr className="flex-1 border-slate-200 dark:border-slate-700" />
                <span className="text-xs text-slate-400">o con email</span>
                <hr className="flex-1 border-slate-200 dark:border-slate-700" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor="login-email">
                        Email
                    </label>
                    <input
                        id="login-email"
                        type="email"
                        className="input-base"
                        placeholder="tu@email.com"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor="login-pass">
                        Contraseña
                    </label>
                    <div className="relative">
                        <input
                            id="login-pass"
                            type={showPass ? 'text' : 'password'}
                            className="input-base pr-10"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPass((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {error && <p className="text-sm text-red-500">{error}</p>}

                <button type="submit" className="btn-accent w-full" disabled={loading}>
                    {loading ? 'Iniciando...' : 'Iniciar sesión'}
                </button>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                ¿No tienes cuenta?{' '}
                <button onClick={onToggle} className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
                    Regístrate
                </button>
            </p>
        </div>
    )
}
