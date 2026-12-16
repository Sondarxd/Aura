<?php
// Aura HR · API. Todas las llamadas van a /api/index.php?r=ACCION
declare(strict_types=1);

require __DIR__ . '/_lib/bootstrap.php';
require __DIR__ . '/_lib/data.php';
require __DIR__ . '/_lib/mailer.php';

set_exception_handler(function (Throwable $e) {
    error_log('Aura API: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    json_error(500, 'Error interno del servidor.');
});

aura_config();
$route = $_GET['r'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST') require_write_request();

$GLOBALS['AURA_ALLOW_PENDING_PASSWORD'] = in_array($route, ['me', 'logout', 'change_password'], true);

switch ("$method $route") {

// ---------------- Sesión ----------------
case 'GET me': {
    $u = current_user();
    json_out(['user' => $u ? session_payload($u) : null]);
}

case 'POST login': {
    $b = body();
    $email = mb_strtolower(str_in($b, 'email', 190, true));
    $pass = isset($b['password']) && is_string($b['password']) ? $b['password'] : '';
    $key = client_key('login', $email);
    if (rate_limited($key, 8, 15)) json_error(429, 'Demasiados intentos. Espera 15 minutos y vuelve a probar.');

    $st = db()->prepare('SELECT u.*, c.name AS company_name, c.access_status AS company_status, c.access_expires_at
                           FROM users u LEFT JOIN companies c ON c.id = u.company_id WHERE u.email = ?');
    $st->execute([$email]);
    $u = $st->fetch();
    $hash = $u['password_hash'] ?? '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';
    if (!password_verify($pass, $hash) || !$u) {
        rate_hit($key);
        json_error(401, 'Correo o contraseña incorrectos.');
    }
    if ($u['status'] !== 'active') json_error(403, "Acceso denegado: el usuario {$u['name']} está suspendido.");
    if (!company_allows_login($u)) json_error(403, "Acceso denegado: la suscripción de {$u['company_name']} está suspendida o vencida.");

    rate_clear($key);
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    }
    start_session();
    session_regenerate_id(true);
    $_SESSION['uid'] = $u['id'];
    db()->prepare('UPDATE users SET last_login = NOW() WHERE id = ?')->execute([$u['id']]);
    json_out(['user' => session_payload($u)]);
}

case 'POST logout': {
    start_session();
    $_SESSION = [];
    session_destroy();
    json_out(['ok' => true]);
}

case 'POST change_password': {
    $u = current_user();
    if (!$u) json_error(401, 'Tu sesión terminó. Vuelve a ingresar.');
    $b = body();
    $current = is_string($b['current'] ?? null) ? $b['current'] : '';
    $new = is_string($b['new'] ?? null) ? $b['new'] : '';
    if (!password_verify($current, $u['password_hash'])) json_error(422, 'La contraseña actual no es correcta.');
    if (mb_strlen($new) < 10) json_error(422, 'La nueva contraseña debe tener al menos 10 caracteres.');
    if ($new === $current) json_error(422, 'La nueva contraseña debe ser distinta de la actual.');
    db()->prepare('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?')
        ->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
    session_regenerate_id(true);
    $u['must_change_password'] = 0;
    json_out(['user' => session_payload($u)]);
}

// ---------------- Datos del panel ----------------
case 'GET bootstrap': {
    $u = require_user();
    if ($u['role'] === 'superadmin') {
        $rows = db()->query('SELECT * FROM companies ORDER BY created_at DESC')->fetchAll();
    } else {
        $st = db()->prepare('SELECT * FROM companies WHERE id = ?');
        $st->execute([$u['company_id']]);
        $rows = $st->fetchAll();
    }
    $companies = []; $surveys = [];
    foreach ($rows as $c) {
        $co = company_out($c, $u);
        $companies[] = $co;
        $s = survey_for_company($c['id']);
        $s['totalInvited'] = $co['totalEmployees'];
        $s['totalAnswered'] = $co['totalResponses'];
        $s['anonymityThreshold'] = $co['minAnonymityThreshold'];
        $surveys[$c['id']] = $s;
    }
    if ($u['role'] === 'superadmin') {
        $logs = db()->query('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100')->fetchAll();
    } else {
        $st = db()->prepare('SELECT * FROM audit_logs WHERE company_id = ? ORDER BY id DESC LIMIT 100');
        $st->execute([$u['company_id']]);
        $logs = $st->fetchAll();
    }
    $auditLogs = array_map(fn($l) => [
        'id' => 'log-' . $l['id'],
        'user' => $l['user_label'],
        'role' => $l['role'],
        'action' => $l['action'],
        'time' => relative_time($l['created_at']),
        'status' => $l['status'],
    ], $logs);
    json_out(['user' => session_payload($u), 'companies' => $companies, 'surveys' => $surveys ?: new stdClass(), 'auditLogs' => $auditLogs]);
}

case 'GET results': {
    $u = require_user();
    $id = str_in($_GET, 'companyId', 40, true);
    if (!can_view_company($u, $id)) json_error(403, 'No tienes acceso a esta empresa.');
    $c = load_company($id);
    json_out(company_results($c, [
        'department' => str_in($_GET, 'department', 120),
        'sede' => str_in($_GET, 'sede', 120),
        'modalidad' => str_in($_GET, 'modalidad', 60),
        'turno' => str_in($_GET, 'turno', 120),
    ]));
}

// ---------------- Empresas ----------------
case 'POST create_company': {
    $u = require_superadmin();
    $b = body();
    $name = str_in($b, 'name', 160, true);
    $slugBase = trim(preg_replace('/[^a-z0-9]+/', '-', mb_strtolower(iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $name) ?: $name)), '-') ?: 'empresa';
    $slug = $slugBase; $i = 2;
    $chk = db()->prepare('SELECT 1 FROM companies WHERE slug = ?');
    while (true) { $chk->execute([$slug]); if (!$chk->fetch()) break; $slug = $slugBase . '-' . $i++; }

    $days = max(1, min(3650, (int)($b['accessDays'] ?? 0) ?: 180));
    $expires = !empty($b['accessExpiresAt']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$b['accessExpiresAt'])
        ? (string)$b['accessExpiresAt'] : date('Y-m-d', strtotime("+$days days"));
    $id = new_id('comp');

    $pdo = db();
    $pdo->beginTransaction();
    $pdo->prepare('INSERT INTO companies (id, name, slug, industry, total_employees, departments, sedes, modalidades, turnos,
                     hide_small_depts, min_anonymity, token_expiration_days, email_sender, access_status, access_expires_at, public_token)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        ->execute([
            $id, $name, $slug, str_in($b, 'industry', 160),
            max(0, (int)($b['totalEmployees'] ?? 0)),
            json_encode(list_in($b, 'departments', ['Operaciones', 'Ventas', 'Administración']), JSON_UNESCAPED_UNICODE),
            json_encode(list_in($b, 'sedes', ['Sede Principal']), JSON_UNESCAPED_UNICODE),
            json_encode(list_in($b, 'modalidades', ['Presencial', 'Híbrido', 'Remoto']), JSON_UNESCAPED_UNICODE),
            json_encode(list_in($b, 'turnos', ['Jornada Completa']), JSON_UNESCAPED_UNICODE),
            !empty($b['hideSmallDeptsThreshold']) ? 1 : 0,
            max(3, min(20, (int)($b['minAnonymityThreshold'] ?? 5))),
            max(1, min(90, (int)($b['tokenExpirationDays'] ?? 14))),
            str_in($b, 'emailSender', 160),
            'active', $expires, bin2hex(random_bytes(16)),
        ]);

    $temp = [];
    $admin = is_array($b['admin'] ?? null) ? $b['admin'] : [];
    $adminEmail = mb_strtolower(str_in($admin, 'email', 190));
    $mailSent = false;
    if ($adminEmail !== '') {
        if (!filter_var($adminEmail, FILTER_VALIDATE_EMAIL)) { $pdo->rollBack(); json_error(422, 'El correo del administrador no es válido.'); }
        $exists = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
        $exists->execute([$adminEmail]);
        if ($exists->fetch()) { $pdo->rollBack(); json_error(409, 'Ya existe un usuario con ese correo.'); }
        $pw = temp_password();
        $uid = new_id('usr');
        $pdo->prepare('INSERT INTO users (id, company_id, name, email, password_hash, role) VALUES (?,?,?,?,?,?)')
            ->execute([$uid, $id, str_in($admin, 'name', 160) ?: 'Administrador', $adminEmail, password_hash($pw, PASSWORD_DEFAULT), 'company_admin']);
        $temp[$uid] = $pw;
    }
    $pdo->commit();
    if ($temp) {
        $uid = array_key_first($temp);
        $mailSent = send_credentials_mail(['name' => str_in($admin, 'name', 160), 'email' => $adminEmail], $name, $temp[$uid]);
    }
    audit($id, user_label($u), 'superadmin', "Creación de empresa: $name (vigencia hasta $expires).", 'success');
    json_out(['company' => company_out(load_company($id), $u, $temp), 'mailSent' => $mailSent]);
}

case 'POST update_company': {
    $u = require_user();
    $b = body();
    $id = str_in($b, 'companyId', 40, true);
    if (!can_manage_company($u, $id)) json_error(403, 'No tienes permiso para cambiar esta empresa.');
    $c = load_company($id);
    $isSuper = $u['role'] === 'superadmin';
    $set = []; $args = []; $changes = [];

    if (array_key_exists('hideSmallDeptsThreshold', $b)) {
        $set[] = 'hide_small_depts = ?'; $args[] = $b['hideSmallDeptsThreshold'] ? 1 : 0;
        $changes[] = 'protección de áreas pequeñas ' . ($b['hideSmallDeptsThreshold'] ? 'activa' : 'inactiva');
    }
    if (array_key_exists('minAnonymityThreshold', $b)) {
        $v = max(3, min(20, (int)$b['minAnonymityThreshold']));
        $set[] = 'min_anonymity = ?'; $args[] = $v; $changes[] = "umbral de anonimato en $v";
    }
    if ($isSuper) {
        if (array_key_exists('tokenExpirationDays', $b)) {
            $v = max(1, min(90, (int)$b['tokenExpirationDays']));
            $set[] = 'token_expiration_days = ?'; $args[] = $v; $changes[] = "enlaces expiran en $v días";
        }
        if (array_key_exists('emailSender', $b)) { $set[] = 'email_sender = ?'; $args[] = str_in($b, 'emailSender', 160); }
        if (array_key_exists('shaHashEnabled', $b)) { $set[] = 'sha_hash_enabled = ?'; $args[] = $b['shaHashEnabled'] ? 1 : 0; }
        if (array_key_exists('accessStatus', $b)) {
            $st = in_array($b['accessStatus'], ['active', 'suspended'], true) ? $b['accessStatus'] : 'active';
            $set[] = 'access_status = ?'; $args[] = $st; $changes[] = $st === 'suspended' ? 'acceso suspendido' : 'acceso activo';
        }
        $expires = $c['access_expires_at'];
        if (!empty($b['addDays'])) {
            $add = max(-3650, min(3650, (int)$b['addDays']));
            $from = max($expires, date('Y-m-d'));
            $expires = date('Y-m-d', strtotime("$from " . ($add >= 0 ? '+' : '') . "$add days"));
        } elseif (!empty($b['accessExpiresAt']) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$b['accessExpiresAt'])) {
            $expires = (string)$b['accessExpiresAt'];
        }
        if ($expires !== $c['access_expires_at']) { $set[] = 'access_expires_at = ?'; $args[] = $expires; $changes[] = "vigencia hasta $expires"; }
    }
    if (!$set) json_error(422, 'No hay cambios que guardar.');
    $args[] = $id;
    db()->prepare('UPDATE companies SET ' . implode(', ', $set) . ' WHERE id = ?')->execute($args);
    if ($changes) audit($id, user_label($u), $u['role'], "Cambios en {$c['name']}: " . implode(' · ', $changes) . '.', 'info');
    json_out(['company' => company_out(load_company($id), $u)]);
}

// ---------------- Usuarios de empresa ----------------
case 'POST add_user': {
    $u = require_superadmin();
    $b = body();
    $companyId = str_in($b, 'companyId', 40, true);
    $c = load_company($companyId);
    $email = mb_strtolower(str_in($b, 'email', 190, true));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_error(422, 'El correo no es válido.');
    $exists = db()->prepare('SELECT 1 FROM users WHERE email = ?');
    $exists->execute([$email]);
    if ($exists->fetch()) json_error(409, 'Ya existe un usuario con ese correo.');
    $role = ($b['role'] ?? '') === 'company_viewer' ? 'company_viewer' : 'company_admin';
    $name = str_in($b, 'name', 160, true);
    $pw = temp_password();
    $uid = new_id('usr');
    db()->prepare('INSERT INTO users (id, company_id, name, email, phone, password_hash, role) VALUES (?,?,?,?,?,?,?)')
        ->execute([$uid, $companyId, $name, $email, str_in($b, 'phone', 40), password_hash($pw, PASSWORD_DEFAULT), $role]);
    $mailSent = send_credentials_mail(['name' => $name, 'email' => $email], $c['name'], $pw);
    audit($companyId, user_label($u), 'superadmin', "Usuario creado para {$c['name']}: $name ($email).", 'success');
    json_out(['company' => company_out($c, $u, [$uid => $pw]), 'mailSent' => $mailSent]);
}

case 'POST set_user_status': {
    $u = require_superadmin();
    $b = body();
    $st = db()->prepare('SELECT * FROM users WHERE id = ? AND company_id IS NOT NULL');
    $st->execute([str_in($b, 'userId', 40, true)]);
    $target = $st->fetch();
    if (!$target) json_error(404, 'Usuario no encontrado.');
    $status = ($b['status'] ?? '') === 'suspended' ? 'suspended' : 'active';
    db()->prepare('UPDATE users SET status = ? WHERE id = ?')->execute([$status, $target['id']]);
    audit($target['company_id'], user_label($u), 'superadmin', "Usuario {$target['email']} " . ($status === 'active' ? 'reactivado' : 'suspendido') . '.', $status === 'active' ? 'info' : 'warning');
    json_out(['company' => company_out(load_company($target['company_id']), $u)]);
}

case 'POST reset_password': {
    $u = require_superadmin();
    $b = body();
    $st = db()->prepare('SELECT * FROM users WHERE id = ? AND company_id IS NOT NULL');
    $st->execute([str_in($b, 'userId', 40, true)]);
    $target = $st->fetch();
    if (!$target) json_error(404, 'Usuario no encontrado.');
    $pw = temp_password();
    db()->prepare('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE id = ?')
        ->execute([password_hash($pw, PASSWORD_DEFAULT), $target['id']]);
    $c = load_company($target['company_id']);
    $mailSent = send_credentials_mail($target, $c['name'], $pw);
    audit($c['id'], user_label($u), 'superadmin', "Nueva contraseña temporal para {$target['email']}.", 'warning');
    json_out(['company' => company_out($c, $u, [$target['id'] => $pw]), 'mailSent' => $mailSent]);
}

// ---------------- Encuestas ----------------
case 'POST save_survey': {
    $u = require_superadmin();
    $b = body();
    $companyId = str_in($b, 'companyId', 40, true);
    $c = load_company($companyId);
    $s = $b['survey'] ?? null;
    if (!is_array($s) || !is_array($s['questions'] ?? null) || !is_array($s['dimensionsConfig'] ?? null)) {
        json_error(422, 'La encuesta no tiene el formato esperado.');
    }
    $types = ['likert_5', 'enps_11', 'multiple_choice', 'open_text'];
    foreach ($s['questions'] as $q) {
        if (!is_array($q) || !is_string($q['id'] ?? null) || !in_array($q['type'] ?? '', $types, true)) {
            json_error(422, 'Hay una pregunta con formato no válido.');
        }
    }
    $s['id'] = 'srv-' . $companyId;
    $s['companyId'] = $companyId;
    $json = json_encode($s, JSON_UNESCAPED_UNICODE);
    if (strlen($json) > 500000) json_error(413, 'La encuesta es demasiado grande.');
    db()->prepare('INSERT INTO surveys (id, company_id, data) VALUES (?,?,?) ON DUPLICATE KEY UPDATE data = VALUES(data)')
        ->execute([$s['id'], $companyId, $json]);
    audit($companyId, user_label($u), 'superadmin', "Encuesta actualizada para {$c['name']} (" . count($s['questions']) . ' preguntas).', 'info');
    json_out(['survey' => survey_for_company($companyId)]);
}

case 'POST log_checkin': {
    $u = require_user();
    $b = body();
    $companyId = str_in($b, 'companyId', 40, true);
    if (!can_view_company($u, $companyId)) json_error(403, 'No tienes acceso a esta empresa.');
    $dept = str_in($b, 'department', 120, true);
    audit($companyId, user_label($u), $u['role'], "Inició protocolo de intervención preventiva: check-in 1:1 para $dept.", 'info');
    json_out(['ok' => true]);
}

// ---------------- Encuesta pública (sin sesión) ----------------
case 'GET public_survey': {
    $token = str_in($_GET, 't', 64, true);
    if (!preg_match('/^[a-f0-9]{32}$/', $token)) json_error(404, 'El enlace de la encuesta no es válido.');
    $st = db()->prepare('SELECT * FROM companies WHERE public_token = ?');
    $st->execute([$token]);
    $c = $st->fetch();
    if (!$c) json_error(404, 'El enlace de la encuesta no es válido.');
    if ($c['access_status'] !== 'active' || $c['access_expires_at'] < date('Y-m-d')) {
        json_error(410, 'Esta encuesta no está recibiendo respuestas en este momento.');
    }
    $survey = survey_for_company($c['id']);
    if (($survey['status'] ?? 'active') === 'closed') json_error(410, 'Esta encuesta ya cerró.');
    json_out([
        'company' => [
            'id' => $c['id'], 'name' => $c['name'],
            'departments' => decode_list($c['departments']), 'sedes' => decode_list($c['sedes']),
            'modalidades' => decode_list($c['modalidades']), 'turnos' => decode_list($c['turnos']),
            'surveyLink' => app_url() . '/?encuesta=' . $c['public_token'],
            'minAnonymityThreshold' => (int)$c['min_anonymity'],
        ],
        'survey' => $survey,
    ]);
}

case 'POST submit': {
    $b = body();
    $token = str_in($b, 't', 64, true);
    $st = db()->prepare('SELECT * FROM companies WHERE public_token = ?');
    $st->execute([$token]);
    $c = $st->fetch();
    if (!$c) json_error(404, 'El enlace de la encuesta no es válido.');
    if ($c['access_status'] !== 'active' || $c['access_expires_at'] < date('Y-m-d')) {
        json_error(410, 'Esta encuesta no está recibiendo respuestas en este momento.');
    }
    $key = client_key('submit', $c['id']);
    if (rate_limited($key, 30, 60)) json_error(429, 'Se recibieron muchas respuestas desde esta conexión. Intenta más tarde.');

    $check = function (string $field, array $allowed, int $max) use ($b): string {
        $v = str_in($b, $field, $max);
        if ($allowed && !in_array($v, $allowed, true)) json_error(422, "El valor de $field no es válido.");
        return $v;
    };
    $department = $check('department', decode_list($c['departments']), 120);
    if ($department === '') json_error(422, 'Elige tu área.');
    $sede = $check('sede', decode_list($c['sedes']), 120);
    $modalidad = $check('modalidad', decode_list($c['modalidades']), 60);
    $turno = $check('turno', decode_list($c['turnos']), 120);

    $survey = survey_for_company($c['id']);
    $answers = clean_answers($survey, is_array($b['answers'] ?? null) ? $b['answers'] : []);
    $res = score_answers($survey, $answers);
    db()->prepare('INSERT INTO responses (company_id, survey_id, department, tenure, sede, modalidad, edad, turno, answers, score, enps, submitted_on)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,CURDATE())')
        ->execute([$c['id'], $survey['id'], $department, str_in($b, 'tenure', 60), $sede, $modalidad, str_in($b, 'edad', 60), $turno,
                   json_encode($answers, JSON_UNESCAPED_UNICODE), $res['score'], $res['enps']]);
    rate_hit($key);
    json_out(['score' => $res['score'], 'receipt' => 'RESP-' . strtoupper(bin2hex(random_bytes(4)))]);
}

default:
    json_error(404, 'Ruta no encontrada.');
}
