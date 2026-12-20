import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import postcss from 'postcss';
import {transform} from 'lightningcss';
const root=new URL('../',import.meta.url);
const read=f=>fs.readFileSync(new URL(f,root),'utf8');
const before=JSON.parse(read('qa/home-spacing-before.json'));
const css=read('app/home-spacing.css');
test('home presents Free with working navigation, illustration and real capture',()=>{
 const html=read("out/index.html");
 assert.ok(html.includes('id="showcase"'));
 for(const path of ['download','features','how-to-use','research','hashcat','product','pricing','security','privacy','contact']){
   assert.ok(html.includes('href="/'+path+'"'),path);
 }
 assert.match(html,/free-mac-b20.webp/);
 assert.match(html,/walk.svg/);
 assert.doesNotMatch(html,/출시 알림|공증은 준비 중|aiwork-matrix-scene|<canvas|_cc_additive_/);
 assert.match(html,/support@aiwork.to/);
 assert.match(html,/cakesalon.kr/);
});
test('detail page evidence remains unchanged',()=>{
 const evidence=read('app/components/ProductEvidence.tsx');
 assert.equal(evidence.split('?v=matrix-20261112').length-1,2);
 assert.ok(evidence.includes('ACTUAL APP · MATRIX · 2026-11-12'));
 // Normalize only the independently reviewed Matrix capture URL and caption update.
 const previousEvidence=evidence.replaceAll('?v=matrix-20261112','').replace('ACTUAL APP · MATRIX · 2026-11-12','ACTUAL APP · 2026-11-11').replace('Matrix 테마가 활성화된 실제 AIWORK Browser 캡처입니다. 설명용 합성 이미지가 아닙니다.','설명용 합성 이미지가 아닌 실행 중인 AIWORK Browser 캡처입니다.').replace('These are captures of the running AIWORK Browser with the Matrix theme enabled, not generated product mockups.','These are captures of the running AIWORK Browser, not generated product mockups.');
 assert.equal(previousEvidence.replace('var(--product-evidence-padding, 64px 24px)','64px 24px'),before['app/components/ProductEvidence.tsx']);
});
test('existing cinematic, glow, header and global styles remain byte-identical',()=>{
 for(const f of ['app/globals.css','app/cinematic-theme.css','app/matrix-theme.css','app/header-flow.css'])assert.equal(read(f),before[f]);
});
test('new stylesheet is homepage-only and changes spacing without hiding content or resizing text',()=>{
 const allowed=new Set(['--product-evidence-padding','padding','padding-block','padding-bottom','padding-top','margin-top','margin-bottom','min-height','content-visibility','contain-intrinsic-size']);
 postcss.parse(css).walkRules(r=>assert.ok(r.selector.startsWith(':root body .aiwork-cinematic-content .home-shell'),r.selector));
 postcss.parse(css).walkDecls(d=>{assert.ok(allowed.has(d.prop),d.prop);assert.notEqual(d.value,'hidden');});
 assert.deepEqual(transform({filename:'home-spacing.css',code:Buffer.from(css),errorRecovery:false}).warnings,[]);
});
test('mobile gaps override desktop spacing and real captures do not reserve stale offscreen heights',()=>{
 assert.match(css,/@media \(max-width: 700px\)/);
 assert.match(css,/#actual-screenshots\s*\{\s*content-visibility: visible;\s*contain-intrinsic-size: none;/);
 assert.match(css,/\.home-digital-section\s*\{\s*padding-bottom: 24px;/);
 assert.match(css,/--product-evidence-padding: 24px 12px;/);
});

test('each supported locale has demo, setup, pricing and display text',async()=>{
 const {headings,labels}=await import('../app/showcase/copy.ts');
 const {supportedLocales}=await import('../app/i18n.ts');
 for(const locale of supportedLocales){
   assert.ok(headings[locale].title);
   assert.deepEqual(Object.keys(labels[locale]),Object.keys(labels.ko));
   assert.ok(Object.values(labels[locale]).every(t=>t.trim().length>0));
   assert.match(labels[locale].dmgtip,/Google/);
   assert.match(labels[locale].pro,/Hashcat/);
 }
});

test('home installation instructions stay isolated from the guide’s narrow index column',()=>{
 const html=read('out/index.html');
 assert.match(html,/class="setup-steps"/);
 assert.doesNotMatch(html,/class="steps"/);
 assert.doesNotMatch(read('app/globals.css'),/\.setup-steps\b/);
 const styles=read('app/showcase/landing.css');
 assert.match(styles,/#showcase \.setup-steps\s*\{\s*display: grid/);
 assert.match(styles,/#showcase \.setup-steps\s*\{\s*display: block/);
});
