<?php
declare(strict_types=1);

ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex');
$base=dirname(__DIR__,4).'/aiwork-dev-inquiry';
$ready=is_file($base.'/enabled') && is_file($base.'/private.json') && is_file($base.'/ledger.key');
if ($_SERVER['REQUEST_METHOD']==='GET') {
    echo json_encode(['ready'=>$ready]);
    exit;
}
$code=503;
$output=['accepted'=>false];
try {
    if ($ready) {
        umask(0077);
        require $base.'/Inquiry.php';
        require $base.'/Gmail.php';
        $config=json_decode(file_get_contents($base.'/private.json'),true,4,JSON_THROW_ON_ERROR);
        $key=file_get_contents($base.'/ledger.key');
        $db=new PDO('sqlite:'.$base.'/requests.sqlite');
        $db->exec('PRAGMA busy_timeout=2500');
        $raw=(string)file_get_contents('php://input',false,null,0,8193);
        $code=handleInquiry($_SERVER,$raw,$db,$key,gmailTransport($config),time());
        if ($code===200) {
            $id=json_decode($raw,true,4,JSON_THROW_ON_ERROR)['requestKey'];
            $ticket=strtoupper(substr(hash_hmac('sha256','id:'.$id,$key),0,12));
            $output=['accepted'=>true,'ticket'=>$ticket];
        }
    }
} catch (Throwable) {
    $code=503;
}
if ($code===405) header('Allow: GET, POST');
http_response_code($code);
echo json_encode($output);
