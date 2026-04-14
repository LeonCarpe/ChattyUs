# ChattyUS — Instrucciones para Claude

## El proyecto
**ChattyUS** es una aplicación de mensajería/chat. Next.js con internacionalización (i18n), autenticación y base de datos serverless.

## Stack
- **Framework:** Next.js (App Router) · TypeScript
- **Base de datos:** Neon Database (PostgreSQL serverless) — `@neondatabase/serverless`
- **Auth:** NextAuth.js
- **i18n:** next-intl (multiidioma, locale en URL: `/es`, `/en`)
- **Forms:** React Hook Form + Zod
- **Email:** Resend
- **Estilos:** Tailwind CSS + clsx

## Estructura

```
src/
  app/
    [locale]/    # Rutas internacionalizadas (es/en)
    api/         # API routes
  messages/      # Traducciones JSON (i18n)
middleware.ts    # Redirección de locale
schema.sql       # Schema de base de datos (Neon)
seed.sql         # Datos de prueba
```

## i18n
- Las rutas usan `[locale]` — siempre mantener traducciones en `messages/`
- `middleware.ts` gestiona la detección y redirección de idioma
- Locale por defecto: `/es` (ver `next.config.mjs`)

## Base de datos
- Neon Database (PostgreSQL serverless) — se conecta via `@neondatabase/serverless`
- Schema en `schema.sql`, seed en `seed.sql`
- No usar Prisma — queries directas con el driver de Neon

## Arrancar
```bash
npm install
npm run dev    # http://localhost:3000 → redirige a /es
```

Requiere `.env.local` con:
```
DATABASE_URL=        # Neon connection string
NEXTAUTH_SECRET=
NEXTAUTH_URL=
```

## Reglas de código
- Todas las strings visibles al usuario deben ir por `next-intl` (`useTranslations`)
- Auth via NextAuth — no implementar auth custom
- Queries SQL directas (no ORM) — cuidado con SQL injection (usar parámetros preparados)
- Despliegue en Vercel (ver `vercel.json`)
