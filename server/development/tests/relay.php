<?php
declare(strict_types=1);
require __DIR__.'/../Gmail.php';
$key=str_repeat('a',64);
$url='https://script.google.com/macros/s/'.str_repeat('b',64).'/exec';
$config=compact('key','url');
function check(bool $value):void{if (!$value)throw new RuntimeException('relay assertion failed');}
foreach (['probe','send'] as $type) {
    $msg=['type'=>$type,'reply'=>'demo@example.invalid','subject'=>'[AIWORK] AI 코드 수정·완성 개발 문의','body'=>"모의 원문\nA&B 🎂"];
    $requests=0;
    $answer='';
    $mock=function($target,$raw) use (&$answer,&$requests,$key,$type,$url) {
        $requests++;
        if ($requests===1) {
            check($target===$url);
            $packet=json_decode($raw,true);
            check(hash_equals($packet['signature'],base64_encode(hash_hmac('sha256',$packet['data'],$key,true))));
            $id=json_decode($packet['data'],true)['id'];
            $answer=base64_encode(hash_hmac('sha256',($type==='probe'?'ready:':'accepted:').$id,$key,true));
            return [302,'','https://script.googleusercontent.com/macros/echo?local=1'];
        }
        check($raw===null && $target==='https://script.googleusercontent.com/macros/echo?local=1');
        return [200,$answer,null];
    };
    check(relay($config,$msg,$mock) && $requests===2);
    check(!relay($config,$msg,fn()=>[200,'accepted',null]));
    check(!relay($config,$msg,fn()=>[302,'','https://example.invalid']));
}
check(!relay(['url'=>'https://example.invalid','key'=>$key],['type'=>'send'],fn()=>throw new RuntimeException()));
echo "Both relay operations passed, including signed response, rejected redirect and unsigned success.\n";
