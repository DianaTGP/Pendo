// Formulario de registro con nombre, email y contraseña
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { Chrome, Eye, EyeOff } from 'lucide-react'

export default function RegisterForm({ onToggle }) {
    const { signUp, signInWithGoogle } = useAuth()
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (form.password !== form.confirm) { setError('Las contraseñas no coinciden'); return }
        if (form.password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return }
        setLoading(true)
        try {
            await signUp(form.email, form.password, form.name)
            setSuccess(true)
        } catch (err) {
            setError(err.message || 'Error al registrarse')
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="text-center py-8 space-y-3">
                <div className="text-5xl">📧</div>
                <h3 className="font-semibold text-slate-900 dark:text-white text-lg">¡Revisa tu email!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Hemos enviado un enlace de confirmación a <strong>{form.email}</strong></p>
                <button onClick={onToggle} className="btn-accent mt-4">Ir al inicio de sesión</button>
            </div>
        )
    }

    return (
        <div className="space-y-5">
            <button
                type="button"
                onClick={signInWithGoogle}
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
                {[
                    { id: 'reg-name', name: 'name', type: 'text', label: 'Nombre', placeholder: 'Tu nombre' },
                    { id: 'reg-email', name: 'email', type: 'email', label: 'Email', placeholder: 'tu@email.com' },
                ].map(({ id, name, type, label, placeholder }) => (
                    <div key={id}>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor={id}>{label}</label>
                        <input id={id} type={type} name={name} className="input-base" placeholder={placeholder}
                            value={form[name]} onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))} required />
                    </div>
                ))}

                {['password', 'confirm'].map((field) => (
                    <div key={field}>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1" htmlFor={`reg-${field}`}>
                            {field === 'password' ? 'Contraseña' : 'Confirmar contraseña'}
                        </label>
                        <div className="relative">
                            <input id={`reg-${field}`} type={showPass ? 'text' : 'password'} className="input-base pr-10"
                                placeholder="••••••••" value={form[field]}
                                onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))} required minLength={6} />
                            {field === 'password' && (
                                <button type="button" onClick={() => setShowPass((v) => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {error && <p className="text-sm text-red-500">{error}</p>}
                <button type="submit" className="btn-accent w-full" disabled={loading}>
                    {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                ¿Ya tienes cuenta?{' '}
                <button onClick={onToggle} className="font-medium hover:underline" style={{ color: 'var(--accent)' }}>
                    Iniciar sesión
                </button>
            </p>
        </div>
    )
}
