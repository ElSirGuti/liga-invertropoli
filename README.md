# Liga Invertropoli

Web de la liga de fútbol 7v7 de oficina: sitio público con tabla de posiciones, estadísticas
de jugador/equipo y plantillas, más un panel de admin para cargar temporadas, equipos,
jugadores y partidos (alineaciones, sustituciones, goles, autogoles y asistencias).

Stack: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase (Postgres, Auth,
Storage) + Vercel.

## Puesta en marcha

1. **Instalar dependencias**

   ```bash
   npm install
   ```

2. **Crear el proyecto de Supabase** en [supabase.com](https://supabase.com/dashboard), y
   copiar `.env.local.example` a `.env.local` con la URL y la anon key del proyecto
   (Project Settings → API).

3. **Correr las migraciones** (`supabase/migrations/0001_init_schema.sql`,
   `0002_rls_policies.sql`, `0003_views.sql`, en ese orden) desde el SQL Editor del
   dashboard de Supabase, o con el CLI:

   ```bash
   npx supabase link --project-ref <tu-project-ref>
   npx supabase db push
   ```

4. **(Opcional) Cargar datos de prueba**: pegar el contenido de `supabase/seed.sql` en el
   SQL Editor para verificar que la tabla de posiciones y las estadísticas de jugador
   calculan bien (incluye un partido con sustitución, gol, asistencia y autogol).

5. **Crear tu usuario admin**: en el dashboard de Supabase, Authentication → Users → Add user
   (con email y contraseña). Copiá el UUID generado y ejecutá en el SQL Editor:

   ```sql
   insert into public.profiles (id, role) values ('<uuid-del-usuario>', 'admin');
   ```

6. **Regenerar los tipos** una vez que el schema esté aplicado (reemplaza los tipos manuales
   de `src/lib/types/database.types.ts`):

   ```bash
   npx supabase gen types typescript --project-id <tu-project-ref> > src/lib/types/database.types.ts
   ```

7. **Correr en local**

   ```bash
   npm run dev
   ```

   Sitio público en `http://localhost:3000`, panel de admin en `/admin/login`.

## Deploy en Vercel

1. Importar el repo en Vercel.
2. Configurar las variables de entorno `NEXT_PUBLIC_SUPABASE_URL` y
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (las mismas de `.env.local`).
3. Deploy. El build de Next.js no requiere configuración adicional.

## Estructura

- `supabase/migrations/` — schema, RLS y vistas de estadísticas/tabla de posiciones.
- `src/lib/queries/` — lecturas reutilizables (Server Components).
- `src/lib/actions/` — Server Actions del panel de admin (con validación Zod).
- `src/app/(public)/` — sitio público.
- `src/app/admin/` — panel de admin (protegido, `(dashboard)` requiere sesión).
