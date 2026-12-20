import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {productAddedFiles} from './product-copy-contract.mjs';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const hashes={
 'public/images/product/aiwork-browser-netghost-20261111.jpg':'91ee719bf82948a4eec5e9c7b1945d6329a610c2a8cf838834f7a87c1bfd6ce2',
 'public/images/product/aiwork-browser-pro-studio-20261111.jpg':'175ff4dab73eee1634549ead5a1b55d1901f7c047493dd629e513558e2ce9240',
};
test('published captures retain the exact visually reviewed real-app bytes',()=>{
 for(const [p,h] of Object.entries(hashes)){const b=fs.readFileSync(new URL(p,root));assert.equal(createHash('sha256').update(b).digest('hex'),h);assert.equal(b.subarray(0,3).toString('hex'),'ffd8ff');assert.ok(productAddedFiles.includes(p));}
});
test('real captures and mockup are separately labeled, without pretending Pro has been activated',()=>{
 const s=read('app/components/ProductEvidence.tsx');assert.match(s,/Actual screens from the current build/);assert.match(s,/No AI model is connected/);assert.match(s,/while the app is on Free/);assert.match(s,/not generated product mockups/);assert.match(s,/width=\{3000\} height=\{1880\}/);
 const home=read('app/showcase/Showcase.tsx')+read('app/showcase/copy.ts');
 assert.match(home,/AIWORK Browser Free의 Google 시작 페이지/);
 assert.match(home,/simulated AI conversation/);
 const asset="public/images/product/free-mac-b20.webp";
 assert.ok(home.includes(asset.slice(6)));
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL(asset,root))).digest('hex'),'5960a8bc8ce0552216cec06dab1420172deaecb2610eee3378227fef26e43899');
 for(const route of ["download","product","how-to-use/browser"]){
   const page=read("out/"+route+"/index.html");
   assert.ok(page.includes(asset.slice(6)));
   assert.doesNotMatch(page,/20261111\.jpg|개발 빌드 화면 예시/);
 }
});
test('the authorized Pro benefit is distinct from automatic activation and provider billing',()=>{
 const s=read('app/components/ProductEvidence.tsx');assert.match(s,/Hashcat and Studio at no additional charge/);assert.match(s,/automatic cross-product entitlement linking is complete/);assert.match(s,/provider charges and account conditions are separate/);
 assert.match(read('app/showcase/copy.ts'),/activation requires a signed license file and is not automatic after payment/i);
 for(const p of ['app/components/DetailPage.tsx','app/hashcat/page.tsx'])assert.match(read(p),/ProAccessNotice/);
});
test('fuller explanations cover the actual limits for every product-guide topic',()=>{
 const s=read('app/components/ProductEvidence.tsx');for(const topic of ['product','features','download','security','guide','start','browser','documents','research','email'])assert.ok(s.includes(topic));
 for(const claim of ['128 KB','UTF-8','passkeys','signed license file','Apple notarization','permanent deletion','webmail'])assert.ok(s.includes(claim),claim);
});
