<?php
declare(strict_types=1);

// This service accepts an injected transport. The local test never calls a mail server.
function handleInquiry(array $http, string $raw, PDO $db, string $secret, callable $transport, int $now): int
{
    if (($http['REQUEST_METHOD'] ?? '') !== 'POST') return 405;
    $host = strtolower($http['HTTP_HOST'] ?? '');
    if (!in_array($host, ['aiwork.to', 'www.aiwork.to'], true)
        || ($http['HTTP_ORIGIN'] ?? '') !== 'https://' . $host) return 403;
    if (strtolower(trim(explode(';', $http['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') return 415;
    if (strlen($raw) > 8192) return 413;
    $data = json_decode($raw, true, 4);
    $keys = ['kind','email','message','schedule','website','requestKey'];
    if (($data['kind'] ?? null) === 'purchase') {
        array_push($keys,'product','name','company');
    }
    if (!is_array($data) || count($data) !== count($keys)+1 || ($data['consent'] ?? false) !== true) return 422;
    foreach ($keys as $key) {
        if (!is_string($data[$key] ?? null) || str_contains($data[$key], "\0")) return 422;
    }
    $labels = ['program'=>'프로그램','app'=>'앱','web'=>'웹사이트','ai'=>'AI 코드 수정·완성','maintenance'=>'기능 개선·유지보수','launch'=>'출시·배포 지원'];
    $support = ['product'=>'제품·출시 문의','business'=>'도입 상담','purchase'=>'구매 문의'];
    $email = $data['email'];
    $message = trim(str_replace(["\r\n","\r"], "\n", $data['message']));
    $schedule = trim($data['schedule']);
    $kind = $data['kind'];
    $subjectLabel = $support[$kind] ?? (isset($labels[$kind]) ? $labels[$kind].' 개발 문의' : null);
    $messageLimit = match ($kind) {
        'purchase' => 2000,
        'ai' => 1024,
        default => 440,
    };
    if ($subjectLabel === null || $data['website'] !== ''
        || !preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/D', $data['requestKey'])
        || strlen($email) > 254 || preg_match('/[\s,;<>]/', $email) || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || mb_strlen($message,'UTF-8') < 10 || mb_strlen($message,'UTF-8') > $messageLimit
        || mb_strlen($schedule,'UTF-8') > 50 || preg_match('/[\r\n]/', $schedule)) return 422;
    if ($kind === 'purchase') {
        $products = ['professional'=>'AIWORK Professional','business'=>'AIWORK Business','smartstore-pack'=>'네이버 스마트스토어 실무팩'];
        $product = $products[$data['product']] ?? null;
        $name = trim($data['name']);
        $company = trim($data['company']);
        if (!$product || mb_strlen($name,'UTF-8') < 2 || mb_strlen($name,'UTF-8') > 80
            || mb_strlen($company,'UTF-8') > 100 || preg_match('/[\r\n]/',$name.$company)) return 422;
        $message = "관심 상품 · $product\n이름 · $name\n".($company === '' ? '' : "회사명 · $company\n")."\n".$message;
    }
    if (strlen($secret) < 32 || empty($http['REMOTE_ADDR'])) return 503;
    $digest = static fn(string $v):string => hash_hmac('sha256', $v, $secret);
    $id = $digest('id:'.$data['requestKey']);
    $client = $digest('client:'.$http['REMOTE_ADDR']);
    $payload = $digest(json_encode([$kind,$email,$message,$schedule],JSON_THROW_ON_ERROR));
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->exec('CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, client TEXT, payload TEXT, stamp INTEGER, state TEXT)');
    $db->exec('CREATE INDEX IF NOT EXISTS requests_stamp ON requests(stamp)');
    $db->exec('BEGIN IMMEDIATE');
    try {
        $db->prepare('DELETE FROM requests WHERE stamp < ?')->execute([$now-86400]);
        $find = $db->prepare('SELECT payload,state FROM requests WHERE id=?');
        $find->execute([$id]);
        $row = $find->fetch(PDO::FETCH_ASSOC);
        $find->closeCursor();
        if ($row) {
            $db->exec('COMMIT');
            if (!hash_equals($row['payload'], $payload)) return 409;
            return $row['state'] === 'accepted' ? 200 : 503;
        }
        $count = $db->prepare('SELECT COUNT(*) FROM requests WHERE client=? AND stamp>?');
        $count->execute([$client,$now-3600]);
        $limit = (int)$count->fetchColumn() >= 5;
        $total = $db->prepare('SELECT COUNT(*) FROM requests WHERE stamp>?');
        $total->execute([$now-86400]);
        $limit = $limit || (int)$total->fetchColumn() >= 80;
        $total->closeCursor();
        $count->closeCursor();
        if ($limit) {
            $db->exec('COMMIT');
            return 429;
        }
        $db->prepare('INSERT INTO requests VALUES (?,?,?,?,?)')->execute([$id,$client,$payload,$now,'pending']);
        $db->exec('COMMIT');
    } catch (Throwable $error) {
        $db->exec('ROLLBACK');
        throw $error;
    }

    $subject = '=?UTF-8?B?'.base64_encode('[AIWORK] '.$subjectLabel).'?=';
    $ticket = strtoupper(substr($id, 0, 12));
    $body = "문의 번호 · $ticket\n회신 이메일 · $email\n희망 일정 · ".($schedule === '' ? '협의' : $schedule)."\n\n".$message;
    $headers = ['Reply-To'=>$email,'MIME-Version'=>'1.0','Content-Type'=>'text/plain; charset=UTF-8','Content-Transfer-Encoding'=>'base64'];
    // An uncertain result stays reserved. Never replay a possibly accepted delivery.
    try {
        $accepted = $transport('support@aiwork.to', $subject, chunk_split(base64_encode($body)), $headers);
    } catch (Throwable) {
        return 503;
    }
    if ($accepted !== true) return 503;
    $db->prepare("UPDATE requests SET state='accepted' WHERE id=?")->execute([$id]);
    return 200;
}
