<?php
// Aura HR · configuración del servidor.
//
// Copia este archivo como "aura-config.php" en la carpeta de tu cuenta, FUERA de
// public_html (en Hostinger: /home/USUARIO/domains/TU-DOMINIO/aura-config.php,
// es decir, al lado de public_html). Así nunca queda accesible desde internet.
// Si no puedes, guárdalo como public_html/api/config.php (el .htaccess lo bloquea).
//
// Nunca subas este archivo con datos reales a GitHub.

return [
    'db' => [
        'host'     => 'localhost',
        'name'     => 'u000000000_aura',     // nombre de la base creada en hPanel
        'user'     => 'u000000000_aura',     // usuario de la base
        'password' => 'CAMBIAR',             // contraseña del usuario de la base
    ],

    // Dirección pública de la app, sin barra final. Se usa para el enlace de la encuesta.
    'app_url' => 'https://tu-dominio.com',

    // Clave para abrir api/install.php y crear el primer superadministrador.
    // Pon una frase larga al azar. Borra install.php después de usarlo.
    'setup_key' => 'CAMBIAR-por-una-frase-larga-al-azar',

    // Correo saliente (opcional). En Hostinger, "from" debe ser un buzón de tu dominio.
    'mail' => [
        'enabled'   => false,
        'from'      => 'no-reply@tu-dominio.com',
        'from_name' => 'Aura HR',
    ],

    // Zona horaria para fechas y vencimientos.
    'timezone' => 'America/Guayaquil',
];
