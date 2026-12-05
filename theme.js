/* theme.js — โหลดใน <head> เพื่อให้ตั้งโหมดมืด/สว่างก่อนหน้าจอแสดงผล (กันจอกะพริบ)
   และจัดการการเลือนเปลี่ยนหน้า */
(()=>{
  const KEY='em_theme',root=document.documentElement;
  const get=()=>{try{return localStorage.getItem(KEY)==='dark'?'dark':'light'}catch(_){return 'light'}};
  const apply=m=>{root.dataset.theme=m;root.style.colorScheme=m};
  apply(get());

  // เบราว์เซอร์ที่รองรับ View Transitions ข้ามหน้า (Chrome/Edge/Safari ใหม่) ใช้ของเบราว์เซอร์เอง
  const VT='CSSViewTransitionRule' in window;
  if(VT)root.classList.add('vt');
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.EMTheme={get,set(m){m=m==='dark'?'dark':'light';try{localStorage.setItem(KEY,m)}catch(_){}apply(m);dispatchEvent(new Event('themechange'))}};
  addEventListener('storage',e=>{if(e.key===KEY){apply(get());dispatchEvent(new Event('themechange'))}});

  // ไปหน้าอื่นแบบเลือน (ใช้กับลิงก์ และปุ่มที่สั่งเปลี่ยนหน้าด้วยโค้ด)
  window.goPage=url=>{
    if(VT||still()){location.href=url;return}
    document.body.classList.add('leaving');setTimeout(()=>location.href=url,170);
  };
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
    const u=new URL(a.href,location.href);
    if(u.origin!==location.origin||u.pathname===location.pathname||!/\.html?$/.test(u.pathname))return;
    if(VT||still())return;
    e.preventDefault();goPage(a.href);
  });
  // กด Back แล้วหน้ากลับมาจากแคช ต้องเอาสถานะ "กำลังออก" ทิ้ง
  addEventListener('pageshow',()=>document.body&&document.body.classList.remove('leaving'));

  // โหลดหน้าถัดไปรอไว้ตั้งแต่เมาส์ชี้/แตะ ทำให้เปลี่ยนหน้าเร็วขึ้น
  const done=new Set(),pre=e=>{
    const a=e.target.closest&&e.target.closest('a[href]');if(!a||done.has(a.href))return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname||!/\.html?$/.test(u.pathname))return;
    done.add(a.href);const l=document.createElement('link');l.rel='prefetch';l.href=a.href;document.head.appendChild(l)};
  document.addEventListener('pointerover',pre,{passive:true});document.addEventListener('touchstart',pre,{passive:true});
})();
