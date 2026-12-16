<?php
declare(strict_types=1);

// ---------- Configuración ----------
function aura_config(): array {
    static $cfg = null;
    if ($cfg !== null) return $cfg;
    $candidates = [
        dirname(__DIR__, 3) . '/aura-config.php', // junto a public_html (recomendado)
        dirname(__DIR__) . '/config.php',         // public_html/api/config.php
    ];
    foreach ($candidates as $file) {
        if (is_file($file)) { $cfg = require $file; break; }
    }
    if (!is_array($cfg)) {
        json_error(500, 'Falta la configuración del servidor (aura-config.php).');
    }
    date_default_timezone_set($cfg['timezone'] ?? 'America/Guayaquil');
    return $cfg;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = aura_config()['db'];
    try {
        $pdo = new PDO(
            "mysql:host={$c['host']};dbname={$c['name']};charset=utf8mb4",
            $c['user'], $c['password'],
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    } catch (Throwable $e) {
        error_log('Aura DB: ' . $e->getMessage());
        json_error(500, 'No se pudo conectar a la base de datos.');
    }
    return $pdo;
}

// ---------- Respuestas JSON ----------
function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_error(int $code, string $msg): void {
    json_out(['error' => $msg], $code);
}

function body(): array {
    static $b = null;
    if ($b !== null) return $b;
    $raw = file_get_contents('php://input') ?: '';
    $b = $raw === '' ? [] : json_decode($raw, true);
    if (!is_array($b)) json_error(400, 'Solicitud no válida.');
    return $b;
}

function str_in(array $src, string $key, int $max = 200, bool $required = false): string {
    $v = isset($src[$key]) && is_scalar($src[$key]) ? trim((string)$src[$key]) : '';
    if ($required && $v === '') json_error(422, "Falta el campo $key.");
    return mb_substr($v, 0, $max);
}

function list_in(array $src, string $key, array $fallback): array {
    $v = $src[$key] ?? null;
    if (!is_array($v)) return $fallback;
    $out = [];
    foreach ($v as $item) {
        if (!is_scalar($item)) continue;
        $s = mb_substr(trim((string)$item), 0, 120);
        if ($s !== '' && !in_array($s, $out, true)) $out[] = $s;
    }
    return $out ?: $fallback;
}

// ---------- Sesión y seguridad ----------
function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('aura_sid');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

// Las peticiones que cambian datos deben traer la cabecera X-Aura (la pone el
// frontend). Un sitio ajeno no puede añadirla sin permiso del navegador (CSRF).
function require_write_request(): void {
    if (($_SERVER['HTTP_X_AURA'] ?? '') !== '1') json_error(403, 'Solicitud rechazada.');
}

function client_key(string $scope, string $extra = ''): string {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    return hash('sha256', $scope . '|' . $ip . '|' . mb_strtolower($extra) . '|' . (aura_config()['setup_key'] ?? ''));
}

function rate_limited(string $key, int $max, int $minutes): bool {
    $pdo = db();
    $pdo->prepare('DELETE FROM rate_limits WHERE created_at < (NOW() - INTERVAL 1 DAY)')->execute();
    $st = $pdo->prepare('SELECT COUNT(*) FROM rate_limits WHERE k = ? AND created_at > (NOW() - INTERVAL ? MINUTE)');
    $st->execute([$key, $minutes]);
    return (int)$st->fetchColumn() >= $max;
}

function rate_hit(string $key): void {
    db()->prepare('INSERT INTO rate_limits (k) VALUES (?)')->execute([$key]);
}

function rate_clear(string $key): void {
    db()->prepare('DELETE FROM rate_limits WHERE k = ?')->execute([$key]);
}

function new_id(string $prefix): string {
    return $prefix . '-' . bin2hex(random_bytes(6));
}

function temp_password(): string {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    $p = '';
    for ($i = 0; $i < 12; $i++) $p .= $alphabet[random_int(0, strlen($alphabet) - 1)];
    return 'Aura-' . $p;
}

// ---------- Usuario actual ----------
function current_user(): ?array {
    start_session();
    $id = $_SESSION['uid'] ?? null;
    if (!$id) return null;
    $st = db()->prepare(
        'SELECT u.*, c.name AS company_name, c.access_status AS company_status, c.access_expires_at
           FROM users u LEFT JOIN companies c ON c.id = u.company_id WHERE u.id = ?'
    );
    $st->execute([$id]);
    $u = $st->fetch();
    if (!$u || $u['status'] !== 'active' || !company_allows_login($u)) {
        $_SESSION = [];
        session_destroy();
        return null;
    }
    return $u;
}

function company_allows_login(array $u): bool {
    if ($u['role'] === 'superadmin') return true;
    if (!$u['company_id'] || $u['company_status'] !== 'active') return false;
    return $u['access_expires_at'] >= date('Y-m-d');
}

function require_user(): array {
    $u = current_user();
    if (!$u) json_error(401, 'Tu sesión terminó. Vuelve a ingresar.');
    if ((int)$u['must_change_password'] === 1 && ($GLOBALS['AURA_ALLOW_PENDING_PASSWORD'] ?? false) !== true) {
        json_error(403, 'Debes cambiar tu contraseña temporal antes de continuar.');
    }
    return $u;
}

function require_superadmin(): array {
    $u = require_user();
    if ($u['role'] !== 'superadmin') json_error(403, 'Solo el superadministrador puede hacer esto.');
    return $u;
}

function can_manage_company(array $u, string $companyId): bool {
    return $u['role'] === 'superadmin'
        || ($u['role'] === 'company_admin' && $u['company_id'] === $companyId);
}

function can_view_company(array $u, string $companyId): bool {
    return $u['role'] === 'superadmin' || $u['company_id'] === $companyId;
}

function session_payload(array $u): array {
    return [
        'id' => $u['id'],
        'name' => $u['name'],
        'email' => $u['email'],
        'role' => $u['role'],
        'companyId' => $u['company_id'],
        'companyName' => $u['company_name'] ?? null,
        'mustChangePassword' => (int)$u['must_change_password'] === 1,
    ];
}

// ---------- Auditoría ----------
function audit(?string $companyId, string $userLabel, string $role, string $action, string $status = 'info'): void {
    db()->prepare('INSERT INTO audit_logs (company_id, user_label, role, action, status) VALUES (?,?,?,?,?)')
        ->execute([$companyId, mb_substr($userLabel, 0, 200), $role, $action, $status]);
}

function user_label(array $u): string {
    $roles = ['superadmin' => 'SuperAdmin', 'company_admin' => 'Administrador', 'company_viewer' => 'Visualizador'];
    return $u['name'] . ' (' . ($roles[$u['role']] ?? $u['role']) . ')';
}

function relative_time(string $datetime): string {
    $diff = time() - strtotime($datetime);
    if ($diff < 60) return 'Hace un instante';
    if ($diff < 3600) { $m = intdiv($diff, 60); return "Hace $m " . ($m === 1 ? 'minuto' : 'minutos'); }
    if ($diff < 86400) { $h = intdiv($diff, 3600); return "Hace $h " . ($h === 1 ? 'hora' : 'horas'); }
    if ($diff < 172800) return 'Ayer';
    if ($diff < 30 * 86400) return 'Hace ' . intdiv($diff, 86400) . ' días';
    return date('d/m/Y', strtotime($datetime));
}
