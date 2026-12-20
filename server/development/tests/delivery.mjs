import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { createHmac } from "node:crypto";
const key="a".repeat(64), sent=[], props=new Map([["secret",key]]);
const sign=(s,k)=>createHmac("sha256",k).update(s).digest();
const ctx={
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
 ContentService:{createTextOutput:v=>v}, LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
 Utilities:{base64Encode:b=>b.toString("base64"),computeHmacSha256Signature:sign,Charset:{UTF_8:"utf8"}},
 MailApp:{getRemainingDailyQuota:()=>10,sendEmail:m=>sent.push(m)}
};
runInNewContext(readFileSync(new URL("../Delivery.gs",import.meta.url),"utf8"),ctx);
let id=0;
function request(input={},secret=key){
 const data=JSON.stringify({time:Math.floor(Date.now()/1000),id:(++id).toString(16).padStart(32,"0"),reply:"demo@example.invalid",type:"send",subject:"[AIWORK] AI 코드 수정·완성",body:"테스트 & 🎂",...input});
 return {postData:{contents:JSON.stringify({data,signature:sign(data,secret).toString("base64")})}};
}
const post=ctx.doPost;
assert.equal(post(request({},"invalid")),"invalid");
assert.equal(post(request({time:1})),"invalid");
assert.equal(post(request({reply:"a@b.com\nBcc:b@c.com"})),"invalid");
assert.equal(post(request({type:"probe"})),sign("ready:"+"4".padStart(32,"0"),key).toString("base64"));
assert.equal(sent.length,0);
const req=request({to:"not-used@example.invalid"});
assert.equal(post(req),sign("accepted:"+"5".padStart(32,"0"),key).toString("base64"));
assert.equal(post(req),"held");
assert.equal(sent.length,1);
assert.equal(sent[0].to,"support@aiwork.to");
assert.equal(sent[0].replyTo,"demo@example.invalid");
assert.equal(sent[0].body,"테스트 & 🎂");
console.log("Fixed recipient, reply, signature, replay and Unicode passed, mock MailApp only.");
