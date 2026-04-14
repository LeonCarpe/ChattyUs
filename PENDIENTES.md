# ChattyUS — Pendientes (Acciones de Usuario)

> Bugs corregidos automáticamente no están aquí. Esta lista recoge tareas que requieren decisiones o trabajo manual.

---

## 🔴 Crítico

### 1. Rate limiting del registro nunca se aplica
`ranking.ts` define `MAX_SIGNUP_PER_IP_HOUR = 5` pero este valor nunca se usa en `api/auth/signup/route.ts`. El endpoint de registro no tiene ningún límite, lo que permite crear usuarios en masa.
- **Acción:** Añadir rate limiting por IP en el handler de signup. Usar headers `x-forwarded-for` + un store (Redis, Upstash, o Vercel KV) para contar intentos.

### 2. Variables de entorno de Google OAuth no validadas al inicio
Si `GOOGLE_CLIENT_ID` o `GOOGLE_CLIENT_SECRET` no están definidas, la autenticación Google falla en runtime sin mensaje claro.
- **Acción:** Añadir validación en `src/lib/auth.ts` que lance un error claro si las vars de entorno críticas no están configuradas, o documentarlas en `.env.example`.
- **Archivo:** `.env.example` — añadir `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`, `GROQ_API_KEY`

---

## 🟡 Importante

### 3. `CRON_SECRET` no documentado en `.env.example`
Si `CRON_SECRET` no está configurado, `isCronAuthorized()` devuelve `false` para todas las peticiones y los crons nunca se ejecutan (sin error visible).
- **Acción:** Añadir `CRON_SECRET=` a `.env.example` con instrucciones. Verificar que está en los secrets de Vercel.
- **Archivo:** `src/lib/cron-auth.ts`

### 4. Usuarios de Google OAuth sin username no pueden acceder a su perfil
Al registrarse con Google, `username` es `null` hasta que el usuario lo configure. El menú de usuario no muestra el enlace "Mi perfil" si `user.username` es null, pero tampoco hay un flujo para que el usuario cree su username.
- **Acción:** Crear una página `/configurar-perfil` o un modal de onboarding que solicite username al primer login via Google.

### 5. AI bot puede responder a casos ARCHIVED
El cron `ai-respond` filtra `status = 'OPEN'` pero la tabla `cases` tiene el enum `ARCHIVED`. Si un caso se archiva entre el query y el insert, podría quedar inconsistente.
- **Acción:** Es un edge case menor, pero añadir `AND c.status = 'OPEN'` también al INSERT de seguridad, o usar una transacción.

### 6. `flagResponse` no verifica que el usuario no sea el autor del response
Cualquier usuario puede marcar como spam su propia respuesta para activar el auto-flag.
- **Acción:** Añadir en `flagResponse`:
  ```ts
  const resp = await sql`SELECT author_id FROM responses WHERE id = ${responseId} LIMIT 1`
  if (resp[0]?.author_id === userId) throw new Error('No puedes reportar tu propia respuesta')
  ```
- **Archivo:** `src/lib/actions/responses.ts`

### 7. Paginación no resguardada ante valores inválidos
`page = parseInt(sp.page ?? "1", 10)` puede resultar en `NaN` o valores negativos si el parámetro es `?page=abc`.
- **Acción:** Sanitizar: `const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1)`
- **Archivo:** `src/app/[locale]/(main)/casos/page.tsx`

---

## 🟢 Mejoras

### 8. `currentUser: any` en la página del caso
`let currentUser: any = null` en `casos/[id]/page.tsx`. Debería tiperse con el tipo devuelto por `getCurrentUser()`.
- **Acción:** Inferir el tipo: `type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>` y usarlo.
- **Archivo:** `src/app/[locale]/(main)/casos/[id]/page.tsx:37`

### 9. `CaseCard` llama `getLocale()` en cada tarjeta
`CaseCard` es un Server Component async que llama `getLocale()`. Con 12 tarjetas por página son 12 llamadas (aunque estén cacheadas por request). El `locale` ya está disponible en el componente padre.
- **Acción:** Pasar `locale` como prop desde `CasesList` a `CaseCard`.
- **Archivos:** `src/components/case/CaseCard.tsx`, `src/app/[locale]/(main)/casos/page.tsx`

### 10. El usuario dropdown (menú de avatar) no se cierra al hacer click fuera
`userMenuOpen` en el Header no tiene un listener de `click` en el documento para cerrar el menú al hacer click fuera.
- **Acción:** Añadir `useEffect` con listener en `document` que llame `setUserMenuOpen(false)`.
- **Archivo:** `src/components/layout/Header.tsx`

### 11. Sin página de error global en el layout principal
No existe un `error.tsx` para el layout `(main)`. Si una Server Component falla, Next.js usa el error boundary del layout raíz.
- **Acción:** Crear `src/app/[locale]/(main)/error.tsx` con un componente de error amigable. Hay un `error.tsx` solo para `casos/[id]/`.

### 12. No hay meta tags OG para la página de inicio
`src/app/[locale]/(main)/page.tsx` y `casos/page.tsx` no tienen metadata con `openGraph`. El SEO y compartición en redes sociales se beneficiarían de imágenes OG.
- **Acción:** Añadir `export const metadata: Metadata = { openGraph: {...} }` en las páginas principales.

### 13. Sin tests automatizados
No hay configuración de testing (Jest, Vitest, Playwright).
- **Acción:** Añadir tests para al menos: `computeQualityScore`, `moderateText`, la lógica de rate limiting, y el flujo de creación/resolución de casos.
