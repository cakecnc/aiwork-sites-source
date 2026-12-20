<?php
declare(strict_types=1);

// Never redirect POST data to another host. Apps Script serves the result via a single GET.
function googleRequest(string $url, ?string $body): array {
    $ch=curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS, CURLOPT_FOLLOWLOCATION=>false,
        CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>4, CURLOPT_TIMEOUT=>10,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json', 'Accept: text/plain'],
        CURLOPT_USERAGENT=>'AIWORK-Contact/1.0',
    ]);
    if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    $response=curl_exec($ch);
    if (!is_string($response)) throw new RuntimeException('Delivery unavailable');
    return [(int)curl_getinfo($ch,CURLINFO_RESPONSE_CODE), $response, curl_getinfo($ch,CURLINFO_REDIRECT_URL)];
}

function relay(array $config, array $message, ?callable $request=null): bool {
    $request ??= 'googleRequest';
    $url=$config['url'];
    $key=$config['key'];
    if (!preg_match('~^https://script\.google\.com/macros/s/[a-zA-Z0-9_-]{30,180}/exec$~D',$url)
        || !preg_match('/^[a-f0-9]{64}$/D',$key)) return false;
    $type=$message['type'];
    if (!in_array($type,['probe','send'],true)) return false;
    $id=bin2hex(random_bytes(16));
    $sign=static fn(string $data) => base64_encode(hash_hmac('sha256',$data,$key,true));
    $data=json_encode(['id'=>$id,'time'=>time()]+$message,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
    $post=json_encode(['data'=>$data,'signature'=>$sign($data)],JSON_THROW_ON_ERROR);
    [$status,$text,$next]=$request($url,$post);
    if (in_array($status,[302,303],true) && is_string($next)
        && str_starts_with($next,'https://script.googleusercontent.com/')) {
        [$status,$text]=$request($next,null);
    }
    $answer=($type==='probe'?'ready:':'accepted:').$id;
    return $status===200 && hash_equals($sign($answer),trim($text));
}

function gmailTransport(array $config): Closure {
    return static function(string $recipient,string $title,string $body,array $headers) use ($config):bool {
        if ($recipient !== 'support@aiwork.to') return false;
        $title=base64_decode(substr($title,10,-2),true);
        $message=base64_decode($body,true);
        if (!is_string($title) || !is_string($message)) return false;
        return relay($config, ['type'=>'send','subject'=>$title,'body'=>$message,'reply'=>$headers['Reply-To']]);
    };
}
