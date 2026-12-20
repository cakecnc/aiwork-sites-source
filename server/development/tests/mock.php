<?php
declare(strict_types=1);
require __DIR__.'/../Inquiry.php';
$db = new PDO('sqlite::memory:');
$secret=random_bytes(32);
$headers=['REQUEST_METHOD'=>'POST','HTTP_HOST'=>'aiwork.to','HTTP_ORIGIN'=>'https://aiwork.to','CONTENT_TYPE'=>'application/json','REMOTE_ADDR'=>'192.0.2.1'];
$input=['kind'=>'program','email'=>'demo@example.invalid','message'=>'모의 문의 화면 연동 확인입니다.','schedule'=>'3월','consent'=>true,'website'=>'','requestKey'=>'140ec82c-d0f5-4000-8000-000000000000'];
$key=fn(int $n)=>['requestKey'=>sprintf('140ec82c-d0f5-4000-8000-%012d',$n)];
$calls=[];
$mode='success';
$spy=function(...$args) use (&$calls,&$mode) {
    $calls[]=$args;
    if ($mode==='throw') throw new RuntimeException('uncertain');
    return $mode==='success';
};
$check=0;
function expect($actual,$expected,$name) {
    global $check;
    if ($actual!==$expected) throw new RuntimeException($name.' expected '.json_encode($expected).' got '.json_encode($actual));
    $check++;
}
$run=fn(array $v=[],array $h=[],int $time=100000,?string $raw=null)=>handleInquiry($h+$headers,$raw??json_encode($v+$input, JSON_UNESCAPED_UNICODE),$db,$secret,$spy,$time);
foreach (['program'=>'프로그램','app'=>'앱','web'=>'웹사이트','ai'=>'AI 코드 수정·완성','maintenance'=>'기능 개선·유지보수','launch'=>'출시·배포 지원'] as $i=>$label) {
    $index=count($calls);
    $v=['kind'=>$i]+$key($index);
    $sender=["REMOTE_ADDR"=>"192.0.2.".($index>=3 ? 2 : 1)];
    expect($run($v,$sender),200,'valid');
    expect($run($v),200,'duplicate accepted');
    expect(count($calls),$index+1,'no duplicate');
    [$to,$title,$body,$meta]=$calls[$index];
    expect($to,'support@aiwork.to','recipient');
    expect($meta['Reply-To'],$input['email'],'reply');
    expect(base64_decode(substr($title,10,-2)),'[AIWORK] '.$label.' 개발 문의','subject');
    expect(str_contains(base64_decode($body),$input['message']),true,'details');
    expect(str_contains(base64_decode($body),'3월'),true,'schedule');
}
expect($run(['message'=>'이전 키로 바꿔 쓴 모의 메시지입니다.']),409,'id mismatch');
foreach ([['email'=>"test@example.invalid\r\nBcc: b@example.invalid"],['email'=>'bad'],['kind'=>'other'],['consent'=>false],['consent'=>1],['website'=>'bot'],['requestKey'=>'invalid'],['to'=>'other@example.invalid'],['schedule'=>str_repeat('x',51)],['message'=>'short'],['message'=>str_repeat('한',441)],['message'=>[]]] as $v)
    expect($run($v),422,'invalid');
expect($run([],['REQUEST_METHOD'=>'GET']),405,'no GET');
expect($run([],['HTTP_ORIGIN'=>'https://aiwork.to.example.invalid']),403,'origin');
expect($run([],['CONTENT_TYPE'=>'text/plain']),415,'type');
expect($run([],[],100000,'{'),422,'invalid json');
expect($run([],[],100000,str_repeat('x',8193)),413,'size');
expect(count($calls),6,'all rejected before transport');
$mode='fail';
expect($run($key(13)),503,'transport false');
expect($run($key(13)),503,'not accepted');
$mode='throw';
expect($run($key(14)),503,'transport timeout');
expect($run($key(14)),503,'unknown not replayed');
expect($run($key(15)),429,'rate');
expect(count($calls),8,'transport invocation count');
$mode='success';
expect($run($key(15)+['schedule'=>''],[],103601),200,'rate reset');
expect($run($key(16),['HTTP_HOST'=>'www.aiwork.to','HTTP_ORIGIN'=>'https://www.aiwork.to'],190000),200,'www');
expect((int)$db->query('SELECT COUNT(*) FROM requests')->fetchColumn(),2,'expiry');
$rows=json_encode($db->query('SELECT * FROM requests')->fetchAll());
foreach (['192.0.2.1','@','140ec82c','\ubaa8\uc758'] as $needle) expect(str_contains($rows,$needle),false,'ledger privacy');
foreach (['product'=>'제품·출시 문의','business'=>'도입 상담','purchase'=>'구매 문의'] as $kind=>$title) {
    $before=count($calls);
    $text=$kind==='purchase' ? str_repeat('한',2000) : $input['message'];
    $case=['kind'=>$kind,'message'=>$text]+$key(100+$before);
    if ($kind==='purchase') $case+=['product'=>'business','name'=>'테스트','company'=>'예시'];
    expect($run($case,[],200000),200,'support accepted');
    expect($run($case,[],200000),200,'support duplicate');
    expect(count($calls),$before+1,'support sent once');
    [$to,$subject,$body,$headersOut]=$calls[$before];
    expect($to,'support@aiwork.to','fixed destination');
    expect($headersOut['Reply-To'],$input['email'],'reply address');
    expect(base64_decode(substr($subject,10,-2)),'[AIWORK] '.$title,'support subject');
    expect(str_contains(base64_decode($body),$text),true,'support message');
    if ($kind==='purchase') {
        expect(str_contains(base64_decode($body),"관심 상품 · AIWORK Business\n이름 · 테스트\n회사명 · 예시"),true,'purchase details');
        foreach ([['name'=>' '],['name'=>'A'],['company'=>str_repeat('x',101)],['product'=>'other'],['message'=>str_repeat('x',2001)]] as $bad)
            expect($run($bad+$case,[],200000),422,'purchase validation');
    }
}
expect($run(['kind'=>'product','consent'=>false],[],200000),422,'support consent');
expect($run(['kind'=>'purchase','message'=>'상품과 이름이 없는 요청입니다.'],[],200000),422,'missing fields');
expect($run(['kind'=>'business','website'=>'spam'],[],200000),422,'business honeypot');
echo "$check checks passed. Injected callback only. No outbound connection.\n";
