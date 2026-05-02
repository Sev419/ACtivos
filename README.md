# ACtivos - SaaS de Gestión de Propiedades y Edificios (MVP)

Este repositorio contiene la versión estable del MVP (Mínimo Producto Viable) de ACtivos, una plataforma multi-tenant diseñada para manejar eficientemente requerimientos residenciales, incidentes y documentos mediante un flujo asíncrono y automatizado.

![Estado](https://img.shields.io/badge/Estado-MVP_Finalizado-brightgreen)
![Seguridad](https://img.shields.io/badge/Auth-NextAuth.js_v4-blue)
![Framework](https://img.shields.io/badge/Next.js-16_App_Router-black)

---

## 🏢 Arquitectura Multi-tenant
Todo el sistema está estructurado bajo una jerarquía restrictiva en la cual todas las inserciones y lecturas respetan esta validación en el Backend (Server Actions):

- **Tenant:** La compañía inmobiliaria o cliente global.
- **Building (Edificio):** Centro operacional individual dentro del Tenant.
- Cada administrador y cada residente está fuertemente acoplado a ambos, impidiendo el cruce de datos y peticiones. Todos los Server Actions consumen el JWT de manera server-side (`getCurrentAdmin()`).

---

## 🚀 Funcionalidades Principales

### 1. Conserje Virtual Asíncrono (Interfaz Residente)
*   Ubicado en `/chat`, un bot in-browser guía a los usuarios.
*   Autenticación sencilla (por CC/Documento) orientada a UX ágil y sin fricción.
*   Radicación guiada de novedades con número de ticket inmediato.
*   Capacidad para **Consultar el Estado Histórico** de sus reclamos desde el mismo chat, descargando documentos anexos al momento.

### 2. Panel Administrativo Inmobiliario
*   Módulo super-restringido en `/admin`, protegido mediante NextAuth y **Bcrypt** hashing.
*   **Dashboard Estadístico:** Analiza métricas vivas de atención y capacidad operativa.
*   **Gestor de Novedades:** Lista rápida y enrutamiento automatizado.
*   **Gestión Documental Completa:** Archivos locales con protección de Tenant integrados de forma nativa.

---

## 🏗️ Stack Tecnológico

*   **Core:** Next.js 16+ (App Router), React 19, TypeScript.
*   **Seguridad:** NextAuth.js v4, Middleware nativo `(proxy.ts)`, Bcrypt.js.
*   **Diseño:** Tailwind CSS v4, shadcn/ui.
*   **Almacenamiento de Datos:** SQLite (Prisma ORM) listo para migración PostgreSQL.

---

## 💻 Guía de Despliegue Local

### 1. Requerimientos
Asegúrate de clonar el proyecto, luego configurar tu `.env` guiándote del `.env.example` para que existan de manera explícita:
`NEXTAUTH_SECRET`, `NEXTAUTH_URL` y `DATABASE_URL`.

### 2. Instalación e Inicialización
```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

La aplicación estará levantada en `http://localhost:3000`.

---

## 🔑 Credenciales Demo (Fase 7 Aplicada)
Al ejecutar el seed, los contrafuegos bcrypt encriptan contraseñas robustas preestablecidas.
Para **Administración (`localhost:3000/login`)**:

> **Contraseña universal para todas las cuentas admin:** `Admin123*`

Cuentas:
1. `superadmin@activos.com` *(Rol: Superadmin)*
2. `admin.pinos@alfa.com` *(Edificio Los Pinos)*
3. `admin.robles@alfa.com` *(Torre Empresarial Norte)*
4. `admin.bosque@alfa.com` *(Conjunto Res. El Bosque)*

Para el **Residente (`localhost:3000/chat`)**:
*   Ingresa el documento `101`, `102` o `103` e indica Edificio Los Pinos.

---

## ⚠️ Advertencias Adicionales
- La conexión a Auth funciona correctamente con variables definidas en `.env`. 
- **Almacenamiento Local:** Los documentos van a `/public/uploads/requests/` de manera temporal en vez de un entorno S3 de producción.
- **SQLite en Desarrollo:** Toda la BD utiliza esquema de ficheros flat `dev.db`.

---

## 🗺️ Roadmap a Futuro
- [ ] Escenario de Integración Completa de IA para triage documental de daños.
- [ ] Módulo WhatsApp Graph API para el bot integrado.
- [ ] Migración completa de SQLite al Pool de PostgreSQL.
