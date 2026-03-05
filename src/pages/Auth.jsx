// Página de autenticación: alterna entre LoginForm y RegisterForm
import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'

export default function Auth() {
    const { user, loading } = useAuth()
    const [isLogin, setIsLogin] = useState(true)

    // Si ya hay sesión activa, redirigir al dashboard
    if (!loading && user) return <Navigate to="/dashboard" replace />

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC] dark:bg-[#0F172A]">
            {/* Fondo decorativo */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: 'var(--accent)' }} />
                <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: 'var(--accent)' }} />
            </div>

            <div className="relative w-full max-w-md animate-slide-up">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl text-white font-bold text-2xl mb-4 shadow-xl"
                        style={{ backgroundColor: 'var(--accent)' }}>
                        P
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Pendo</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Gestión de tareas minimalista & moderna</p>
                </div>

                {/* Card de formulario */}
                <div className="card p-8 shadow-xl">
                    <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
                        {['Iniciar sesión', 'Registrarse'].map((tab, i) => (
                            <button
                                key={tab}
                                onClick={() => setIsLogin(i === 0)}
                                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${(isLogin ? i === 0 : i === 1)
                                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {isLogin
                        ? <LoginForm onToggle={() => setIsLogin(false)} />
                        : <RegisterForm onToggle={() => setIsLogin(true)} />
                    }
                </div>
            </div>
        </div>
    )
}
