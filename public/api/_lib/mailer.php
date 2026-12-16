<?php
declare(strict_types=1);

// Envío simple con mail() de PHP (funciona en el hosting compartido de Hostinger
// cuando "from" es un buzón del mismo dominio). Devuelve false si está apagado o falla.
function send_mail(string $to, string $subject, string $text): bool {
    $m = aura_config()['mail'] ?? [];
    if (empty($m['enabled']) || empty($m['from'])) return false;
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
    $fromName = '=?UTF-8?B?' . base64_encode($m['from_name'] ?? 'Aura HR') . '?=';
    $headers = [
        'From: ' . $fromName . ' <' . $m['from'] . '>',
        'Reply-To: ' . $m['from'],
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];
    $subject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    return @mail($to, $subject, $text, implode("\r\n", $headers), '-f' . $m['from']);
}

function send_credentials_mail(array $user, string $companyName, string $password): bool {
    $url = app_url();
    $text = "Hola {$user['name']}:\n\n"
          . "Se creó tu acceso a Aura HR para {$companyName}.\n\n"
          . "Ingreso: {$url}\n"
          . "Usuario: {$user['email']}\n"
          . "Contraseña temporal: {$password}\n\n"
          . "Al entrar por primera vez el sistema te pedirá cambiarla.\n";
    return send_mail($user['email'], 'Tu acceso a Aura HR', $text);
}
