/* Flyff Pet Timer V4.3 Classic+Cloud (SPA)
   - Local-first app with optional Google Drive sync (placeholder)
   - To enable Drive sync, set GOOGLE_CLIENT_ID and configure OAuth redirect & Drive API
*/
const STORAGE_KEY = 'flyff_v4_3_chars';
const DONE_KEY = 'flyff_v4_3_done';
const GOOGLE_CLIENT_ID = '174966489151-cfe9hpjfmvd24hlln724v1r51fqg45mj.apps.googleusercontent.com'; // <-- Trage hier deine Google OAuth Client ID ein (optional).

const PET_MAP = { "F Pet":10, "E Pet":20, "D Pet":50, "C Pet":50, "B Pet":75, "A Pet":250 };
const TYPES = ["F Pet","E Pet","D Pet","C Pet","B Pet","A Pet"];

let chars = [];
let doneCounts = {}; // per type

// --- Utilities ---
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(chars)); localStorage.setItem(DONE_KEY, JSON.stringify(doneCounts||{})); }
function load(){ try{ chars = JSON.parse(localStorage.getItem(STORAGE_KEY))||[]; doneCounts = JSON.parse(localStorage.getItem(DONE_KEY))||{}; }catch(e){ chars=[]; doneCounts={}; } if(chars.length===0){ seedDefaults(); save(); } }
function seedDefaults(){
  const defaults = [
    {name:'Raditz', types:['F Pet','D Pet','C Pet']},
    {name:'Brando', types:['E Pet','D Pet','C Pet']},
    {name:'Roh', types:['E Pet','D Pet','C Pet']},
    {name:'Nappa', types:['F Pet','D Pet','C Pet']},
    {name:'BerryTV', types:['E Pet','D Pet','C Pet']},
    {name:'Stam', types:['E Pet','D Pet','C Pet']},
  ];
  defaults.forEach(d=>{
    const id = Date.now()+Math.random();
    const timers = d.types.slice(0,3).map(t=>({ type:t, duration:PET_MAP[t], progress:0, start:null, end:null, running:false }));
    chars.push({id,name:d.name,timers});
  });
}
// --- Render ---
function render(){
  const c = document.getElementById('chars'); c.innerHTML='';
  chars.forEach((ch,ci)=>{
    const card = document.createElement('div'); card.className='card';
    const header = document.createElement('div'); header.innerHTML = `
      <div class="charName"><input class="nameInput" data-id="${ch.id}" value="${escapeHtml(ch.name)}" /></div>
      <button class="deleteX" title="Char löschen">✖</button>
    `;
    card.appendChild(header);
    const delBtn = header.querySelector('.deleteX');
    delBtn.addEventListener('click', ()=>{ if(confirm('Charakter löschen?')){ chars.splice(ci,1); save(); render(); } });
    // slots vertical as requested
    ch.timers.forEach((t,ti)=>{
      const slot = document.createElement('div'); slot.className='slot';
      const label = document.createElement('div'); label.className='label'; label.textContent = `Slot ${ti+1}`;
      const controls = document.createElement('div'); controls.className='rowControls';
      const sel = document.createElement('select');
      sel.innerHTML = `<option value="">(Pet wählen)</option>` + TYPES.map(x=>`<option value="${x}" ${t.type===x?'selected':''}>${x}</option>`).join('');
      sel.addEventListener('change', (e)=>{ setType(ci,ti,e.target.value); });
      const num = document.createElement('input'); num.type='number'; num.min=0; num.max=99; num.value = t.progress||0; num.addEventListener('change', (e)=>{ setProgress(ci,ti,parseFloat(e.target.value)||0); });
      const startBtn = document.createElement('button'); startBtn.textContent='Start'; startBtn.addEventListener('click', ()=>startTimer(ci,ti));
      const resetBtn = document.createElement('button'); resetBtn.textContent='Reset'; resetBtn.addEventListener('click', ()=>resetTimer(ci,ti));
      controls.append(sel,num,startBtn,resetBtn);
      const pbar = document.createElement('div'); pbar.className='progressBar';
      const fill = document.createElement('div'); fill.className='progressFill'; fill.style.width = ((t.progress||0)) + '%';
      pbar.appendChild(fill);
      const tip = document.createElement('div'); tip.className='tooltip';
      slot.append(label,controls,pbar,tip);
      card.appendChild(slot);
    });
    c.appendChild(card);
  });
  // attach name inputs
  document.querySelectorAll('.nameInput').forEach(inp=>{
    inp.addEventListener('change', (e)=>{ const id=parseFloat(e.target.dataset.id); const ch=chars.find(x=>x.id===id); if(ch){ ch.name=e.target.value; save(); updateAll(); } });
  });
  updateAll();
}

// --- Actions ---
function addChar(){ const id=Date.now()+Math.random(); const timers=[{type:'',duration:0,progress:0,start:null,end:null,running:false},{type:'',duration:0,progress:0,start:null,end:null,running:false},{type:'',duration:0,progress:0,start:null,end:null,running:false}]; chars.push({id,name:'Neuer Char',timers}); save(); render(); }
function setType(ci,ti,type){ const t=chars[ci].timers[ti]; t.type=type; t.duration=PET_MAP[type]||0; save(); render(); }
function setProgress(ci,ti,p){ const t=chars[ci].timers[ti]; t.progress=Math.max(0,Math.min(99,Math.round(p))); save(); render(); }
function startTimer(ci,ti){ const t=chars[ci].timers[ti]; if(!t.type||!t.duration){ alert('Wähle Pet-Typ'); return;} const now=Date.now(); const remainingMs=Math.round((1 - (t.progress||0)/100) * t.duration * 3600000); t.start=now; t.end=now+remainingMs; t.running=true; save(); render(); }
function resetTimer(ci,ti){ const t=chars[ci].timers[ti]; t.progress=0; t.start=null; t.end=null; t.running=false; save(); render(); }

// --- Update loop ---
function updateAll(){
  const now=Date.now();
  // counts
  const inProgressCounts = {}; const doneCountsLocal = {}; TYPES.forEach(tp=>{ inProgressCounts[tp]=0; doneCountsLocal[tp]=doneCounts[tp]||0; });
  // update visuals
  const cards = document.querySelectorAll('.card');
  chars.forEach((ch,ci)=>{
    ch.timers.forEach((t,ti)=>{
      const card = cards[ci]; if(!card) return;
      const slot = card.querySelectorAll('.slot')[ti];
      const fill = slot.querySelector('.progressFill');
      const tip = slot.querySelector('.tooltip');
      if(t && t.running && t.end){
        const rem = Math.max(0, t.end - now);
        const total = t.duration * 3600000;
        let pct = Math.min(100, Math.round((1 - rem/total) * 100));
        if(pct>=100){
          pct=100;
          if(t.running){
            t.running=false; t.start=null; t.end=null; t.progress=100;
            // increment doneCounts
            if(t.type) doneCounts[t.type]=(doneCounts[t.type]||0)+1;
            save();
          }
        } else {
          if(t.type) inProgressCounts[t.type]++;
        }
        fill.style.width = pct + '%';
        // gradient by pct
        if(pct<40) fill.style.background = 'linear-gradient(90deg,var(--accent1),var(--accent2))';
        else if(pct<60) fill.style.background = 'linear-gradient(90deg,var(--accent1),var(--accent2))';
        else if(pct<85) fill.style.background = 'linear-gradient(90deg,var(--accent1),var(--accent2))';
        else fill.style.background = 'linear-gradient(90deg,var(--good1),var(--good2))';
        const hh = Math.floor(rem/3600000); const mm = Math.floor((rem%3600000)/60000); tip.textContent = (t.type? t.type + ' · ':'') + 'Fertig: ' + new Date((t.end||0)).toLocaleString() + ' · Noch ' + hh + 'h ' + mm + 'm';
      } else {
        const pct = t.progress||0;
        fill.style.width = pct + '%';
        fill.style.background = pct>=100 ? 'linear-gradient(90deg,var(--good1),var(--good2))' : 'linear-gradient(90deg,var(--accent1),var(--accent2))';
        tip.textContent = '';
      }
      // inner text: percent + remaining if running
      const innerPct = t.progress>=100?100:(t.start? Math.min(100, Math.round((t.duration*3600000 - Math.max(0,(t.end||0)-now))/(t.duration*3600000)*100)):t.progress||0);
      const remainingText = t.end? (function(){ const r=Math.max(0,(t.end||0)-now); const hh=Math.floor(r/3600000); const mm=Math.floor((r%3600000)/60000); const ss=Math.floor((r%60000)/1000); return `${hh}h ${mm}m ${ss}s`; })() : '';
      fill.textContent = innerPct + '% ' + (remainingText? '– ' + remainingText : '');
    });
  });
  // update counters display
  const counters = document.getElementById('counters');
  const anyActive = Object.values(inProgressCounts).some(v=>v>0);
  const anyDone = Object.values(doneCounts).some(v=>v>0);
  if(anyActive || anyDone) counters.classList.remove('hidden'); else counters.classList.add('hidden');
  counters.innerHTML = '';
  const inBox = document.createElement('div'); inBox.className='counterBox'; inBox.innerHTML = `<div class="label">🐣 In Bearbeitung</div><div class="value">${TYPES.map(tp=>tp.split(' ')[0]+': '+(inProgressCounts[tp]||0)).join(' | ')}</div>`;
  const doneBox = document.createElement('div'); doneBox.className='counterBox'; doneBox.innerHTML = `<div class="label">✅ Fertig gesamt</div><div class="value">${TYPES.map(tp=>tp.split(' ')[0]+': '+(doneCounts[tp]||0)).join(' | ')}</div><button id="resetDone" style="margin-left:8px">Reset</button>`;
  counters.appendChild(inBox); counters.appendChild(doneBox);
  document.getElementById('resetDone')?.addEventListener('click', ()=>{ if(confirm('Alle Fertigen zurücksetzen?')){ TYPES.forEach(tp=>doneCounts[tp]=0); save(); updateAll(); } });
  // today list
  updateTodayList();
  // overview panel show/hide
  const overview = document.getElementById('overviewPanel');
  overview.classList.toggle('hidden', !anyActive);
  renderTabs();
  save();
}

// --- Today list ---
function updateTodayList(){
  const ul = document.getElementById('todayList'); ul.innerHTML='';
  const today = new Date().toDateString();
  const items = [];
  chars.forEach(ch=> ch.timers.forEach(t=>{ if(t && t.end){ const d=new Date(t.end); if(d.toDateString()===today && Date.now()<t.end){ items.push(`${ch.name} (${t.type}) — ${d.toLocaleTimeString()}`); } } }));
  if(items.length===0) ul.innerHTML='<li>Keine Pets heute fertig.</li>'; else ul.innerHTML = items.map(i=>`<li>${i}</li>`).join('');
}

// --- Tabs/overview ---
function renderTabs(){
  const tabs = document.getElementById('tabs'); tabs.innerHTML='';
  const contents = document.getElementById('tabContents'); contents.innerHTML='';
  TYPES.forEach(tp=>{
    const btn = document.createElement('button'); btn.className='tabBtn'; btn.textContent = tp.split(' ')[0];
    btn.addEventListener('click', ()=>{ document.querySelectorAll('.tabBtn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); showTab(tp); });
    tabs.appendChild(btn);
    const box = document.createElement('div'); box.className='panel'; box.id = 'tab-'+tp.replace(' ','-');
    const rows = [];
    chars.forEach(ch=> ch.timers.forEach(t=>{ if(t && t.type===tp){ const rem = t.end? Math.max(0,t.end-Date.now()):0; const pct = t.start? Math.min(100, Math.round((1 - rem/(t.duration*3600000))*100)): (t.progress||0); rows.push(`${ch.name} — ${pct}% ${t.end? ' (fertig: '+new Date(t.end).toLocaleString()+')':''}`); } }));
    box.innerHTML = rows.length? '<ul>'+rows.map(r=>`<li>${escapeHtml(r)}</li>`).join('')+'</ul>':'<p class="small">Keine aktiven Pets.</p>';
    contents.appendChild(box);
  });
  // activate first
  document.querySelectorAll('.tabBtn')[0]?.classList.add('active');
  showTab(TYPES[0]);
}

function showTab(tp){
  document.querySelectorAll('#tabContents .panel').forEach(p=>p.classList.remove('active'));
  document.querySelector('#tab-'+tp.replace(' ','-'))?.classList.add('active');
}

// --- Import/Export ---
document.getElementById('addCharBtn').addEventListener('click', addChar);
document.getElementById('exportBtn').addEventListener('click', ()=>{
  const data = JSON.stringify(chars, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='flyff_export.json'; a.click(); URL.revokeObjectURL(url);
});
document.getElementById('importBtn').addEventListener('click', ()=> document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', (e)=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const parsed=JSON.parse(r.result); if(Array.isArray(parsed)){ chars=parsed; save(); render(); }else alert('Ungültiges Format'); }catch(err){ alert('Fehler beim Einlesen'); } }; r.readAsText(f); });

// --- Google Drive Sync Placeholder ---
document.getElementById('loginBtn').addEventListener('click', ()=>{
  if(!GOOGLE_CLIENT_ID){
    alert('Google Sync nicht konfiguriert. Trage deine GOOGLE_CLIENT_ID in app.js ein oder deploye und setze als Umgebungsvariable.');
    return;
  }
  // Placeholder: real implementation requires OAuth flow and Drive API calls.
  alert('Google Sync: Bitte folge der README, um Google OAuth zu konfigurieren.');
});

// --- helpers ---
function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// init
load(); render(); setInterval(updateAll,1000);
