# MVP Chatbot de Gestión de Propiedades

Este es un MVP de chatbot y administración de tickets para inmuebles multi-inquilino. Construido con Next.js 14, Tailwind CSS, Prisma y SQLite.

## Requisitos previos
- Node.js v18 o superior
- NPM

## Instrucciones de Instalación

1. Clona este proyecto o asegúrate de tener los archivos listos de la Fase 1.
2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicializa la base de datos y corre los *seeds* (Semillas):
   La base de datos está con SQLite para pruebas locales y ya incluye datos, pero puedes resetearlos con:
   ```bash
   npx prisma db push --force-reset
   npx prisma db seed
   ```

## Ejecución Local

Para levantar el entorno en desarrollo:

```bash
npm run dev
```

La aplicación estará corriendo en `http://localhost:3000`.

## Semillas Generadas (Pruebas)
Para probar la app cuando se implemente en la Fase 3 y 4, la base de datos contiene lo siguiente:
- **Residente de prueba 1**: Documento: `101` (Pertenece a Edificio Los Pinos)
- **Residente de prueba 2**: Documento: `102` (Pertenece a Edificio Los Pinos)
- **Admin de prueba**: Correo `admin.pinos@alfa.com` o documento `10001000` (Edificio Los Pinos).

## Notas Técnicas
Este proyecto está preparado para migrar a PostgreSQL: solo tienes que cambiar el provider de sqlite a postgresql en `prisma/schema.prisma` y apuntar a ti string de conexión usando `DATABASE_URL` en un archivo `.env`.
