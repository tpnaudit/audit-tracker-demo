// สร้าง audit-tracker-demo/index.html จาก audit-tracker/index.html (ของจริง) — ไม่แตะ seed-data.js ของเดโม่
// ใช้: node apps/audit-tracker-demo/tools/build-demo.js   (แอปจริงเพิ่มฟีเจอร์ → รันใหม่ → ทดสอบ → commit + push repo audit-tracker-demo)
const fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'..','..','audit-tracker','index.html'),OUT=path.join(__dirname,'..','index.html');
let s=fs.readFileSync(SRC,'utf8');
function rep(a,b,all){const n=s.split(a).length-1;if(!n||(!all&&n!==1))throw new Error('anchor x'+n+': '+a.slice(0,80));s=all?s.split(a).join(b):s.replace(a,()=>b);}
rep('<title>Audit Tracker — ทะเบียนงบสอบบัญชี</title>','<title>Audit Tracker (เดโม่) — ทะเบียนงบสอบบัญชี</title>');
rep('ทะเบียนงบสอบบัญชี — TPN Audit</small>','ทะเบียนงบสอบบัญชี — เดโม่ · ข้อมูลสมมติ</small>');
rep('<script src="seed-data.enc.js"></script>\n','');rep('<script src="sync-token.enc.js"></script>\n','');
rep('TPN Audit · Audit Tracker</div>','เดโม่ · Audit Tracker</div>');
rep('auditTrackerSyncSkip','demoTrackerSyncSkip',1);rep('auditTrackerSync','demoTrackerSync',1);
rep('auditTrackerData','demoTrackerData',1);rep('auditPivotCfg','demoPivotCfg',1);rep('auditTrackerYear','demoTrackerYear',1);
rep('audit-tracker-data','demo-data-nonexistent',1);
rep(`async function loadCrmContacts(){
  if(!syncCfg||!syncCfg.token||!syncCfg.pin)return;`,`/* เดโม่: อ่านข้อมูลอีกแอปจาก localStorage (origin เดียวกัน) ถ้ายังไม่เคยเปิดให้ใช้ seed-data ของแอปนั้น */
async function demoReadOther(key,seedUrl){
  try{const raw=localStorage.getItem(key);if(raw)return JSON.parse(raw);}catch(e){}
  try{const t=await (await fetch(seedUrl,{cache:'no-store'})).text();return {records:JSON.parse(t.replace(/^\\s*window\\.SEED_DATA\\s*=\\s*/,'').replace(/;\\s*$/,''))};}catch(e){return null;}
}
async function loadCrmContacts(){
  const d=await demoReadOther('demoCrmData','../audit-crm-demo/seed-data.js');
  if(d)crmContacts=[...new Set((d.records||[]).filter(r=>!r.deleted&&r.name).map(r=>r.name.trim()))];
  return;`);
rep(`  renderYearSel();fillMonthSel();resetForm();renderDash();
  if(!localStorage.getItem(LS_KEY))save();`,`  renderYearSel();fillMonthSel();resetForm();renderDash();
  loadCrmContacts();
  /* เดโม่: ลิงก์ข้อมูลระหว่างหลายแท็บ และรับชื่อคอนแทคจาก CRM */
  window.addEventListener('storage',e=>{
    if(e.key==='demoCrmData'){loadCrmContacts();return;}
    if(e.key!==LS_KEY)return;
    try{const o=JSON.parse(e.newValue||'{}');records=o.records||[];lists=o.lists||lists;}catch(_){return;}
    renderYearSel();const pg=document.querySelector('.page.show').id;
    if(pg==='pg-dash')renderDash();else if(pg==='pg-list')renderList();else if(pg==='pg-data'&&typeof renderDataStat==='function')renderDataStat();
  });
  if(!localStorage.getItem(LS_KEY))save();`);
const left=s.match(/auditTracker|auditPivot|audit-tracker-data|sync-token\.enc|seed-data\.enc/g);
if(left)throw new Error('ค้าง: '+[...new Set(left)].join(','));
const m=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)];m.forEach(x=>new Function(x[1]));
fs.writeFileSync(OUT,s);console.log('wrote',OUT,s.length);
