# ACtivos

ACtivos es un MVP SaaS multi-tenant para administración de edificios. Permite que residentes creen y consulten solicitudes desde un chatbot, mientras los administradores gestionan tickets, residentes, documentos y alertas desde un panel privado.

El proyecto está en estado **predeploy**: el MVP local está funcional, con build y lint limpios. Antes de producción real queda pendiente migrar la base de datos a PostgreSQL y mover los documentos a storage externo.

## Stack técnico

- Next.js 16 App Router
- React 19
- TypeScript
- Prisma 5
- SQLite en desarrollo local
- NextAuth v4 para autenticación administrativa
- bcryptjs para hash de contraseñas
- Tailwind CSS v4
- Componentes estilo shadcn/ui

## Funcionalidades principales

- Chatbot residente en `/chat`.
- Validación residente robusta con edificio, código de usuario o documento, correo o celular, y contraseña.
- Creación de solicitudes por subflujos:
  - Reportar daño o mantenimiento
  - Solicitar documentos
  - Solicitud de convivencia
  - Autorización o ingreso
  - Contactar administración
  - Consultar mis solicitudes
- Panel admin protegido por NextAuth en `/admin`.
- Bandejas administrativas por estado:
  - Entrantes
  - En trámite
  - Historial
- Ruta guiada de gestión en el detalle del ticket.
- Gestión de residentes desde `/admin/residents`.
- Documentos por solicitud con validación multi-tenant.
- Alertas visuales y sonoras opcionales para solicitudes nuevas.
- Seguridad multi-tenant en Server Actions mediante scope por tenant y edificio.

## Requisitos

- Node.js 20 recomendado.
- npm.
- SQLite para desarrollo local.
- Variables de entorno configuradas en `.env`.

## Variables de entorno

Copia `.env.example` a `.env` y configura los valores locales:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-secure-random-secret"
```

Variables requeridas:

- `DATABASE_URL`: URL de conexión Prisma. En local usa SQLite.
- `NEXTAUTH_URL`: URL base de la app para NextAuth.
- `NEXTAUTH_SECRET`: secreto obligatorio para firmar sesiones JWT. No debe subirse al repositorio.

## Instalación local

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

En Windows PowerShell, si no usas `cp`:

```powershell
Copy-Item .env.example .env
```

La aplicación local queda disponible en:

```text
http://localhost:3000
```

## Scripts disponibles

```bash
npm run dev              # servidor de desarrollo
npm run build            # build de producción
npm run start            # inicia build de producción
npm run lint             # ESLint
npm run prisma:generate  # genera Prisma Client
npm run prisma:migrate   # aplica migraciones en desarrollo
npm run prisma:deploy    # aplica migraciones en deploy
npm run prisma:seed      # carga datos demo
npm run prisma:studio    # abre Prisma Studio
```

## Credenciales demo

Estos datos son ficticios y solo deben usarse en desarrollo o demo.

### Administradores

Ruta: `/login`

Contraseña demo para administradores:

```text
Admin123*
```

Cuentas:

- `superadmin@activos.com`
- `admin.pinos@alfa.com`
- `admin.bosque@alfa.com`
- `admin.robles@alfa.com`

### Residentes

Ruta: `/chat`

Contraseña demo para residentes:

```text
Residente123*
```

Ejemplos:

- Edificio Los Pinos:
  - Código: `PINOS-101`
  - Documento: `101`
  - Contacto: `ana.residente.demo@activos.local`
- Edificio Los Pinos:
  - Código: `PINOS-102`
  - Documento: `102`
  - Contacto: `luis.residente.demo@activos.local`
- Conjunto Residencial El Bosque:
  - Código: `BOSQUE-103`
  - Documento: `103`
  - Contacto: `maria.propietaria.demo@activos.local`

## Rutas principales

- `/`: landing pública.
- `/chat`: portal residente.
- `/login`: login administrativo.
- `/admin`: dashboard administrativo.
- `/admin/requests`: bandejas de solicitudes.
- `/admin/requests/[id]`: detalle y gestión de ticket.
- `/admin/residents`: gestión de residentes.

## Flujo E2E recomendado

1. Entrar a `/chat`.
2. Seleccionar edificio.
3. Validar residente con código/documento, contacto y contraseña.
4. Crear ticket documental.
5. Crear ticket de mantenimiento.
6. Consultar historial como residente.
7. Entrar a `/login` como admin del edificio.
8. Revisar tickets nuevos en Entrantes.
9. Abrir un ticket y seguir la ruta de gestión.
10. Cambiar estado a En revisión.
11. Responder al residente.
12. Cerrar el ticket.
13. Confirmar que sale de Entrantes y aparece en Historial.
14. Verificar que otro admin no pueda ver tickets ni residentes ajenos.

## Advertencias predeploy

- SQLite es solo para desarrollo local o demo. Para producción se recomienda PostgreSQL.
- `public/uploads` es almacenamiento local temporal. En producción se debe usar storage externo como Vercel Blob, Supabase Storage, Cloudflare R2 o S3.
- `prisma/seed.ts` es destructivo: borra datos antes de crear demo. No debe ejecutarse contra producción.
- `.env` nunca debe subirse al repositorio.
- `.env.example` debe contener solo placeholders seguros.
- Las credenciales demo no son credenciales productivas.

## Estado de despliegue

Estado actual: **predeploy**.

Pendiente antes de producción:

- Migrar SQLite a PostgreSQL.
- Crear migraciones completas para deploy fresh.
- Migrar documentos de filesystem local a storage externo.
- Separar seed demo de cualquier operación productiva.
- Ejecutar smoke E2E en staging.
