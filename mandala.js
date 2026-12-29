// ماندالای بدن: حلقه‌ی ۶۴ دروازه با ترتیب واقعی ماندالا + مراکز نورانی + نوار زمان
(function(){
  const CENTERS={
    head:[200,196,'تاج','#38bdf8'],ajna:[200,238,'آجنا','#38bdf8'],throat:[200,282,'گلو','#38bdf8'],
    g:[200,340,'هویت','#f5c56b'],heart:[248,348,'قلب','#f5c56b'],spleen:[128,392,'طحال','#94a3b8'],
    solar:[272,392,'خورشیدی','#f5c56b'],sacral:[200,408,'ساکرال','#ef4444'],root:[200,462,'ریشه','#ef4444']};
  const LINKS=[['head','ajna'],['ajna','throat'],['throat','g'],['g','sacral'],['heart','solar'],
    ['spleen','sacral'],['solar','sacral'],['sacral','root'],['throat','solar'],['g','spleen'],
    ['root','solar'],['root','spleen'],['throat','spleen'],['g','heart']];
  let offsetH=0, lastPls=null, lastAct=null;
  window.__mandalaOffset=0;
  function fa(n){return Number(n).toLocaleString('fa-IR');}
  window.renderMandala=function(pls,act){
    const box=document.getElementById('mandalaBox'); if(!box) return;
    lastPls=pls; lastAct=act;
    let usePls=pls,useAct=act;
    if(offsetH!==0 && window.calcPlanets && window.collectActiveChannels){
      const d=new Date(Date.now()+offsetH*3600000);
      usePls=window.calcPlanets(d); useAct=window.collectActiveChannels(usePls);
    }
    const moon=usePls[2];
    const lit=new Set(); useAct.forEach(x=>x.ch.c.forEach(c=>lit.add(c)));
    const activePairs=new Set(useAct.map(x=>x.ch.c.slice().sort().join('-')));
    const cx=200,cy=300;
    let s='<svg viewBox="0 0 400 520" class="mandala-svg" role="img" aria-label="ماندالای بدن">';
    s+='<defs><radialGradient id="mdBg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#0f2e2b"/><stop offset=".65" stop-color="#08201f"/><stop offset="1" stop-color="#04100f"/></radialGradient>'+
       '<filter id="mdGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    s+='<rect width="400" height="520" fill="url(#mdBg)"/>';
    for(let i=0;i<46;i++){const x=(i*83)%400,y=(i*137)%500;s+='<circle cx="'+x+'" cy="'+y+'" r="1.1" fill="#fef3c7" opacity=".35"/>';}
    [[178,.5,'2 7'],[160,.35,''],[146,.5,'1 5']].forEach(r=>{
      s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r[0]+'" fill="none" stroke="rgba(245,197,107,'+r[1]+')" stroke-dasharray="'+r[2]+'"/>';});
    window.MANDALA.forEach((g,i)=>{
      const a=(-90+i*360/64)*Math.PI/180, x=cx+169*Math.cos(a), y=cy+169*Math.sin(a);
      const isMoon=moon&&g===moon.gate, isNatal=window.MY_GATES.has(g);
      const transit=usePls.some(p=>p.gate===g&&!p.isMoon);
      if(isMoon) s+='<g class="md-gate" data-gate="'+g+'"><circle cx="'+x+'" cy="'+y+'" r="11.5" fill="#fde68a" filter="url(#mdGlow)"/><text x="'+x+'" y="'+(y+3.5)+'" class="md-gate-num dark">'+g+'</text></g>';
      else if(isNatal) s+='<g class="md-gate" data-gate="'+g+'"><circle cx="'+x+'" cy="'+y+'" r="8.5" fill="#0ea5e9" filter="url(#mdGlow)"/><text x="'+x+'" y="'+(y+3)+'" class="md-gate-num">'+g+'</text></g>';
      else if(transit) s+='<g class="md-gate" data-gate="'+g+'"><circle cx="'+x+'" cy="'+y+'" r="7" fill="#f59e0b" filter="url(#mdGlow)"/><text x="'+x+'" y="'+(y+2.8)+'" class="md-gate-num dark">'+g+'</text></g>';
      else s+='<g class="md-gate" data-gate="'+g+'"><circle cx="'+x+'" cy="'+y+'" r="5.5" fill="rgba(226,232,240,.12)"/><circle cx="'+x+'" cy="'+y+'" r="2.2" fill="rgba(226,232,240,.5)"/></g>';
    });
    [0,22.5].forEach(rot=>{
      let pts='';for(let i=0;i<16;i++){const r=i%2?104:132,a=(rot+i*22.5)*Math.PI/180;
        pts+=(cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)+' ';}
      s+='<polygon points="'+pts+'" fill="none" stroke="rgba(45,212,191,.28)" stroke-width="1.2"/>';});
    LINKS.forEach(([a,b])=>{
      const on=activePairs.has([a,b].sort().join('-'));
      s+='<line x1="'+CENTERS[a][0]+'" y1="'+CENTERS[a][1]+'" x2="'+CENTERS[b][0]+'" y2="'+CENTERS[b][1]+
         '" stroke="'+(on?'#f59e0b':'rgba(148,163,184,.32)')+'" stroke-width="'+(on?4.5:2)+
         '" stroke-linecap="round" '+(on?'filter="url(#mdGlow)" class="md-flow"':'')+'/>';});
    Object.keys(CENTERS).forEach(k=>{
      const [x,y,name,col]=CENTERS[k], on=lit.has(k), r=(k==='g'||k==='sacral')?19:16;
      if(on) s+='<g class="md-center" data-center="'+k+'"><circle cx="'+x+'" cy="'+y+'" r="'+(r+8)+'" fill="'+col+'" opacity=".15" class="md-pulse"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" filter="url(#mdGlow)"/><text x="'+x+'" y="'+(y+4)+'" class="md-center-name dark">'+name+'</text></g>';
      else s+='<g class="md-center" data-center="'+k+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="rgba(8,32,31,.92)" stroke="#64748b" stroke-width="1.5"/><text x="'+x+'" y="'+(y+4)+'" class="md-center-name">'+name+'</text></g>';
    });
    s+='</svg>';
    box.innerHTML=s;
    const info=document.getElementById('mandalaInfo');
    if(info&&moon){
      const when=offsetH===0?'الان':(offsetH>0?fa(offsetH)+' ساعت دیگر':fa(-offsetH)+' ساعت پیش');
      const lock=useAct.find(x=>x.isMoonLock||(x.p&&x.p.isMoon));
      info.innerHTML='🌙 '+when+' ماه در دروازه‌ی <b>'+fa(moon.gate)+'</b> است'+
        (lock?' • قفل: <b>'+lock.ch.name+'</b>':' • قفلی نیست')+
        '<br><span class="md-sub">'+fa(lit.size)+' مرکز روشن • آبی دروازه‌های تولد • طلایی ماه • نارنجی ترانزیت سیارات</span>';
    }
    box.querySelectorAll('.md-gate').forEach(el=>el.addEventListener('click',()=>{
      const g=+el.dataset.gate;
      const chs=window.DB.filter(c=>c.g1===g||c.g2===g);
      const inf=document.getElementById('mandalaInfo');
      if(inf) inf.innerHTML='دروازه‌ی <b>'+fa(g)+'</b>'+(window.MY_GATES.has(g)?' • از دروازه‌های تولد توست':'')+
        (moon&&g===moon.gate?' • ماه الان اینجاست 🌙':'')+
        '<br><span class="md-sub">'+chs.map(c=>c.name).join(' | ')+'</span>';
    }));
    box.querySelectorAll('.md-center').forEach(el=>el.addEventListener('click',()=>{
      const k=el.dataset.center, c=window.CENTER_NAMES[k];
      const inf=document.getElementById('mandalaInfo');
      if(inf&&c) inf.innerHTML='<b>'+c.name+'</b> '+(lit.has(k)?'⚡ الان روشن است':'🌕 الان باز و آینه‌ای است')+
        '<br><span class="md-sub">'+c.role+'</span>';
    }));
  };
  window.setMandalaOffset=function(v){
    offsetH=+v; window.__mandalaOffset=offsetH;
    const lbl=document.getElementById('mandalaTimeLbl');
    if(lbl) lbl.textContent=offsetH===0?'الان':(offsetH>0?'+'+fa(offsetH)+' ساعت':'−'+fa(-offsetH)+' ساعت');
    if(lastPls) window.renderMandala(lastPls,lastAct);
  };
})();
