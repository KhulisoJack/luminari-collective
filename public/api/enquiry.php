<?php
declare(strict_types=1);

// PHP 8.1+, deployed behind HTTPS on the same origin as the form.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, string $code): never
{
    http_response_code($status);
    echo json_encode(['accepted' => $status === 202, 'code' => $code]);
    exit;
}

function unavailable(string $event): never
{
    error_log('[luminari.enquiry] ' . $event);
    respond(503, 'temporarily_unavailable');
}

function textField(array $body, string $field, int $min, int $max, bool $multiline = false): string
{
    $value = $body[$field] ?? '';
    if (!is_string($value)) {
        respond(422, 'invalid_fields');
    }
    $value = trim($value);
    $control = $multiline ? '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/';
    $length = preg_match_all('/./us', $value);
    if ($length === false || $length < $min || $length > $max || preg_match($control, $value)) {
        respond(422, 'invalid_fields');
    }
    return $value;
}

// A bounded, locked state file is shared by all workers on a single hosting account.
// Buckets and their random HMAC key expire together. No IP address or form text is stored.
function takeQuota(string $peer): void
{
    $configured = getenv('LUMINARI_RATE_DIR');
    $dir = $configured && str_starts_with($configured, '/') ? realpath($configured) : false;
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? __DIR__);
    if (!$dir || !$root || $dir === $root || str_starts_with($dir . '/', $root . '/') || !is_dir($dir)) {
        unavailable('rate_directory_unavailable');
    }
    umask(0077);
    $statePath = $dir . '/enquiry-rate.json';
    $lock = @fopen($dir . '/enquiry-rate.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) {
        unavailable('rate_lock_failed');
    }
    try {
        $raw = is_file($statePath) ? file_get_contents($statePath, false, null, 0, 32768) : '';
        if ($raw === false) {
            throw new RuntimeException('rate_read');
        }
        $state = $raw === '' ? null : json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
        $now = time();
        if ($state === null || $state['until'] <= $now) {
            $state = ['until' => $now + 3600, 'key' => bin2hex(random_bytes(32)), 'total' => 0, 'peers' => []];
        }
        $bucket = hash_hmac('sha256', $peer, $state['key']);
        $count = $state['peers'][$bucket] ?? 0;
        if ($count >= 5 || $state['total'] >= 120) {
            header('Retry-After: ' . max(1, $state['until'] - $now));
            respond(429, 'rate_limited');
        }
        $state['peers'][$bucket] = $count + 1;
        $state['total']++;
        $json = json_encode($state, JSON_THROW_ON_ERROR);
        $next = $statePath . '.next';
        if (file_put_contents($next, $json) !== strlen($json) || !rename($next, $statePath)) {
            throw new RuntimeException('rate_write');
        }
    } catch (Throwable $e) {
        unavailable('rate_state_failure');
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, 'method_not_allowed');
}
$configOrigin = getenv('LUMINARI_SITE_ORIGIN');
if (empty($_SERVER['HTTP_ORIGIN']) || ($configOrigin && $_SERVER['HTTP_ORIGIN'] !== $configOrigin)) {
    respond(403, 'forbidden_origin');
}
if (!$configOrigin) {
    unavailable('missing_origin_configuration');
}
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    respond(415, 'json_required');
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 32768) {
    respond(413, 'body_too_large');
}
$raw = file_get_contents('php://input', false, null, 0, 32769);
if ($raw === false || strlen($raw) > 32768) {
    respond(413, 'body_too_large');
}
$body = json_decode($raw, true, 8);
if (!is_array($body)) {
    respond(400, 'invalid_json');
}
$name = textField($body, 'name', 1, 100);
$email = textField($body, 'email', 3, 254);
$company = textField($body, 'organisation', 0, 160);
$service = textField($body, 'service', 1, 80);
$message = textField($body, 'message', 10, 4000, true);
$services = [
    'integrated-marketing' => 'Integrated Marketing & Communications',
    'business-advisory' => 'Business Advisory',
    'market-research' => 'Market Research',
    'social-digital' => 'Social & Digital Presence',
    'creative-design' => 'Creative & Design',
    'experiential-events' => 'Experiential Events',
    'open-brief' => 'Open brief / multiple services',
];
if (!isset($services[$service]) || !filter_var($email, FILTER_VALIDATE_EMAIL) || ($body['consent'] ?? false) !== true || ($body['website'] ?? '') !== '') {
    respond(422, 'invalid_fields');
}
$sender = getenv('LUMINARI_MAIL_FROM') ?: '';
if (!filter_var($sender, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $sender) || !function_exists('mail')) {
    unavailable('mail_configuration_unavailable');
}
takeQuota($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$content = "Name: $name\nEmail: $email\nOrganisation: $company\nService: " . $services[$service] . "\n\n$message\n";
$headers = ['From' => $sender, 'Reply-To' => $email, 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
try {
    $accepted = @mail('dlamini.sibahle@luminaricollective.com, mndebele.nondumiso@luminaricollective.com', 'Luminari website project enquiry', chunk_split(base64_encode($content)), $headers);
} catch (Throwable $e) {
    $accepted = false;
}
if (!$accepted) {
    unavailable('transport_rejected');
}
error_log('[luminari.enquiry] transport_accepted');
respond(202, 'accepted');
