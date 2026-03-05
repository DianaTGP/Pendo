// App.jsx — Enrutador principal (React Router) y proveedores de contexto
// Estructura: AuthProvider → ThemeProvider → BrowserRouter → Routes
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'

// Páginas
import Auth from './pages/Auth'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Calendar from './pages/Calendar'
import Settings from './pages/Settings'

// Layout
import Navbar from './components/ui/Navbar'
import Loader from './components/ui/Loader'

// Ruta protegida: solo accesible con sesión activa
// Redirige a /login si no hay usuario autenticado
function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()
    if (loading) return <Loader text="Verificando sesión..." />
    if (!user) return <Navigate to="/login" replace />
    return (
        <>
            <Navbar />
            {children}
        </>
    )
}

// Componente raíz de la aplicación
export default function App() {
    return (
        // AuthProvider gestiona la sesión de Supabase globalmente
        <AuthProvider>
            {/* ThemeProvider aplica el tema dark/light y color de acento */}
            <ThemeProvider>
                <BrowserRouter>
                    {/* Toasts de confirmación para cada acción del usuario */}
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            className: '',
                            style: {
                                background: 'var(--toast-bg, #1E293B)',
                                color: '#F1F5F9',
                                border: '1px solid rgba(148,163,184,0.2)',
                                borderRadius: 12,
                                fontSize: 14,
                                fontFamily: 'Inter, sans-serif',
                            },
                            success: { iconTheme: { primary: 'var(--accent)', secondary: '#fff' } },
                            error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
                        }}
                    />

                    <Routes>
                        {/* Ruta pública: autenticación */}
                        <Route path="/login" element={<Auth />} />

                        {/* Rutas protegidas: solo accesibles con sesión activa */}
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <Home />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/calendar"
                            element={
                                <ProtectedRoute>
                                    <Calendar />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <Settings />
                                </ProtectedRoute>
                            }
                        />

                        {/* Redirigir cualquier ruta desconocida al dashboard */}
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </BrowserRouter>
            </ThemeProvider>
        </AuthProvider>
    )
}
