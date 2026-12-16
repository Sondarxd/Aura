# Aura HR – Clima laboral

Aplicación React + Vite + Tailwind con un servidor en PHP y MySQL (carpeta `public/api`).
Guarda empresas, usuarios, encuestas y respuestas en una base de datos real.

- **Login real:** contraseñas guardadas con `password_hash`; nada de claves en el código.
- **Encuesta por enlace:** cada empresa tiene un enlace `https://tu-dominio.com/?encuesta=TOKEN`.
  Las respuestas son anónimas: no se guarda IP ni hora exacta, solo la fecha.
- **Anonimato:** los cortes con menos respuestas que el umbral de la empresa no se muestran.
- **Correos:** opcionales, con `mail()` de PHP (se activan en la config).

## Estructura

| Ruta | Qué es |
| --- | --- |
| `src/` | Interfaz (React). |
| `public/api/` | Servidor PHP. Vite lo copia tal cual a `dist/api/`. |
| `public/api/config.example.php` | Ejemplo de configuración (sin datos reales). |
| `sql/aura.sql` | Tablas de la base y la encuesta base. Se importa una sola vez. |

## Publicar en Hostinger

1. **Base de datos.** hPanel → Bases de datos → MySQL: crea una base y un usuario con
   contraseña. Anota los tres datos (Hostinger les pone un prefijo tipo `u123456789_`).
2. **Tablas.** Entra a phpMyAdmin de esa base → Importar → elige `sql/aura.sql` → Continuar.
3. **Configuración.** Copia `public/api/config.example.php` como `aura-config.php`, llena
   los datos de la base, tu dominio en `app_url` y una frase larga en `setup_key`.
   Súbelo en el Administrador de archivos **al lado** de `public_html` (no dentro).
   Si no puedes, súbelo como `public_html/api/config.php`; el `.htaccess` lo bloquea.
4. **Archivos.** En tu PC: `npm install` y `npm run build`. Sube **el contenido** de `dist/`
   a `public_html` (`index.html`, `assets/`, `api/`, `.htaccess`). Activa "mostrar archivos
   ocultos" si no ves los `.htaccess`.
5. **SSL.** Actívalo en hPanel para el dominio. El `.htaccess` redirige a HTTPS.
6. **Primer administrador.** Abre `https://tu-dominio.com/api/install.php`, escribe la
   `setup_key` y crea tu superadministrador. Luego **borra `api/install.php`** del servidor.
7. **Entrar.** Abre el dominio, inicia sesión y crea la primera empresa. Al crear un usuario
   se muestra una contraseña temporal una sola vez; la persona la cambia al entrar.
8. **Correos (opcional).** Crea un buzón del dominio (por ejemplo `no-reply@tu-dominio.com`),
   ponlo en `mail.from` y cambia `mail.enabled` a `true`.

Cada cambio en la interfaz: `npm run build` y volver a subir `dist/`. La base y
`aura-config.php` no se tocan.

## Correr en local

Necesitas Node, PHP 8 con `pdo_mysql` y MySQL o MariaDB.

1. Crea una base, importa `sql/aura.sql` y copia `public/api/config.example.php` como
   `aura-config.php` en la raíz del proyecto, con tus datos locales (está en `.gitignore`).
2. `php -S 127.0.0.1:8000 -t public` (servidor de la API).
3. En otra terminal: `npm install` y `npm run dev` (o `iniciar_app.bat`), y abre
   http://localhost:3000. Vite reenvía `/api` al servidor PHP.
4. Abre http://localhost:3000/api/install.php para crear tu superadministrador.

## Pendiente

- Enlaces de encuesta por persona y de un solo uso (hoy el enlace es por empresa).
- Alertas de desgaste (burnout) calculadas con datos reales.
