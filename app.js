(()=>{
const firebaseConfig = {
  apiKey: "AIzaSyDnlBwB5f_VNKMLiCw5mcaFRcvT-hailE0",
  authDomain: "project-8f394.firebaseapp.com",
  projectId: "project-8f394",
  storageBucket: "project-8f394.firebasestorage.app",
  messagingSenderId: "196367602864",
  appId: "1:196367602864:web:595a50f82b93ca90019775"
};
const ICO={
 home:'<path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 dev:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 12h8M8 9h4"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>',
 doc:'<path d="M7 3h8l4 4v14H7zM14 3v5h5M10 13h6M10 17h6"/>',hist:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'};
const MENU=[['home','หน้าหลัก'],['chart','กราฟการใช้ไฟฟ้า'],['dev','อุปกรณ์ของฉัน'],['bell','แจ้งเตือน'],['doc','รายงาน'],['hist','ประวัติการแจ้งเหตุ'],['chat','ติดต่อเรา'],['set','ตั้งค่า']];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},sv=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const PG=['dashboard','graph','devices','alerts','reports','history','contact','settings'],PAGE=document.body.dataset.page;
const LIM0={V:[200,240],A:[0,30],W:[0,6000]},lim=()=>LS('limits',LIM0),set=()=>({rate:4.5,...LS('settings',{})});
const NAME={V:'แรงดัน (V)',A:'กระแส (A)',W:'กำลังไฟ (W)'},COL={V:'#1d63e0',A:'#f08a1c',W:'#14a36b'};
const fmt=t=>new Date(t).toLocaleString('th-TH'),hms=t=>new Date(t).toTimeString().slice(0,8);
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let last=null,user=null,cur='V',view=null,lastTs=0;
const online=()=>last&&Date.now()/1000-last.ts<40,unack=()=>LS('alerts',[]).filter(x=>!x.ack);
function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)}

/* บันทึกประวัติ + ตรวจค่าผิดปกติ (เก็บในเบราว์เซอร์นี้) */
function record(d){
  const t=d.ts*1000,log=LS('log',[]),p=log.at(-1);
  if(!p||t-p.t>=5000){log.push({t,v:d.v,a:d.a,w:d.w});sv('log',log.slice(-1500))}
  const k=new Date(t).toLocaleDateString('en-CA'),days=LS('days',{}),x=days[k]||{s:d.e,pk:0};
  x.e=d.e;x.pk=Math.max(x.pk,d.w);days[k]=x;sv('days',days);
  const al=LS('alerts',[]),L=lim();
  ['V','A','W'].forEach(K=>{const v=+d[K.toLowerCase()],[lo,hi]=L[K],ty=v>hi?K+'h':v<lo?K+'l':null;
    if(ty&&!al.find(x=>x.ty==ty&&t-x.t<3e5))al.unshift({t,ty,m:NAME[K]+(ty.endsWith('h')?' สูงเกินกำหนด':' ต่ำกว่ากำหนด'),val:v.toFixed(2)+' '+K})});
  sv('alerts',al.slice(0,300));
  const hs=LS('hrs',{}),hk=k+'#'+new Date(t).getHours(),y=hs[hk]||{s:d.e};y.e=d.e;hs[hk]=y;
  Object.keys(hs).sort().slice(0,-72).forEach(q=>delete hs[q]);sv('hrs',hs);
}
function refresh(){
  const u=unack().length,bc=$('#bc'),nb=$('#nb');
  if(bc){bc.textContent=u;bc.hidden=!u}if(nb){nb.textContent=u;nb.hidden=!u}
  if(!PAGE)dashX();
  if(PAGE){const b=$('#demo');b.className='demo '+(last?(online()?'on':'off'):'');b.textContent=last?(online()?'ข้อมูลจริงจาก ESP32':'ESP32 ออฟไลน์'):'รอข้อมูลจากบอร์ด';view&&view.draw&&view.draw()}
}

/* กราฟ */
function chart(cv,d,tl,col){
  if(document.documentElement.dataset.theme==='dark'&&col==='#1d63e0')col='#5c9bff';
  const dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  if(d.length<2){x.fillStyle=cssv('--muted');x.font='14px Prompt,sans-serif';x.textAlign='center';x.fillText('รอข้อมูลจากบอร์ด ESP32...',w/2,h/2);return}
  const L=52,R=10,T=10,B=26,pw=w-L-R,ph=h-T-B;let lo=Math.min(...d),hi=Math.max(...d);if(hi==lo){hi++;lo--}
  const X=i=>L+pw*i/(d.length-1),Y=v=>T+ph*(1-(v-lo)/(hi-lo));
  x.font='11px Prompt,sans-serif';x.fillStyle=cssv('--muted');x.strokeStyle=cssv('--line');x.textAlign='right';x.textBaseline='middle';
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,y=Y(v);x.beginPath();x.moveTo(L,y);x.lineTo(w-R,y);x.stroke();x.fillText(v.toFixed(1),L-8,y)}
  x.textAlign='center';x.textBaseline='top';[0,.5,1].forEach(f=>{const i=Math.round((d.length-1)*f);x.fillText(tl[i],X(i),h-B+8)});
  const g=x.createLinearGradient(0,T,0,T+ph);g.addColorStop(0,col+'40');g.addColorStop(1,col+'00');
  x.beginPath();d.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.lineTo(X(d.length-1),T+ph);x.lineTo(X(0),T+ph);x.fillStyle=g;x.fill();
  x.beginPath();d.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=col;x.lineWidth=2.4;x.lineJoin='round';x.stroke();
}
const tabs=()=>['V','A','W'].map(k=>`<button data-k="${k}" class="${k==cur?'on':''}">${NAME[k]}</button>`).join('');
const stat=(l,v)=>`<div>${l}<b>${v}</b></div>`;
const dayKwh=x=>Math.max(0,x.e-x.s);

/* ===== หน้าต่าง ๆ ===== */
const IX={ph:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',warn:'<path d="M12 4 2.5 20h19zM12 10v4M12 17v.5"/>',bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',chart:ICO.chart,doc:ICO.doc,dev:ICO.dev,bell:ICO.bell,hist:ICO.hist,set:ICO.set,chat:ICO.chat,sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'};
const CONTACT={phone:'02-123-4567',email:'support@electrical-monitor.com',line:'@electricalmonitor',hours:'จันทร์ - ศุกร์ 08:30 - 17:30 น.',company:'บริษัท ระบบตรวจเช็คไฟฟ้า จำกัด',addr:'123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110'};
const svg=p=>`<svg class="i" viewBox="0 0 24 24">${p}</svg>`;
const put=(s,h)=>{const e=$(s);if(e&&e._h!==h){e.innerHTML=h;e._h=h}};
const tile=(c,i,l,v)=>`<div class="x-tile"><div class="x-ic" style="background:${c}">${svg(i)}</div><div><small>${l}</small><b>${v}</b></div></div>`;
const alRow=(c,i,t,s,r)=>`<div class="x-al ${c}"><div class="x-ai">${svg(i)}</div><div><b>${t}</b><small>${s}</small></div>${r||''}</div>`;
const sev=x=>x.ty[0]=='V'?'r':'o',today=()=>new Date().toLocaleDateString('en-CA');
const dp=K=>K=='V'?1:K=='A'?2:0;
let rng=60,hf='all';
const P={};

P.graph={t:'กราฟการใช้ไฟฟ้า',s:'ดูแนวโน้มค่าไฟฟ้าย้อนหลัง (เก็บเมื่อเปิดหน้าเว็บไว้)',
 html:`<div class="x-sum" id="gs"></div><div class="card"><div class="row"><div class="tabs" id="tabs"></div><div class="tabs" id="rg"></div></div><canvas id="cv" style="height:340px"></canvas></div><div class="x-sum" id="mn"></div>`,
 init(){$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){cur=b.dataset.k;P.graph.draw()}};$('#rg').onclick=e=>{const b=e.target.closest('button');if(b){rng=+b.dataset.n;P.graph.draw()}}},
 draw(){const k=cur.toLowerCase(),L=LS('log',[]).slice(-rng),d=L.map(x=>x[k]);
  put('#tabs',tabs());put('#rg',[[60,'60 ค่า'],[300,'300 ค่า'],[1500,'ทั้งหมด']].map(([n,t])=>`<button data-n="${n}" class="${n==rng?'on':''}">${t}</button>`).join(''));
  chart($('#cv'),d,L.map(x=>hms(x.t)),COL[cur]);
  put('#gs',['V','A','W'].map(K=>{const v=last?+last[K.toLowerCase()]:null;return tile(COL[K],IX.bolt,NAME[K]+(v==null?'':cmp(K,v)?' · ปกติ':' · ผิดปกติ'),v==null?'--':v.toFixed(dp(K)))}).join(''));
  const f=v=>d.length?v.toFixed(2):'--';
  put('#mn',tile('#14a36b',IX.chart,'ต่ำสุด',f(Math.min(...d)))+tile('#1d63e0',IX.chart,'เฉลี่ย',f(d.reduce((a,b)=>a+b,0)/d.length))+tile('#e5484d',IX.chart,'สูงสุด',f(Math.max(...d)))+tile('#8b7cf6',IX.hist,'จำนวนค่าที่บันทึก',d.length))}};
const cmp=(K,v)=>{const [lo,hi]=lim()[K];return v>=lo&&v<=hi};

P.devices={t:'อุปกรณ์ของฉัน',s:'บอร์ด ESP32 / มิเตอร์ที่เชื่อมต่อ',html:`<div class="x-sum" id="ds"></div><div class="x-dev" id="dv"></div>`,
 draw(){const o=online(),n=unack().length;
  put('#ds',tile('#1d63e0',IX.dev,'อุปกรณ์ทั้งหมด',last?1:0)+tile('#14a36b',IX.ok,'ออนไลน์',last&&o?1:0)+tile('#e5484d',IX.warn,'แจ้งเตือนค้าง',n)+tile('#9fb3d1',IX.hist,'ออฟไลน์',last&&!o?1:0));
  const L=lim(),m=(K,v,u)=>{const hi=L[K][1],p=Math.min(100,v/hi*100);return `<div class="x-m"><div class="row"><span>${NAME[K]}</span><b>${v.toFixed(dp(K))} / ${hi} ${u}</b></div><div class="x-meter"><i style="width:${p}%;${p>90?'background:var(--err)':''}"></i></div></div>`};
  put('#dv',last?`<div class="card"><div class="x-head"><div class="x-ic" style="background:${o?'#1d63e0':'#9fb3d1'}">${svg(IX.dev)}</div><div><b>มิเตอร์ไฟฟ้าหลัก</b><small>meter1 · ESP32</small></div><span class="pill ${o?'':'w'}">${o?'ออนไลน์':'ออฟไลน์'}</span></div>
   ${m('V',+last.v,'V')}${m('A',+last.a,'A')}${m('W',+last.w,'W')}<div class="row" style="margin:0;font-size:.82rem;color:var(--muted)"><span>พลังงานสะสม <b style="color:var(--ink)">${(+last.e).toFixed(2)} kWh</b></span><span>อัปเดต ${fmt(last.ts*1000)}</span></div></div>`
   :'<div class="card"><p class="empty">ยังไม่มีอุปกรณ์เชื่อมต่อ<br>เมื่อบอร์ด ESP32 ส่งข้อมูล อุปกรณ์จะแสดงที่นี่</p></div>')}};

P.alerts={t:'แจ้งเตือน',s:'เหตุการณ์ที่ยังไม่รับทราบ',html:`<div class="x-sum" id="as"></div><div class="card"><div class="row"><h2 style="margin:0">รายการแจ้งเตือน</h2><button class="btn l" data-act="ackAll">รับทราบทั้งหมด</button></div><div id="al"></div></div>`,
 draw(){const A=LS('alerts',[]),a=A.filter(x=>!x.ack);
  put('#as',tile('#e5484d',IX.warn,'ยังไม่รับทราบ',a.length)+tile('#14a36b',IX.ok,'รับทราบแล้ว',A.length-a.length)+tile('#1d63e0',IX.bell,'ทั้งหมด',A.length));
  put('#al',a.length?a.map(x=>alRow(sev(x),IX.warn,x.m,x.val,`<time>${fmt(x.t)}</time><button class="btn l" data-act="ack" data-t="${x.t}">รับทราบ</button>`)).join(''):alRow('g',IX.ok,'ระบบทำงานปกติ',last?'มิเตอร์ไฟฟ้าหลัก · อัปเดต '+fmt(last.ts*1000):'รอข้อมูลจากบอร์ด'))}};

P.reports={t:'รายงาน',s:'สรุปการใช้ไฟฟ้ารายวันและค่าไฟโดยประมาณ',
 html:`<div class="x-sum" id="rs"></div><div class="card"><div class="row"><h2 style="margin:0">พลังงานรายวัน (kWh)</h2><button class="btn" data-act="csv">ดาวน์โหลด CSV</button></div><div id="bc2"></div></div><div class="card"><h2>ตารางรายวัน</h2><table><thead><tr><th>วันที่</th><th>พลังงาน (kWh)</th><th>กำลังไฟสูงสุด (W)</th><th>ค่าไฟ (บาท)</th></tr></thead><tbody id="tb"></tbody></table></div>`,
 draw(){const r=set().rate,D=Object.entries(LS('days',{})).sort(),tot=D.reduce((a,[,x])=>a+dayKwh(x),0),top=D.slice().sort((a,b)=>dayKwh(b[1])-dayKwh(a[1]))[0],pk=Math.max(0,...D.map(([,x])=>x.pk));
  put('#rs',tile('#8b7cf6',IX.bolt,'พลังงานรวม (kWh)',tot.toFixed(2))+tile('#14a36b',IX.doc,'ค่าไฟรวม (บาท)',(tot*r).toFixed(2))+tile('#f08a1c',IX.chart,'วันที่ใช้มากสุด',top?top[0].slice(5):'--')+tile('#e5484d',IX.bolt,'กำลังไฟสูงสุด (W)',pk?Math.round(pk):'--'));
  const B=D.slice(-14),mx=Math.max(.001,...B.map(([,x])=>dayKwh(x)));
  put('#bc2',B.length?`<div class="bars">${B.map(([k,x],i)=>`<i class="${i==B.length-1?'now':''}" style="height:${Math.max(3,dayKwh(x)/mx*100)}%" data-t="${k} · ${dayKwh(x).toFixed(3)} kWh"></i>`).join('')}</div><div class="xl"><span>${B[0][0].slice(5)}</span><span>${B.at(-1)[0].slice(5)}</span></div>`:'<p class="empty">ยังไม่มีข้อมูล</p>');
  put('#tb',D.length?D.slice().reverse().map(([k,x])=>`<tr><td>${k}</td><td>${dayKwh(x).toFixed(3)}</td><td>${Math.round(x.pk)}</td><td>${(dayKwh(x)*r).toFixed(2)}</td></tr>`).join(''):'<tr><td colspan="4" class="empty">ยังไม่มีข้อมูล</td></tr>')}};

P.history={t:'ประวัติการแจ้งเหตุ',s:'บันทึกเหตุการณ์ผิดปกติทั้งหมด',
 html:`<div class="card"><div class="row"><div class="tabs" id="hf"></div><button class="btn r" data-act="clr">ล้างประวัติ</button></div><div id="hl"></div></div>`,
 init(){$('#hf').onclick=e=>{const b=e.target.closest('button');if(b){hf=b.dataset.f;P.history.draw()}}},
 draw(){const A=LS('alerts',[]),u=A.filter(x=>!x.ack).length,L=A.filter(x=>hf=='all'||(hf=='un')==!x.ack).slice(0,100);
  put('#hf',[['all','ทั้งหมด ('+A.length+')'],['un','ใหม่ ('+u+')'],['ak','รับทราบแล้ว ('+(A.length-u)+')']].map(([k,t])=>`<button data-f="${k}" class="${k==hf?'on':''}">${t}</button>`).join(''));
  put('#hl',L.length?L.map(x=>alRow(x.ack?'n':sev(x),IX.warn,x.m,x.val+(x.ack?' · รับทราบแล้ว':''),`<time>${fmt(x.t)}</time>`)).join(''):'<p class="empty">ไม่มีประวัติการแจ้งเหตุ</p>')}};

const ci=(c,i,l,v)=>`<div class="x-ci"><div class="x-ic" style="background:${c}">${svg(i)}</div><div><small>${l}</small><b>${esc(v)}</b></div></div>`;
P.contact={t:'ติดต่อเรา',s:'ช่องทางติดต่อและส่งข้อความถึงทีมงาน',
 html:`<section class="g3"><div class="card"><h2>ข้อมูลติดต่อ</h2>${ci('#1d63e0',IX.ph,'โทรศัพท์',CONTACT.phone)}${ci('#3d8bff',IX.mail,'อีเมล',CONTACT.email)}${ci('#06c755',IX.chat,'LINE',CONTACT.line)}${ci('#f08a1c',IX.hist,'เวลาทำการ',CONTACT.hours)}</div>
 <div class="card"><h2>ที่ตั้งของเรา</h2><div class="x-map"><svg viewBox="0 0 400 190"><rect width="400" height="190" fill="#e9f1fb"/><path d="M0 130 140 90 260 110 400 60M120 0 160 190M250 0 230 190M0 40 400 150" stroke="#fff" stroke-width="12" fill="none"/><path d="M0 130 140 90 260 110 400 60" stroke="#fbd98a" stroke-width="5" fill="none"/><rect x="290" y="20" width="70" height="40" rx="8" fill="#cfe8d5"/><g transform="translate(196 52)"><path d="M0 0c-14 0-22 11-22 22 0 16 22 38 22 38s22-22 22-38C22 11 14 0 0 0z" fill="#e5484d"/><circle cy="22" r="8" fill="#fff"/></g></svg></div>
 <div class="x-addr"><div class="x-ic" style="background:#1d63e0">${svg(IX.pin)}</div><div><b>${esc(CONTACT.company)}</b><small>${esc(CONTACT.addr)}</small></div></div></div></section>
 <div class="card"><h2>${svg(IX.mail)} ส่งข้อความ</h2><div class="form"><div><label>ชื่อ</label><input id="n"></div><div><label>อีเมลตอบกลับ</label><input id="e" type="email"></div></div><label>ข้อความ</label><textarea id="m" rows="5" placeholder="พิมพ์ข้อความของคุณที่นี่"></textarea><br><br><button class="btn" data-act="send">ส่งข้อความ</button></div>`,
 init(){$('#n').value=user.displayName||'';$('#e').value=user.email||''}};

P.settings={t:'ตั้งค่า',s:'ปรับเกณฑ์แจ้งเตือนและค่าไฟ (ซิงก์ผ่านบัญชีของคุณ)',
 html:`<div class="card x-prof"><div class="x-big" id="pav"></div><div><b id="pnm"></b><small id="pem"></small></div><span class="pill">บัญชีผู้ใช้</span></div>
 <section class="g3"><div class="card"><h2>${svg(IX.set)} ทั่วไป</h2><label>ชื่อที่แสดง</label><input id="name"><label>ค่าไฟ (บาท/kWh)</label><input id="rate" type="number" step="0.01"></div>
 <div class="card"><h2>${svg(IX.bolt)} เกณฑ์แจ้งเตือน</h2><div class="form"><div><label>แรงดันต่ำสุด (V)</label><input id="Vl" type="number"></div><div><label>แรงดันสูงสุด (V)</label><input id="Vh" type="number"></div><div><label>กระแสสูงสุด (A)</label><input id="Ah" type="number"></div><div><label>กำลังไฟสูงสุด (W)</label><input id="Wh" type="number"></div></div></div></section>
 <div class="card"><h2>${svg(IX.moon)} รูปแบบการแสดงผล</h2><div class="x-themes" id="thm"><button class="x-th" data-th="light"><span class="pv l"><i></i><b><u></u><u></u></b></span><span class="t">${svg(IX.sun)} โทนสว่าง</span></button><button class="x-th" data-th="dark"><span class="pv d"><i></i><b><u></u><u></u></b></span><span class="t">${svg(IX.moon)} โทนมืด</span></button></div></div>
 <div class="x-act"><button class="btn" data-act="saveSet">บันทึกการตั้งค่า</button><button class="btn r" data-act="reset">ล้างข้อมูลที่บันทึกในเครื่องนี้</button></div>`,
 init(){const L=lim(),nm=user.displayName||user.email;$('#pav').textContent=nm.trim()[0].toUpperCase();$('#pnm').textContent=nm;$('#pem').textContent=user.email;
  $('#name').value=user.displayName||'';$('#rate').value=set().rate;$('#Vl').value=L.V[0];$('#Vh').value=L.V[1];$('#Ah').value=L.A[1];$('#Wh').value=L.W[1];thInit()}};

/* ส่วนเสริมของหน้าหลัก: กราฟรายชั่วโมง + แจ้งเตือนล่าสุด */
function dashX(){
  const b=$('#bars');if(b){const d=today(),H=LS('hrs',{}),now=new Date().getHours();let mx=.001;
    const v=[...Array(24).keys()].map(h=>{const x=H[d+'#'+h],k=x?Math.max(0,x.e-x.s):0;mx=Math.max(mx,k);return k});
    if(v.some(k=>k>0)){const h=`<div class="bars" id="bars">${v.map((k,i)=>`<i class="${i==now?'now':''}" style="height:${Math.max(3,k/mx*100)}%" data-t="${i}:00 · ${k.toFixed(3)} kWh"></i>`).join('')}</div>`;
      if(dashX.h!==h){dashX.h=h;b.outerHTML=h}const x=LS('days',{})[d];if(x)$('#tot').textContent=dayKwh(x).toFixed(2)+' kWh'}}
  const A=LS('alerts',[]).slice(0,3);
  put('#lastAl',A.length?A.map(x=>alRow(x.ack?'n':sev(x),IX.warn,x.m,x.val,`<time>${fmt(x.t)}</time>`)).join(''):alRow('g',IX.ok,'ระบบทำงานปกติ',last?'มิเตอร์ไฟฟ้าหลัก · อัปเดต '+hms(last.ts*1000):'รอข้อมูลจากบอร์ด'));
}

function thInit(){
  const mark=()=>document.querySelectorAll('#thm [data-th]').forEach(b=>b.classList.toggle('on',b.dataset.th===EMTheme.get()));
  mark();
  $('#thm').onclick=e=>{const b=e.target.closest('[data-th]');if(!b)return;
    EMTheme.set(b.dataset.th);mark();
    const s={...set(),theme:b.dataset.th};sv('settings',s);
    if(user&&user.uid)db.collection('users').doc(user.uid).set({settings:s},{merge:true}).catch(()=>{});
    toast(b.dataset.th==='dark'?'เปลี่ยนเป็นโหมดมืดแล้ว':'เปลี่ยนเป็นโหมดสว่างแล้ว')}}
const ACT={
 ack(b){sv('alerts',LS('alerts',[]).map(x=>x.t==b.dataset.t?{...x,ack:1}:x));refresh()},
 ackAll(){sv('alerts',LS('alerts',[]).map(x=>({...x,ack:1})));refresh()},
 clr(){if(confirm('ล้างประวัติทั้งหมด?')){sv('alerts',[]);refresh()}},
 csv(){const r=set().rate,t='\uFEFFวันที่,kWh,กำลังไฟสูงสุด(W),ค่าไฟ(บาท)\n'+Object.entries(LS('days',{})).sort().map(([k,x])=>`${k},${dayKwh(x).toFixed(3)},${Math.round(x.pk)},${(dayKwh(x)*r).toFixed(2)}`).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='report.csv';a.click()},
 reset(){if(confirm('ล้างค่าที่วัด รายงาน และแจ้งเตือนที่บันทึกไว้ในเครื่องนี้?')){['log','days','alerts'].forEach(k=>localStorage.removeItem(k));refresh();toast('ล้างข้อมูลแล้ว')}},
 async send(){const m=$('#m').value.trim();if(!m)return toast('กรุณากรอกข้อความ');
  try{await db.collection('users').doc(user.uid).collection('messages').add({name:$('#n').value,email:$('#e').value,message:m,ts:Date.now()});$('#m').value='';toast('ส่งข้อความแล้ว ขอบคุณที่ติดต่อ')}
  catch(e){console.error(e);toast('ส่งไม่ได้ ตรวจกฎ Firestore (firestore.rules)')}},
 async saveSet(){const L={V:[+$('#Vl').value,+$('#Vh').value],A:[0,+$('#Ah').value],W:[0,+$('#Wh').value]},s={...set(),rate:+$('#rate').value||4.5,theme:EMTheme.get()};
  sv('limits',L);sv('settings',s);
  try{const n=$('#name').value.trim();if(n&&n!==user.displayName){await user.updateProfile({displayName:n});$('#uname').textContent=n;$('#av').textContent=n[0].toUpperCase()}
   await db.collection('users').doc(user.uid).set({limits:L,settings:s},{merge:true});toast('บันทึกแล้ว')}
  catch(e){console.error(e);toast('บันทึกในเครื่องแล้ว แต่ซิงก์ขึ้น Firestore ไม่ได้')}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](b)});

/* ===== เริ่มต้น ===== */
firebase.apps.length||firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore();
const bell=$('.bell');if(bell){bell.insertAdjacentHTML('beforeend','<b id="bc" hidden></b>');bell.onclick=()=>goPage('alerts.html')}
const cu=LS('em_user',null);   // ชื่อที่จำไว้ ใช้วาดหน้าได้ทันที ไม่ต้องรอ Firebase (ยังตรวจการล็อกอินจริงอยู่เบื้องหลัง)
const who=n=>{const a=$('#uname'),v=$('#av'),h=$('#hello');if(a)a.textContent=n;if(v)v.textContent=n.trim()[0].toUpperCase();if(h&&!PAGE)h.textContent='สวัสดี, '+n};
if(cu)who(cu.n);
let painted=false;
function paint(){
  if(!PAGE||painted)return;painted=true;
  view=P[PAGE];$('#ptitle').textContent=view.t;$('#psub').textContent=view.s;document.title=view.t+' · ระบบตรวจเช็คไฟฟ้า';
  $('#view').innerHTML=view.html;view.init&&view.init();document.body.classList.add('ready');refresh();
}
if(PAGE){
  $('#nav').innerHTML=MENU.map((m,i)=>`<a href="${PG[i]}.html" class="${PG[i]==PAGE?'on':''}"><svg class="i" viewBox="0 0 24 24">${ICO[m[0]]}</svg>${m[1]}${i==3?'<span class="bd" id="nb" hidden></span>':''}</a>`).join('');
  $('#menu').onclick=()=>$('#side').classList.toggle('open');
  addEventListener('click',e=>{if(!e.target.closest('aside,#menu'))$('#side').classList.remove('open')});
  $('#logout').onclick=async e=>{e.preventDefault();await auth.signOut();location.replace('index.html')};
  if(cu){user={displayName:cu.n,email:cu.e,uid:cu.id};paint()}
}
const lo=$('#logout');lo&&lo.addEventListener('click',()=>{try{localStorage.removeItem('em_user')}catch{}});
addEventListener('themechange',()=>refresh());
auth.onAuthStateChanged(async u=>{
  if(!u){try{localStorage.removeItem('em_user')}catch{}PAGE&&location.replace('index.html');return}
  user=u;const nm=u.displayName||u.email;sv('em_user',{n:nm,e:u.email,id:u.uid});who(nm);paint();
  const before=localStorage.getItem('limits')+localStorage.getItem('settings');
  try{const s=(await db.collection('users').doc(u.uid).get()).data()||{};if(s.limits)sv('limits',s.limits);if(s.settings){sv('settings',s.settings);if(s.settings.theme&&s.settings.theme!==EMTheme.get())EMTheme.set(s.settings.theme)}}catch{}
  if(painted&&view&&view.init&&before!==localStorage.getItem('limits')+localStorage.getItem('settings'))view.init();
  refresh();
  db.collection('readings').doc('latest').onSnapshot(snap=>{const d=snap.data();if(!d)return;const ts=+d.ts;if(!ts||ts===lastTs)return;lastTs=ts;last={...d,ts};record(last);refresh()},e=>console.error(e));
});
setInterval(refresh,5000);
})();
