<?php
declare(strict_types=1);

// ---------- Encuestas ----------
function survey_for_company(string $companyId): array {
    $st = db()->prepare('SELECT data FROM surveys WHERE company_id = ?');
    $st->execute([$companyId]);
    $row = $st->fetch();
    if (!$row) {
        $row = db()->query('SELECT data FROM surveys WHERE company_id IS NULL ORDER BY id LIMIT 1')->fetch();
    }
    $survey = $row ? json_decode($row['data'], true) : null;
    if (!is_array($survey)) json_error(500, 'No hay una encuesta configurada. Importa sql/aura.sql.');
    $survey['id'] = 'srv-' . $companyId;
    $survey['companyId'] = $companyId;
    return $survey;
}

// Calificación ponderada (0 a 100). Las preguntas sin responder no cuentan.
function score_answers(array $survey, array $answers): array {
    $total = 0.0; $weights = 0.0; $enps = null;
    foreach ($survey['questions'] ?? [] as $q) {
        $w = (float)($q['weight'] ?? 1) ?: 1.0;
        $v = $answers[$q['id']] ?? null;
        if ($q['type'] === 'likert_5') {
            if (!is_numeric($v)) continue;
            $n = max(1, min(5, (int)$v));
            $total += ($n / 5) * 100 * $w; $weights += $w;
        } elseif ($q['type'] === 'enps_11') {
            if (!is_numeric($v)) continue;
            $n = max(0, min(10, (int)$v));
            if ($enps === null) $enps = $n;
            $total += ($n / 10) * 100 * $w; $weights += $w;
        }
    }
    return ['score' => $weights > 0 ? (int)round($total / $weights) : 0, 'enps' => $enps];
}

// Deja solo respuestas válidas para las preguntas de la encuesta.
function clean_answers(array $survey, array $answers): array {
    $out = [];
    foreach ($survey['questions'] ?? [] as $q) {
        $id = $q['id'];
        if (!array_key_exists($id, $answers)) {
            if (!empty($q['required']) && $q['type'] !== 'open_text') json_error(422, 'Faltan respuestas obligatorias.');
            continue;
        }
        $v = $answers[$id];
        switch ($q['type']) {
            case 'likert_5':  $out[$id] = max(1, min(5, (int)$v)); break;
            case 'enps_11':   $out[$id] = max(0, min(10, (int)$v)); break;
            case 'open_text': $out[$id] = mb_substr(is_scalar($v) ? (string)$v : '', 0, 2000); break;
            case 'multiple_choice':
                $opts = $q['options'] ?? [];
                $vals = is_array($v) ? $v : [$v];
                $out[$id] = array_values(array_filter($vals, fn($x) => is_string($x) && in_array($x, $opts, true)));
                break;
        }
    }
    return $out;
}

function score_status(int $score): string {
    if ($score >= 85) return 'Excelente';
    if ($score >= 70) return 'Favorable';
    if ($score >= 55) return 'Atención';
    return 'Crítico';
}

function enps_of(int $promoters, int $detractors, int $total): int {
    return $total > 0 ? (int)round(($promoters - $detractors) / $total * 100) : 0;
}

// ---------- Empresas ----------
function decode_list(?string $json): array {
    $v = json_decode($json ?? '[]', true);
    return is_array($v) ? $v : [];
}

function app_url(): string {
    $url = rtrim((string)(aura_config()['app_url'] ?? ''), '/');
    if ($url !== '' && !str_contains($url, 'tu-dominio')) return $url;
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    return $scheme . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
}

function company_stats(string $companyId, int $totalEmployees): array {
    $st = db()->prepare(
        'SELECT department, COUNT(*) n, AVG(score) s,
                SUM(enps IS NOT NULL) en, SUM(enps >= 9) pr, SUM(enps <= 6) de
           FROM responses WHERE company_id = ? GROUP BY department'
    );
    $st->execute([$companyId]);
    $rows = $st->fetchAll();
    $total = 0; $sum = 0.0; $en = 0; $pr = 0; $de = 0; $depts = [];
    foreach ($rows as $r) {
        $n = (int)$r['n']; $total += $n; $sum += (float)$r['s'] * $n;
        $en += (int)$r['en']; $pr += (int)$r['pr']; $de += (int)$r['de'];
        $depts[$r['department']] = $r;
    }
    return [
        'total' => $total,
        'climate' => $total > 0 ? (int)round($sum / $total) : 0,
        'enps' => enps_of($pr, $de, $en),
        'participation' => $totalEmployees > 0 ? min(100, (int)round($total / $totalEmployees * 100)) : 0,
        'depts' => $depts,
    ];
}

function company_out(array $c, array $viewer, array $tempPasswords = []): array {
    $today = date('Y-m-d');
    $status = $c['access_status'];
    if ($status === 'active' && $c['access_expires_at'] < $today) $status = 'expired';
    $days = (int)floor((strtotime($c['access_expires_at']) - strtotime($today)) / 86400);

    $departments = decode_list($c['departments']);
    $stats = company_stats($c['id'], (int)$c['total_employees']);
    $deptStats = [];
    $names = array_values(array_unique(array_merge($departments, array_keys($stats['depts']))));
    foreach ($names as $name) {
        $r = $stats['depts'][$name] ?? null;
        $n = $r ? (int)$r['n'] : 0;
        $score = $r ? (int)round((float)$r['s']) : 0;
        $deptStats[] = [
            'name' => $name,
            'count' => $n,
            'score' => $score,
            'enps' => $r ? enps_of((int)$r['pr'], (int)$r['de'], (int)$r['en']) : 0,
            'participation' => $stats['total'] > 0 ? (int)round($n / $stats['total'] * 100) : 0,
            'status' => $n > 0 ? score_status($score) : 'Atención',
        ];
    }

    // Para usuarios de la empresa, las áreas con menos respuestas que el umbral se
    // suman al área más grande en el servidor, así su calificación nunca sale sola.
    $threshold = max(1, (int)$c['min_anonymity']);
    if ($viewer['role'] !== 'superadmin' && (int)$c['hide_small_depts'] === 1) {
        $small = array_filter($deptStats, fn($d) => $d['count'] > 0 && $d['count'] < $threshold);
        $big = array_filter($deptStats, fn($d) => $d['count'] >= $threshold);
        if ($small && $big) {
            usort($big, fn($a, $b) => $b['count'] <=> $a['count']);
            $target = $big[0]['name'];
            $addCount = array_sum(array_column($small, 'count'));
            $addScore = array_sum(array_map(fn($d) => $d['score'] * $d['count'], $small));
            $deptStats = array_values(array_filter(array_map(function ($d) use ($target, $addCount, $addScore, $threshold, $stats) {
                if ($d['count'] > 0 && $d['count'] < $threshold) return null;
                if ($d['name'] === $target) {
                    $n = $d['count'] + $addCount;
                    $d['score'] = (int)round(($d['score'] * $d['count'] + $addScore) / $n);
                    $d['count'] = $n;
                    $d['status'] = score_status($d['score']);
                    $d['participation'] = $stats['total'] > 0 ? (int)round($n / $stats['total'] * 100) : 0;
                }
                return $d;
            }, $deptStats)));
        } elseif ($small) {
            foreach ($deptStats as &$d) {
                if ($d['count'] > 0 && $d['count'] < $threshold) { $d['score'] = 0; $d['enps'] = 0; }
            }
            unset($d);
        }
    }

    $users = [];
    if ($viewer['role'] === 'superadmin' || ($viewer['role'] === 'company_admin' && $viewer['company_id'] === $c['id'])) {
        $st = db()->prepare("SELECT id, name, email, phone, role, status, created_at, last_login, must_change_password
                               FROM users WHERE company_id = ? ORDER BY created_at");
        $st->execute([$c['id']]);
        foreach ($st->fetchAll() as $u) {
            $item = [
                'id' => $u['id'],
                'name' => $u['name'],
                'email' => $u['email'],
                'phone' => $u['phone'],
                'role' => $u['role'],
                'status' => $u['status'] === 'active' ? 'active' : 'suspended',
                'createdDate' => date('d/m/Y', strtotime($u['created_at'])),
                'lastLogin' => $u['last_login'] ? relative_time($u['last_login']) : 'Pendiente de primer ingreso',
            ];
            if (isset($tempPasswords[$u['id']])) $item['tempPassword'] = $tempPasswords[$u['id']];
            $users[] = $item;
        }
    }

    return [
        'id' => $c['id'],
        'name' => $c['name'],
        'slug' => $c['slug'],
        'industry' => $c['industry'],
        'plan' => $c['plan'],
        'totalEmployees' => (int)$c['total_employees'],
        'totalResponses' => $stats['total'],
        'surveyLink' => app_url() . '/?encuesta=' . $c['public_token'],
        'hideSmallDeptsThreshold' => (bool)$c['hide_small_depts'],
        'minAnonymityThreshold' => (int)$c['min_anonymity'],
        'tokenExpirationDays' => (int)$c['token_expiration_days'],
        'emailSender' => $c['email_sender'],
        'shaHashEnabled' => (bool)$c['sha_hash_enabled'],
        'departments' => $departments,
        'sedes' => decode_list($c['sedes']),
        'modalidades' => decode_list($c['modalidades']),
        'turnos' => decode_list($c['turnos']),
        'departmentStats' => $deptStats,
        'climateIndex' => $stats['climate'],
        'enpsScore' => $stats['enps'],
        'participationRate' => $stats['participation'],
        'accessStatus' => $status,
        'accessExpiresAt' => $c['access_expires_at'],
        'daysRemaining' => max(0, $days),
        'companyUsers' => $users,
    ];
}

function load_company(string $id): array {
    $st = db()->prepare('SELECT * FROM companies WHERE id = ?');
    $st->execute([$id]);
    $c = $st->fetch();
    if (!$c) json_error(404, 'Empresa no encontrada.');
    return $c;
}

// ---------- Resultados agregados (con umbral de anonimato) ----------
function company_results(array $c, array $filters): array {
    $where = ['company_id = ?']; $args = [$c['id']];
    foreach (['department', 'sede', 'modalidad', 'turno'] as $f) {
        if (!empty($filters[$f]) && $filters[$f] !== 'all') { $where[] = "$f = ?"; $args[] = $filters[$f]; }
    }
    $st = db()->prepare('SELECT answers, score, enps FROM responses WHERE ' . implode(' AND ', $where));
    $st->execute($args);
    $rows = $st->fetchAll();
    $n = count($rows);
    $threshold = max(1, (int)$c['min_anonymity']);
    $filtered = count($args) > 1;

    $base = ['responses' => $n, 'threshold' => $threshold, 'suppressed' => false,
             'climate' => 0, 'enps' => 0, 'favorable' => 0, 'neutral' => 0, 'unfavorable' => 0, 'dimensions' => new stdClass()];
    if ($n === 0) return $base;
    if ($filtered && $n < $threshold) { $base['suppressed'] = true; return $base; }

    $survey = survey_for_company($c['id']);
    $qs = [];
    foreach ($survey['questions'] ?? [] as $q) {
        if (in_array($q['type'], ['likert_5', 'enps_11'], true)) $qs[$q['id']] = $q;
    }

    $dims = []; $all = ['f' => 0, 'n' => 0, 'u' => 0];
    $sum = 0; $pr = 0; $de = 0; $en = 0;
    foreach ($rows as $r) {
        $sum += (int)$r['score'];
        if ($r['enps'] !== null) { $en++; if ($r['enps'] >= 9) $pr++; elseif ($r['enps'] <= 6) $de++; }
        $answers = json_decode($r['answers'], true) ?: [];
        foreach ($qs as $id => $q) {
            if (!isset($answers[$id]) || !is_numeric($answers[$id])) continue;
            $v = (int)$answers[$id];
            if ($q['type'] === 'likert_5') { $pct = $v / 5 * 100; $cat = $v >= 4 ? 'f' : ($v === 3 ? 'n' : 'u'); }
            else { $pct = $v / 10 * 100; $cat = $v >= 9 ? 'f' : ($v >= 7 ? 'n' : 'u'); }
            $w = (float)($q['weight'] ?? 1) ?: 1.0;
            foreach ([[$q['dimension'], null], [$q['dimension'], $q['subdimension']]] as [$d, $s]) {
                $key = $s === null ? $d : "$d|$s";
                $dims[$key] ??= ['sum' => 0.0, 'w' => 0.0, 'f' => 0, 'n' => 0, 'u' => 0, 'count' => 0];
                $dims[$key]['sum'] += $pct * $w; $dims[$key]['w'] += $w;
                $dims[$key][$cat]++; $dims[$key]['count']++;
            }
            $all[$cat]++;
        }
    }

    $pack = function (array $a): array {
        $t = max(1, $a['f'] + $a['n'] + $a['u']);
        $f = (int)round($a['f'] / $t * 100); $u = (int)round($a['u'] / $t * 100);
        return ['score' => $a['w'] > 0 ? (int)round($a['sum'] / $a['w']) : 0,
                'favorable' => $f, 'neutral' => max(0, 100 - $f - $u), 'unfavorable' => $u,
                'answers' => $a['count']];
    };

    $outDims = [];
    foreach ($dims as $key => $a) {
        if (str_contains($key, '|')) continue;
        $outDims[$key] = $pack($a) + ['subdimensions' => new stdClass()];
    }
    foreach ($dims as $key => $a) {
        if (!str_contains($key, '|')) continue;
        [$d, $s] = explode('|', $key, 2);
        $outDims[$d]['subdimensions']->$s = $pack($a);
    }

    $t = max(1, $all['f'] + $all['n'] + $all['u']);
    $fav = (int)round($all['f'] / $t * 100); $unf = (int)round($all['u'] / $t * 100);
    return array_merge($base, [
        'climate' => (int)round($sum / $n),
        'enps' => enps_of($pr, $de, $en),
        'favorable' => $fav, 'neutral' => max(0, 100 - $fav - $unf), 'unfavorable' => $unf,
        'dimensions' => $outDims ?: new stdClass(),
    ]);
}
