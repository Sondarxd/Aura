<?php
// Aura HR · crea el primer superadministrador. Úsalo una vez y BÓRRALO del servidor.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

header('Content-Type: text/html; charset=utf-8');
header('X-Frame-Options: DENY');
$cfg = aura_config();
$msg = ''; $ok = false;

$hasAdmin = (bool)db()->query("SELECT 1 FROM users WHERE role = 'superadmin' LIMIT 1")->fetch();
$setupKey = (string)($cfg['setup_key'] ?? '');
$keyIsDefault = $setupKey === '' || str_starts_with($setupKey, 'CAMBIAR');

if ($hasAdmin) {
    $msg = 'Ya existe un superadministrador. Borra este archivo (api/install.php) del servidor.';
} elseif ($keyIsDefault) {
    $msg = 'Primero cambia "setup_key" en aura-config.php por una frase larga al azar.';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $key = client_key('install');
    if (rate_limited($key, 5, 15)) {
        $msg = 'Demasiados intentos. Espera 15 minutos.';
    } elseif (!hash_equals($setupKey, (string)($_POST['setup_key'] ?? ''))) {
        rate_hit($key);
        $msg = 'La clave de instalación no coincide con la de aura-config.php.';
    } else {
        $name = trim((string)($_POST['name'] ?? ''));
        $email = mb_strtolower(trim((string)($_POST['email'] ?? '')));
        $pass = (string)($_POST['password'] ?? '');
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $msg = 'Escribe un nombre y un correo válido.';
        } elseif (mb_strlen($pass) < 12) {
            $msg = 'La contraseña debe tener al menos 12 caracteres.';
        } else {
            db()->prepare('INSERT INTO users (id, company_id, name, email, password_hash, role, must_change_password) VALUES (?,?,?,?,?,?,0)')
                ->execute([new_id('usr'), null, mb_substr($name, 0, 160), $email, password_hash($pass, PASSWORD_DEFAULT), 'superadmin']);
            audit(null, 'Instalación', 'Sistema', "Superadministrador creado: $email.", 'success');
            $ok = true;
            $msg = 'Listo. Ya puedes ingresar a la app. Ahora borra api/install.php del servidor.';
        }
    }
}
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
?>
<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Instalar Aura HR</title>
<style>body{font-family:system-ui,sans-serif;background:#0B1C30;color:#fff;display:flex;justify-content:center;padding:40px 16px}
form,.box{background:#13253d;padding:24px;border-radius:14px;max-width:380px;width:100%}label{display:block;font-size:13px;margin:12px 0 4px}
input{width:100%;padding:10px;border-radius:8px;border:1px solid #334;box-sizing:border-box}button{margin-top:18px;width:100%;padding:11px;border:0;border-radius:8px;background:#D9531E;color:#fff;font-weight:700}
.msg{background:#1e3a5f;padding:10px;border-radius:8px;font-size:13px;margin-bottom:8px}</style></head><body>
<?php if ($hasAdmin || $ok || $keyIsDefault): ?>
  <div class="box"><h2>Aura HR</h2><div class="msg"><?= $h($msg) ?></div></div>
<?php else: ?>
  <form method="post" autocomplete="off">
    <h2>Crear superadministrador</h2>
    <?php if ($msg): ?><div class="msg"><?= $h($msg) ?></div><?php endif; ?>
    <label>Clave de instalación (setup_key)</label><input type="password" name="setup_key" required>
    <label>Nombre</label><input name="name" required>
    <label>Correo</label><input type="email" name="email" required>
    <label>Contraseña (mínimo 12 caracteres)</label><input type="password" name="password" minlength="12" required>
    <button type="submit">Crear</button>
  </form>
<?php endif; ?>
</body></html>
