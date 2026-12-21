import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync(new URL('../app/index.html',import.meta.url),'utf8');
const site=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
async function mount(t){const network=[],errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(e.type!=='css-parsing')errors.push(e.message)});const dom=new JSDOM(html,{url:'http://127.0.0.1:4392/app/?demo=1',pretendToBeVisual:true,runScripts:'dangerously',virtualConsole:vc,beforeParse(w){w.structuredClone=structuredClone;w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.fetch=async(...args)=>{network.push(args);throw Error('No network in sample workspace')};}});t.after(()=>dom.window.close());const d=dom.window.document;const until=async fn=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,10));}assert.fail('Demo did not reach expected UI');};await until(()=>d.querySelector('.pencil-dashboard'));return {dom,d,network,errors,until};}
test('Studio demo opens dashboard, calendar, journal and source context without native APIs',async t=>{const {d,network,errors,until}=await mount(t);const click=text=>{const b=[...d.querySelectorAll('button')].find(b=>b.textContent.trim()===text);assert.ok(b,text);b.click();};assert.equal(d.documentElement.dataset.pencilTheme,'studio');assert.match(d.body.textContent,/AsterCloud/);// The original fictional Orbit decision is part of AsterCloud.
  const example = 'Saurabh will prepare the pilot launch checklist.';
  assert.equal(html.split(example).length,2);
  assert.doesNotMatch(html.replace(example,''),/Saurabh/i);
  assert.doesNotMatch(d.querySelector('#root').textContent.replaceAll(example,''),/Saurabh/i);
  click('Calendar');await until(()=>d.querySelector('.cal-views'));click('Agenda');await until(()=>d.querySelector('.cal-agenda'));click('Daily journal');await until(()=>d.querySelector('[aria-label="Daily journal"]'));assert.ok(d.querySelector('[aria-label="Note title 1"]'));click('Knowledge');await until(()=>d.querySelector('[aria-label="Search knowledge"]'));const groups=[...d.querySelectorAll('[aria-label="Knowledge sections"] button')];
  assert.deepEqual(groups.slice(0,2).map(b=>b.textContent.trim()),['Sources643','Decisions161']);
  groups[1].click();
  await until(()=>groups[1].getAttribute('aria-pressed')==='true');
  assert.match(d.querySelector('#root').textContent,/Prioritise the critical path|Run a smaller customer pilot|Confirm ownership before launch/);assert.deepEqual(network,[]);assert.deepEqual(errors,[]);});
test('sample edits are isolated from persisted workspace data and reset in a fresh session',async t=>{const first=await mount(t),w=first.dom.window;const b=[...first.d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Daily journal');b.click();await first.until(()=>first.d.querySelector('[aria-label="Note title 1"]'));const original=first.d.querySelector('[aria-label="Note title 1"]').value;w.localStorage.setItem('pencil.user.fixture','KEEP EXISTING WORK');const input=first.d.querySelector('[aria-label="Note title 1"]');Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(input,'Session-only example');input.dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.localStorage.getItem('pencil.user.fixture'),'KEEP EXISTING WORK');const second=await mount(t);[...second.d.querySelectorAll('button')].find(b=>b.textContent.trim()==='Daily journal').click();await second.until(()=>second.d.querySelector('[aria-label="Note title 1"]'));assert.equal(second.d.querySelector('[aria-label="Note title 1"]').value,original);assert.deepEqual(first.network,[]);});
test('landing showcase tabs select actual current screenshots with keyboard navigation',()=>{const dom=new JSDOM(site,{runScripts:'outside-only',url:'http://127.0.0.1:4392/'});try{const {document:d,KeyboardEvent}=dom.window;dom.window.eval(fs.readFileSync(new URL('../script.js',import.meta.url),'utf8'));const tabs=[...d.querySelectorAll('[role="tab"]')];assert.equal(tabs.length,4);for(const tab of tabs){tab.click();const src=d.querySelector('#screen-image').getAttribute('src');assert.ok(fs.existsSync(new URL('../'+src,import.meta.url)));assert.equal(tabs.filter(t=>t.getAttribute('aria-selected')==='true').length,1);}tabs[3].dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));assert.equal(d.activeElement.id,'tab-dashboard');assert.equal(d.querySelector('#screen-panel').getAttribute('aria-labelledby'),'tab-dashboard');}finally{dom.window.close()}});

test('AsterCloud loads the linked executive sample in memory, including all 96 conversations',async t=>{
  const {d,network,errors,until}=await mount(t);
  assert.match(d.querySelector('.merged-workspace').textContent,/AsterCloud · CPO/);
  d.querySelector('[aria-label="All conversations"]').click();
  await until(()=>d.querySelector('[aria-label="Search conversations"]'));
  const input=d.querySelector('[aria-label="Search conversations"]');
  const w=d.defaultView;
  Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype,'value').set.call(input,'Noah Anderson');
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  await until(()=>d.querySelectorAll('.conversation-library-row').length===1);
  assert.match(d.querySelector('.conversation-library-row').textContent,/Noah Anderson/);
  d.querySelector('.conversation-library-row').click();
  await until(()=>d.querySelector('.tight-chat-heading h1')?.textContent.includes('Noah Anderson'));
  assert.deepEqual(network,[]);
  assert.deepEqual(errors,[]);
});

test('public app is standalone and linked from the landing page',()=>{
  assert.match(site,/AsterCloud/);
  assert.match(site,/href="app\/\?demo=1"/);
  assert.match(html,/data-preview="standalone"/);
  assert.doesNotMatch(html,/\/Users\/|@gmail\.com|workspace-key\.json/i);
  assert.match(html,/changes reset on reload/);
});

test('Pencil ships readable feature disclosures and self-hosted Work Sans', async () => {
  const { readFile } = await import('node:fs/promises');
  const read = path => readFile(new URL('../' + path, import.meta.url));
  const page = String(await read('index.html'));
  assert.equal(page.match(/<details open><summary>/g)?.length, 4);
  assert.match(page, /aria-controls="pencil-features"/);
  for (const subset of ['latin', 'latin-ext']) {
    const font = 'assets/fonts/work-sans-' + subset + '.woff2';
    assert.ok(String(await read('brand-type.css')).includes(font));
    assert.equal((await read(font)).subarray(0, 4).toString(), 'wOF2');
  }
});
