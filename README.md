# Ruleta Mundial 2026 (Next.js + Supabase)

Aplicación de una sola vista con ruleta de 48 selecciones, gestión de usuarios con imagen y asignación de país por usuario.

## 1) Configurar Supabase

1. Abre SQL Editor en tu proyecto de Supabase.
2. Ejecuta el script [supabase/schema.sql](supabase/schema.sql).

Ese script crea:
- `countries`
- `app_users`
- `country_assignments`
- función `assign_random_country(p_user_id)` para asignación aleatoria sin repetir país.

## 2) Variables de entorno

En `.env` deben existir:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 3) Correr proyecto

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## API (App Router)

- `GET /api/users`: lista usuarios con su país asignado.
- `POST /api/users`: crea usuario (`name`, `email?`, `imageUrl?`).
- `POST /api/spin`: gira y asigna país (`userId`).
