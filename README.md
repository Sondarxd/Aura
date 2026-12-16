# Aura HR – Clima laboral

Aplicación React + Vite + Tailwind. Hoy es solo interfaz: los datos vienen de
`src/data/mockData.ts`, viven en la memoria del navegador y se pierden al recargar.
No hay servidor, base de datos ni envío real de correos.

## Correr en local

1. `npm install`
2. `npm run dev` (o doble clic en `iniciar_app.bat`) y abre http://localhost:3000

## Publicar en Hostinger (sitio estático)

1. `npm run build` → genera la carpeta `dist/` (incluye `.htaccess`).
2. En hPanel → Administrador de archivos, entra a `public_html` del dominio.
3. Sube **el contenido** de `dist/` (`index.html`, `assets/`, `.htaccess`), no la carpeta `dist` en sí.
   Si no ves `.htaccess`, activa "mostrar archivos ocultos".
4. Activa el SSL del dominio en hPanel y abre el sitio.

Cada cambio: repetir `npm run build` y volver a subir `dist/`.
