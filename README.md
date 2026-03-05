# Pendo — Gestión de Tareas

> Aplicación web de gestión de tareas minimalista, moderna y con analytics avanzados. SPA construida con React + Vite + Supabase.

![Pendo](.github/screenshot.png)

---

## 🚀 Tecnologías

| Capa          | Tecnología                       |
|---------------|----------------------------------|
| Frontend      | React 18 + Vite + Tailwind CSS   |
| Auth y DB     | Supabase (Auth + Realtime + RLS) |
| Calendario    | Google Calendar API (OAuth 2.0)  |
| Gráficos      | Recharts                         |
| Íconos        | Lucide React                     |
| Notificaciones| react-hot-toast + Web Push API + Resend |
| Despliegue    | Vercel                           |

---

## ⚡ Inicio rápido

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/pendo.git
cd pendo

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales (ver sección de configuración abajo)

# 4. Iniciar en modo desarrollo
npm run dev
# Abre http://localhost:5173
```

---

## 🗃️ Configuración de Supabase

### 1. Crear proyecto en Supabase
Visita [supabase.com](https://supabase.com) → Nuevo proyecto.

### 2. Ejecutar el script SQL
En el editor SQL de Supabase, ejecuta el siguiente script:

```sql
-- Tabla principal de tareas
CREATE TABLE tasks (
  id                UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id           UUID        REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT        NOT NULL,
  description       TEXT,
  completed         BOOLEAN     DEFAULT FALSE,
  priority          TEXT        CHECK (priority IN ('alta','media','baja')) DEFAULT 'media',
  category          TEXT        CHECK (category IN ('trabajo','personal','estudio','otro')) DEFAULT 'personal',
  due_date          TIMESTAMPTZ,
  calendar_event_id TEXT,
  shared_with       UUID[],
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shared_lists (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id   UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  member_id  UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_stats (
  user_id         UUID    REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  total_xp        INTEGER DEFAULT 0,
  level           INTEGER DEFAULT 1,
  streak_days     INTEGER DEFAULT 0,
  last_active     DATE,
  total_completed INTEGER DEFAULT 0,
  badges          JSONB   DEFAULT '[]'
);

CREATE TABLE user_preferences (
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  theme      TEXT DEFAULT 'dark',
  accent     TEXT DEFAULT 'violet',
  email_notif BOOLEAN DEFAULT TRUE,
  push_notif  BOOLEAN DEFAULT TRUE
);

ALTER TABLE tasks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_lists     ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats       ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_or_shared_tasks" ON tasks FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = ANY(shared_with));
CREATE POLICY "insert_own_tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_or_shared_tasks" ON tasks FOR UPDATE
  USING (auth.uid() = user_id OR auth.uid() = ANY(shared_with));
CREATE POLICY "delete_own_tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "select_shared_lists" ON shared_lists FOR SELECT
  USING (auth.uid() = owner_id OR auth.uid() = member_id);
CREATE POLICY "insert_shared_lists" ON shared_lists FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "delete_shared_lists" ON shared_lists FOR DELETE USING (auth.uid() = owner_id);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 3. Habilitar Google OAuth en Supabase
- Authentication → Providers → Google
- Agrega tu `Client ID` y `Client Secret` de Google Cloud

### 4. Copiar credenciales al .env
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## 📅 Configuración de Google Calendar API

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Crea un proyecto → APIs & Services → Enable APIs
3. Busca y habilita **Google Calendar API**
4. Credentials → Create Credentials → OAuth 2.0 Client ID
   - Tipo: Web Application
   - Authorized redirect URIs: `https://tu-url.supabase.co/auth/v1/callback`
5. Copia el `Client ID` y `Client Secret` → configura en Supabase (paso anterior)

```
VITE_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
VITE_GOOGLE_API_KEY=AIzaSy...
```

---

## 📧 Configuración de Resend (emails)

1. Crea cuenta en [resend.com](https://resend.com)
2. API Keys → Create API Key
3. Agrega al `.env`:
```
VITE_RESEND_API_KEY=re_xxxxx
```

---

## 🌍 Variables de entorno requeridas

| Variable | Descripción |
|----------|-------------|
| `VITE_SUPABASE_URL` | URL de tu proyecto en Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave anon pública de Supabase |
| `VITE_GOOGLE_CLIENT_ID` | Client ID de Google OAuth |
| `VITE_GOOGLE_API_KEY` | API Key de Google Cloud |
| `VITE_RESEND_API_KEY` | API Key de Resend para emails |
| `VITE_VAPID_PUBLIC_KEY` | Clave pública VAPID para push |

---

## 🚀 Despliegue en Vercel

1. Push del repositorio a GitHub
2. Importa el proyecto en [vercel.com](https://vercel.com)
3. Agrega todas las variables de entorno en Settings → Environment Variables
4. Deploy automático en cada push a `main`

---

## ✨ Características

- ✅ **CRUD completo** de tareas con filtros, búsqueda en tiempo real y ordenamiento
- 🔴🟡🟢 **Prioridades** con colores: Alta · Media · Baja
- 📊 **Dashboard** con 4 gráficos: barras, dona, línea y análisis por prioridad
- 🎮 **Gamificación**: XP, niveles, raca diaria y 6 badges desbloqueables
- 📅 **Google Calendar**: sincronización bidireccional de tareas con due_date
- 🤝 **Colaboración**: compartir categorías de tareas con otros usuarios
- 🔔 **Notificaciones**: push via Web Push API + emails via Resend
- 🌙 **Tema Dark/Light** con acento personalizable (4 colores)
- ⚡ **Realtime**: cambios instantáneos vía Supabase Realtime
- 📱 **Responsive**: sidebar en desktop, bottom nav en mobile

---

## 📸 Capturas

> Agrega aquí capturas de pantalla del proyecto en desktop y mobile.

---

## 🔒 Seguridad

Todas las rutas están protegidas con Row Level Security (RLS) de Supabase.
Cada usuario solo puede ver y editar sus propias tareas o aquellas compartidas explícitamente con él.
