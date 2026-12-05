/* fx.js — เอฟเฟกต์ + เครื่องเล่นเพลง
   เพิ่มเพลง 2 วิธี: (1) กดปุ่ม ＋ ในเครื่องเล่นมุมขวาล่าง (เก็บในเบราว์เซอร์)
   (2) ใส่ไฟล์ในโฟลเดอร์เดียวกับเว็บ แล้วเพิ่มชื่อใน BUILTIN ด้านล่าง */
(()=>{
const BUILTIN=[/* {n:'เพลงที่ 1',u:'music/song1.mp3'} */];
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LG=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(_){return d}},LS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={pl:'<path d="M8 5v14l11-7z"/>',pa:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',pv:'<path d="M6 5h2v14H6zM20 5v14L9 12z"/>',nx:'<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',ad:'<path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"/>',fx:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'};
const sv=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">${IC[k]}</svg>`;

function boot(){
  const b=document.body;
  b.insertAdjacentHTML('afterbegin','<div class="fx-bg"><i></i><i></i><i></i></div>');
  if(LG('fx_off',false))b.classList.add('fx-off');
  if(!still)particles();
  effects();player();FXPrefs.apply();
}

function particles(){
  const c=document.createElement('canvas');c.id='fxp';b0().prepend(c);
  const x=c.getContext('2d'),m={x:-999,y:-999},dpr=Math.min(devicePixelRatio||1,2);let W,H,P=[];
  const rs=()=>{W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
    P=Array.from({length:Math.min(70,Math.round(W*H/24000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.45,r:Math.random()*1.8+.8}))};
  addEventListener('resize',rs);addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY},{passive:true});
  (function tick(){requestAnimationFrame(tick);if(document.hidden||b0().classList.contains('fx-off'))return;
    x.clearRect(0,0,W,H);const col=document.documentElement.dataset.theme==='dark'?'140,180,255':'29,99,224';
    for(const p of P){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      const dx=m.x-p.x,dy=m.y-p.y;if(dx*dx+dy*dy<22000){p.x+=dx*.012;p.y+=dy*.012}
      x.fillStyle=`rgba(${col},.34)`;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],q=P[j],d=Math.hypot(a.x-q.x,a.y-q.y);
      if(d<130){x.strokeStyle=`rgba(${col},${.15*(1-d/130)})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(q.x,q.y);x.stroke()}}})();
}
function b0(){return document.body}

function effects(){
  const T='.stat,.x-tile,.x-dev .card';
  document.addEventListener('pointermove',e=>{
    const c=e.target.closest&&e.target.closest('.card,.x-tile');if(!c)return;
    const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px');
    if(!still&&c.matches(T)){const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      c.style.transform=`perspective(700px) rotateX(${-py*7}deg) rotateY(${px*9}deg) translateY(-3px)`}
  },{passive:true});
  document.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest(T);if(c&&!c.contains(e.relatedTarget))c.style.transform=''},true);
  document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.btn');if(!t)return;
    const r=t.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='rp';
    d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;t.appendChild(d);setTimeout(()=>d.remove(),650)});
}

/* ===== เครื่องเล่นเพลง ===== */
function player(){
  const A=new Audio(),S={k:'',t:0,on:false,v:.6,...LG('fx_m',{})};let L=[],cur=-1;A.preload='auto';A.volume=S.v;
  document.body.insertAdjacentHTML('beforeend',`<div class="fxm" id="fxm"><div class="fxm-p">
    <div class="fxm-t" id="fxt">ยังไม่มีเพลง</div><div class="fxm-s" id="fxs"><i id="fxb"></i></div>
    <div class="fxm-c"><button id="fxpv" aria-label="ก่อนหน้า">${sv('pv')}</button><button id="fxpl" aria-label="เล่น/หยุด">${sv('pl')}</button><button id="fxnx" aria-label="ถัดไป">${sv('nx')}</button>
    <input type="range" id="fxv" min="0" max="1" step=".05" value="${S.v}" aria-label="เสียง"><button id="fxad" title="เพิ่มเพลง">${sv('ad')}</button><button id="fxfx" title="เปิด/ปิดเอฟเฟกต์พื้นหลัง">${sv('fx')}</button></div>
    <div class="fxm-l" id="fxl"></div><div class="fxm-h" id="fxh"></div><input type="file" id="fxf" accept="audio/*" multiple hidden></div>
    <button class="fxm-d" id="fxd" aria-label="เพลง"><i></i><i></i><i></i><i></i></button></div>`);
  const M=$('#fxm'),save=()=>{S.t=A.currentTime||0;S.v=A.volume;LS('fx_m',S)};

  /* ฐานข้อมูลเก็บไฟล์เพลง */
  const idb=()=>new Promise((res,rej)=>{if(!window.indexedDB)return rej();const r=indexedDB.open('em_music',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const tx=async(m,f)=>{const d=await idb();return new Promise((res,rej)=>{const t=d.transaction('t',m),q=f(t.objectStore('t'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
  async function load(){
    L=BUILTIN.map(o=>({k:o.u,n:o.n,u:o.u}));
    try{(await tx('readonly',s=>s.getAll())).forEach(o=>L.push({k:'db:'+o.id,n:o.name,u:URL.createObjectURL(o.blob),id:o.id}))}catch(_){}
    list();
  }
  function list(){
    const l=$('#fxl');l.innerHTML=L.map((o,i)=>`<div class="fxm-i${i==cur?' on':''}" data-i="${i}"><span>♪ ${esc(o.n)}</span>${o.id?`<button data-d="${o.id}" title="ลบ">×</button>`:''}</div>`).join('');
    $('#fxh').textContent=L.length?'':'กดปุ่ม ＋ เพื่อเลือกไฟล์เพลง (mp3/m4a/wav) จากเครื่องของคุณ';
    $('#fxt').textContent=cur>=0&&L[cur]?L[cur].n:'ยังไม่มีเพลง';
  }
  function pick(i,go){
    if(!L.length)return;cur=(i+L.length)%L.length;A.src=L[cur].u;S.k=L[cur].k;S.t=0;list();
    if(go){S.on=true;A.play().catch(()=>{})}save();
  }
  const tryPlay=()=>A.play().catch(()=>{const g=()=>{if(S.on)A.play().catch(()=>{})};addEventListener('pointerdown',g,{once:true});addEventListener('keydown',g,{once:true})});
  load().then(()=>{
    if(!L.length)return;const i=L.findIndex(o=>o.k===S.k);cur=i<0?0:i;A.src=L[cur].u;list();
    if(i>=0&&S.t)A.addEventListener('loadedmetadata',()=>{try{A.currentTime=S.t}catch(_){}},{once:true});
    if(S.on)tryPlay();
  });

  /* ปุ่มควบคุม */
  const toggle=()=>{if(!L.length){M.classList.add('open');return $('#fxf').click()}if(cur<0)pick(0,true);else if(A.paused){S.on=true;A.play().catch(()=>{})}else{S.on=false;A.pause()}save()};
  $('#fxpl').onclick=toggle;$('#fxnx').onclick=()=>pick(cur+1,true);$('#fxpv').onclick=()=>pick(cur-1,true);
  $('#fxv').oninput=e=>{A.volume=+e.target.value;save()};
  $('#fxd').onclick=e=>{e.stopPropagation();M.classList.toggle('open')};
  document.addEventListener('click',e=>{if(!e.target.closest('#fxm'))M.classList.remove('open')});
  $('#fxad').onclick=()=>$('#fxf').click();
  $('#fxfx').onclick=()=>{const o=document.body.classList.toggle('fx-off');LS('fx_off',o)};
  $('#fxf').onchange=async e=>{const first=!L.length;
    for(const f of e.target.files){try{await tx('readwrite',s=>s.add({name:f.name.replace(/\.[^.]+$/,''),blob:f}))}catch(_){}}
    e.target.value='';const k=cur>=0&&L[cur]?L[cur].k:'';await load();cur=Math.max(0,L.findIndex(o=>o.k===k));
    if(first)pick(0,true);else list();
  };
  $('#fxl').onclick=async e=>{
    const d=e.target.closest('[data-d]');
    if(d){e.stopPropagation();try{await tx('readwrite',s=>s.delete(+d.dataset.d))}catch(_){}const k=L[cur]&&L[cur].k;await load();
      const i=L.findIndex(o=>o.k===k);if(i<0){A.pause();A.removeAttribute('src');cur=-1;S.on=false;list()}else{cur=i;list()}return}
    const i=e.target.closest('[data-i]');if(i)pick(+i.dataset.i,true)};
  $('#fxs').onclick=e=>{if(A.duration){const r=e.currentTarget.getBoundingClientRect();A.currentTime=A.duration*(e.clientX-r.left)/r.width}};

  /* สถานะ */
  A.onplay=()=>{M.classList.add('pl');$('#fxpl').innerHTML=sv('pa')};
  A.onpause=()=>{M.classList.remove('pl');$('#fxpl').innerHTML=sv('pl')};
  A.onended=()=>pick(cur+1,true);
  A.ontimeupdate=()=>{if(A.duration)$('#fxb').style.width=A.currentTime/A.duration*100+'%'};
  setInterval(()=>{if(!A.paused)save()},1000);addEventListener('pagehide',save);
}

/* ===== การตั้งค่าส่วนตัว (ใช้ทุกหน้า) ===== */
const PD={accent:0,fs:100,compact:false,warm:false,snd:true,notif:false,player:true};
const ACC=[['#3f6fd8','#6b97e8'],['#7a5fd0','#a595e6'],['#2f9e7a','#6cc7a6'],['#d9822b','#efb36a'],['#d0507f','#e88fb0']];
window.FXPrefs={ACC,get:()=>({...PD,...LG('em_pref',{})}),
  set(o){LS('em_pref',{...this.get(),...o});this.apply()},
  apply(){const p=this.get(),r=document.documentElement,c=ACC[p.accent]||ACC[0];
    r.style.setProperty('--blue',c[0]);r.style.setProperty('--blue2',c[1]);r.style.fontSize=p.fs+'%';
    document.body.classList.toggle('compact',!!p.compact);document.body.classList.toggle('warm',!!p.warm);const m=$('#fxm');if(m)m.style.display=p.player?'':'none'},
  beep(){try{const C=window._fxac||(window._fxac=new(window.AudioContext||window.webkitAudioContext)());C.resume&&C.resume();
    [0,.18].forEach((d,i)=>{const o=C.createOscillator(),g=C.createGain(),t=C.currentTime+d;o.frequency.value=i?660:880;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.16);
      o.connect(g);g.connect(C.destination);o.start(t);o.stop(t+.18)})}catch(_){}}};
/* เฝ้าดูแจ้งเตือนใหม่ -> เสียง + แจ้งเตือนบนเบราว์เซอร์ */
let seen=Math.max(0,...LG('alerts',[]).map(x=>+x.t||0));
setInterval(()=>{const A=LG('alerts',[]);if(!A.length)return;const n=A.filter(x=>+x.t>seen&&!x.ack);seen=Math.max(seen,...A.map(x=>+x.t||0));
  if(!n.length)return;const p=FXPrefs.get();if(p.snd)FXPrefs.beep();
  if(p.notif&&window.Notification&&Notification.permission==='granted')try{new Notification('แจ้งเตือนระบบไฟฟ้า',{body:n[0].m||''})}catch(_){}},2000);
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
