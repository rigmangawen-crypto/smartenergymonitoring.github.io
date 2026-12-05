/* settings-plus.js — เพิ่มหมวดตั้งค่าในหน้า "ตั้งค่า" (บันทึกทันทีเมื่อเปลี่ยน) */
(()=>{
const $=s=>document.querySelector(s),ic=k=>typeof svg==='function'&&typeof IX==='object'&&IX[k]?svg(IX[k]):'';
const say=m=>typeof toast==='function'?toast(m):alert(m);
const KEYS=['limits','settings','em_pref','em_theme','fx_off'];
const row=(id,t,d,on)=>`<div class="x-row"><div>${t}<small>${d}</small></div><input type="checkbox" class="x-sw" id="${id}"${on?' checked':''}></div>`;
function build(){
  const a=$('.x-act');if(!a||$('#xp')||!window.FXPrefs)return false;
  const p=FXPrefs.get(),fxOn=localStorage.getItem('fx_off')!=='true';
  a.insertAdjacentHTML('beforebegin',`<section class="g3" id="xp">
  <div class="card"><h2>${ic('sun')} ลักษณะการแสดงผล</h2>
   <label>สีหลักของระบบ</label><div class="x-cl" id="xcl">${FXPrefs.ACC.map((c,i)=>`<button data-i="${i}" class="${i==p.accent?'on':''}" style="background:linear-gradient(135deg,${c[0]},${c[1]})" aria-label="สี ${i+1}"></button>`).join('')}</div>
   <label>ขนาดตัวอักษร</label><select id="xfs">${[90,100,110,125].map(v=>`<option value="${v}"${v==p.fs?' selected':''}>${v}%</option>`).join('')}</select>
   ${row('xcp','โหมดกะทัดรัด','ลดระยะห่าง แสดงข้อมูลได้มากขึ้นในหน้าจอ',p.compact)}
   ${row('xwm','โหมดถนอมสายตา','ฟิลเตอร์โทนอุ่น ลดแสงฟ้า เหมาะกับการใช้ตอนกลางคืน',p.warm)}
   ${row('xfx','เอฟเฟกต์พื้นหลัง','อนุภาคและแสงเคลื่อนไหว (ปิดเพื่อให้เครื่องลื่นขึ้น)',fxOn)}
   ${row('xpl','แสดงเครื่องเล่นเพลง','ปุ่มเพลงมุมขวาล่าง',p.player)}</div>
  <div class="card"><h2>${ic('bell')} การแจ้งเตือน</h2>
   ${row('xsn','เสียงเตือน','เล่นเสียงเมื่อมีแจ้งเตือนใหม่ขณะเปิดเว็บอยู่',p.snd)}
   ${row('xnt','แจ้งเตือนบนเบราว์เซอร์','แสดงป๊อปอัปของเบราว์เซอร์เมื่อมีแจ้งเตือนใหม่',p.notif)}
   <div class="x-bt"><button class="btn l" id="xts">ทดสอบเสียง</button></div>
   <label>บัญชีผู้ใช้</label><div class="x-row" style="border:0;padding:0"><div id="xem" style="word-break:break-all"></div></div>
   <div class="x-bt"><button class="btn l" id="xpw">ส่งลิงก์ตั้งรหัสผ่านใหม่ทางอีเมล</button></div></div></section>
  <div class="card" id="xdt"><h2>${ic('doc')} จัดการข้อมูล</h2>
   <div class="x-row"><div>สำรองการตั้งค่า<small>บันทึกเกณฑ์แจ้งเตือน ค่าไฟ และการแสดงผลเป็นไฟล์ JSON</small></div><button class="btn l" id="xex">ส่งออก</button></div>
   <div class="x-row"><div>นำเข้าการตั้งค่า<small>เลือกไฟล์ที่สำรองไว้ แล้วหน้าจะโหลดใหม่</small></div><button class="btn l" id="xim">นำเข้า</button><input type="file" id="xif" accept=".json,application/json" hidden></div>
   <div class="x-row"><div>ล้างเฉพาะประวัติแจ้งเตือน<small>ไม่แตะข้อมูลรายงานและการวัด</small></div><button class="btn r" id="xca">ล้าง</button></div>
   <div class="x-row"><div>ล้างเฉพาะรายงานการใช้ไฟ<small>ลบข้อมูลรายวันและรายชั่วโมงในเครื่องนี้</small></div><button class="btn r" id="xcr">ล้าง</button></div>
   <div class="x-row"><div>คืนค่าการแสดงผลเริ่มต้น<small>สี ขนาดตัวอักษร โหมดกะทัดรัด เสียง เอฟเฟกต์</small></div><button class="btn l" id="xrs">คืนค่า</button></div></div>`);
  const cu=(()=>{try{return JSON.parse(localStorage.getItem('em_user'))}catch(_){return null}})();$('#xem').textContent=cu?cu.e:'—';
  $('#xcl').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;FXPrefs.set({accent:+b.dataset.i});document.querySelectorAll('#xcl button').forEach(x=>x.classList.toggle('on',x==b))};
  $('#xfs').onchange=e=>FXPrefs.set({fs:+e.target.value});
  $('#xcp').onchange=e=>FXPrefs.set({compact:e.target.checked});
  $('#xwm').onchange=e=>FXPrefs.set({warm:e.target.checked});
  $('#xpl').onchange=e=>FXPrefs.set({player:e.target.checked});
  $('#xfx').onchange=e=>{const off=!e.target.checked;document.body.classList.toggle('fx-off',off);try{localStorage.setItem('fx_off',JSON.stringify(off))}catch(_){}};
  $('#xsn').onchange=e=>FXPrefs.set({snd:e.target.checked});
  $('#xts').onclick=()=>FXPrefs.beep();
  $('#xnt').onchange=async e=>{
    if(!e.target.checked)return FXPrefs.set({notif:false});
    if(!window.Notification){e.target.checked=false;return say('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน')}
    const r=Notification.permission==='granted'?'granted':await Notification.requestPermission();
    if(r!=='granted'){e.target.checked=false;FXPrefs.set({notif:false});say('ไม่ได้รับอนุญาตให้แจ้งเตือน (ตรวจที่ไอคอนกุญแจข้าง URL)')}else{FXPrefs.set({notif:true});say('เปิดการแจ้งเตือนแล้ว')}};
  $('#xpw').onclick=async()=>{const u=firebase.auth().currentUser,m=u?u.email:cu&&cu.e;if(!m)return say('ไม่พบอีเมลบัญชี');
    try{await firebase.auth().sendPasswordResetEmail(m);say('ส่งลิงก์ไปที่ '+m+' แล้ว')}catch(_){say('ส่งไม่สำเร็จ ลองใหม่อีกครั้ง')}};
  $('#xex').onclick=()=>{const o={};KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)o[k]=v});
    const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));l.download='em-settings.json';l.click()};
  $('#xim').onclick=()=>$('#xif').click();
  $('#xif').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());
    KEYS.forEach(k=>{if(typeof o[k]==='string')localStorage.setItem(k,o[k])});say('นำเข้าแล้ว กำลังโหลดใหม่…');setTimeout(()=>location.reload(),700)}catch(_){say('ไฟล์ไม่ถูกต้อง')}};
  const wipe=(ks,msg)=>{if(confirm(msg)){ks.forEach(k=>localStorage.removeItem(k));typeof refresh==='function'&&refresh();say('ล้างข้อมูลแล้ว')}};
  $('#xca').onclick=()=>wipe(['alerts'],'ล้างประวัติแจ้งเตือนทั้งหมด?');
  $('#xcr').onclick=()=>wipe(['days','hrs','log'],'ล้างข้อมูลรายงานการใช้ไฟในเครื่องนี้?');
  $('#xrs').onclick=()=>{if(!confirm('คืนค่าการแสดงผลเป็นค่าเริ่มต้น?'))return;['em_pref','fx_off'].forEach(k=>localStorage.removeItem(k));location.reload()};
  return true;
}
const mo=new MutationObserver(()=>{if(build())mo.disconnect()});mo.observe(document.body,{childList:true,subtree:true});build();
})();
