'use strict';
(() => {
  const grid=$('newEffects'),query=$('find'),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const groups=['全部','常用','数据','文字','多图','步骤','文献','转场'];
  const aliases={
    '01':'柱状图 双柱 对比 统计 负数 增长', '02':'倒计时 大数 计数 翻滚 倍率 缩放',
    '03':'拆活 汇聚 粒子 网格 分叉 连接 关系 一对多', '05':'截图 文献 报告 证据 高亮 横移',
    '07':'进度条 打勾 指针 流程 步骤', '08':'聊天 对话框 气泡 发送 输入 提问 回复',
    '10':'咖啡机 树状图 四图 连线 分支 回推 多张图片', '13':'扇形 图表 占比 百分比 环形 圆环',
    '14':'挂画 贴纸 标签 批注 书本 PPT', '17':'边框 发光 主语 替换 输入',
    '18':'员工 对比 等距 数量 点阵 办公室 服务器', '20':'结尾 故障 转场 多字 错切 横移 虚焦 回焦',
    doc:'阅读 文献 原文 报告 逐字高亮 换行 追踪 推近 证据'
  };
  const list=publicEffects.filter(e=>e.editor||e.code).map(e=>{
    const id=e.code?.slice(0,2)||'doc',d=library[id];
    const numbers=(e.code||'').split('–').map(Number);
    return {...e,id,d,group:(!d||d.group==='证据')?'文献':d.group,
      nums:d?Array.from({length:numbers.at(-1)-numbers[0]+1},(_,i)=>i+numbers[0]):[],
      target:e.url||'#studio'};
  });
  const order=['10','13','03','20','doc','01','02','05','07','08','14','17','18'];
  list.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  const storage='motion-stars-v1',lastKey='motion-last-v1';
  function get(k){try{return localStorage.getItem(k)}catch{return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch{toast('浏览器无法保存，可用浏览器书签保留链接')}}
  function favorites(){
    try{return new Set(JSON.parse(get(storage)||'[]'))}catch{return new Set()}
  }
  let stars=favorites(),group='全部',current=null,request=0,hoverTimer;
  const svg=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const element=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el};
  const findID=id=>list.find(e=>e.id===id);
  function showLast(){
    const last=findID(get(lastKey)),a=$('lastEdit');
    a.hidden=!last||!$('article').hidden;
    if(!a.hidden){a.href=last.target;a.textContent='继续编辑　'+last.name+' →';a.onclick=remember}
  }
  function remember(){
    if(!$('gallery').hidden){
      galleryState={group,q:query.value,y:scrollY};
      history.replaceState(galleryState,'');
    }
  }
  // The gallery shares the editor renderers. Crop the empty portrait margins only here.
  const surface=document.createElement('canvas');
  surface.width=540;surface.height=960;
  const thumbs=new Map();
  async function prepare(entry){
    let {id,d}=entry;
    if(!d)return {motion:createMotion(surface,initial),frames:213,still:128};
    const refs=Object.fromEntries(Object.entries(slotsOf(d)).filter(([,v])=>v[1]).map(([k,v])=>[k,'./studio/art/'+v[1]+'.webp']));
    if(!thumbs.has(id))thumbs.set(id,loadMedia(defaults(d),refs).catch(e=>{thumbs.delete(id);throw e}));
    return {motion:createScene(surface,defaults(d),await thumbs.get(id)),frames:d.frames,still:d.at};
  }
  function drawCard(entry,model,n){
    const {canvas,id}=entry;
    const ctx=canvas.getContext('2d'),center={doc:704,'05':680,'08':574,'17':735,'18':674,'14':656}[id]||645;
    model.motion.draw(n);
    const height=id==='doc'?600:id==='05'?615:806,scale=canvas.height/height;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(surface,canvas.width/2-(id==='doc'?540:480)*scale,canvas.height/2-center*scale,1080*scale,1920*scale);

    // Extend the outermost background pixels into any remaining side margins.
    const left=Math.floor(canvas.width/2-(id==='doc'?540:480)*scale),right=Math.ceil(left+1080*scale);
    if(left>0)ctx.drawImage(canvas,left+1,0,1,canvas.height,0,0,left+1,canvas.height);
    if(right<canvas.width)ctx.drawImage(canvas,right-2,0,1,canvas.height,right-1,0,canvas.width-right+1,canvas.height);
  }
  function stopCard(){
    clearTimeout(hoverTimer);cancelAnimationFrame(request);
    if(!current)return;
    const {entry,model}=current;
    entry.tile.classList.remove('playing');
    entry.preview.innerHTML=svg('play');entry.preview.setAttribute('aria-label','预览'+entry.name);
    if(model)drawCard(entry,model,model.still);
    current=null;
  }
  async function startCard(entry,manual){
    stopCard();
    const token=current={entry,manual};
    try{
      const model=await prepare(entry);if(token!==current)return;
      token.model=model;
      entry.tile.classList.add('playing');entry.preview.innerHTML=svg('pause');
      entry.preview.setAttribute('aria-label','停止预览'+entry.name);
      let origin=performance.now(),prev=-1;
      const begin=manual?0:({'03':42,'05':26,'08':41,'10':31,'14':37,'18':141,'20':46,doc:22}[entry.id]||0);
      function tick(t){
        if(token!==current)return;
        const f=begin+Math.floor(Math.max(0,t-origin)*.03);
        if(f>=model.frames){stopCard();return}
        if(f!==prev){drawCard(entry,model,f);prev=f}
        request=requestAnimationFrame(tick);
      }
      request=requestAnimationFrame(tick);
    }catch{if(token===current){stopCard();toast('预览加载失败，可直接点卡片进入编辑器')}}
  }
  function starLabel(entry){
    const on=stars.has(entry.id);
    entry.star.setAttribute('aria-pressed',String(on));
    entry.star.title=(on?'移出常用':'加入常用')+' · '+entry.name;
    entry.star.setAttribute('aria-label',entry.star.title);
  }
  for(const e of list){
    const tile=e.tile=element('div','effect');
    const a=element('a','openEffect'),visual=element('span','sample');
    a.href=e.target;a.setAttribute('aria-label','编辑'+e.name+(e.code?' TSR '+e.code:''));
    a.onclick=remember;
    const canvas=e.canvas=element('canvas','motionSample');
    canvas.width=624;canvas.height=360;canvas.setAttribute('aria-hidden','true');
    visual.append(canvas,element('small','length',((e.d?.frames||213)/30).toFixed(1)+'s'));
    const label=element('span','effectName',e.name);
    label.append(element('small','num',e.code||'文献'));
    a.append(visual,label);
    const star=e.star=element('button','star');
    star.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.4 7 .9-5.1 5 1.3 7L12 18l-6.2 3.3 1.3-7-5.1-5 7-.9Z"/></svg>';
    starLabel(e);
    star.onclick=()=>{
      stars.has(e.id)?stars.delete(e.id):stars.add(e.id);
      set(storage,JSON.stringify([...stars]));starLabel(e);
      if(group==='常用'){filter();$('groups').querySelector('[aria-pressed=true]').focus()}
    };
    const preview=e.preview=element('button','miniPlay');
    preview.innerHTML=svg('play');preview.setAttribute('aria-label','预览'+e.name);
    preview.onclick=()=>current?.entry===e?stopCard():startCard(e,true);
    tile.append(a,preview,star);grid.append(tile);
    a.addEventListener('pointerenter',ev=>{
      if(ev.pointerType!=='mouse'||reducedMotion.matches||current?.entry===e)return;
      stopCard();hoverTimer=setTimeout(()=>startCard(e,false),140);
    });
    tile.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse'&&!current?.manual)stopCard()});
    prepare(e).then(model=>{if(current?.entry!==e)drawCard(e,model,model.still)}).catch(()=>{
      if(e.d)canvas.style.background='center/contain no-repeat url(./studio/art/'+e.id+'.jpg)';
    });
  }
  function filter(){
    stopCard();
    const q=query.value.trim().toLowerCase().replace(/tsr\s*/g,'').replace(/[-—–]/g,' ').split(/\s+/);
    let count=0;
    for(const entry of list){
      const haystack=[entry.name,entry.group,aliases[entry.id]].join(' ').toLowerCase();
      const match=q.every(t=>/^\d+$/.test(t)?entry.nums.includes(+t):haystack.includes(t));
      entry.tile.hidden=!match||!(group==='全部'||entry.group===group||group==='常用'&&stars.has(entry.id));
      if(!entry.tile.hidden)count++;
    }
    for(const button of $('groups').children)button.setAttribute('aria-pressed',String(button.textContent===group));
    $('resultCount').textContent=count+' 组';
    $('noMatch').hidden=count!==0;
    $('noMatch').firstElementChild.textContent=group==='常用'&&!stars.size?'点卡片右上角的星标，把常用动效放到这里。':'没找到匹配的动效，试试其他名称或编号。';
    remember();
  }
  for(const name of groups){
    const b=element('button','',name);b.onclick=()=>{group=name;if(name==='全部')query.value='';filter()};
    $('groups').append(b);
  }
  function clear(){group='全部';query.value='';filter()}
  query.oninput=filter;$('noMatch').lastElementChild.onclick=clear;
  let galleryState=null;
  function route(){
    stopCard();pause();
    const doc=location.hash==='#studio';
    $('gallery').hidden=doc;$('article').hidden=!doc;
    document.title=doc?'文献高亮 · 动效库':'动效库 · Motion Type';
    if(doc){
      set(lastKey,'doc');window.scrollTo({top:0,behavior:'instant'});
      if(!reducedMotion.matches)play(0);
    }else{
      const saved=history.state||galleryState||{};
      group=groups.includes(saved.group)?saved.group:'全部';
      query.value=typeof saved.q==='string'?saved.q:'';
      filter();
      window.scrollTo({top:saved.y||0,behavior:'instant'});
    }
    showLast();
  }
  document.addEventListener('keydown',e=>{
    if($('box').open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(e.key==='Escape'&&!document.fullscreenElement){
      if(!$('article').hidden){if(!e.target.closest('input,textarea,select')&&!e.defaultPrevented)location.hash='top'}
      else if(current)stopCard();else{clear();query.blur()}
      return;
    }
    if($('gallery').hidden)return;
    if(e.key==='/'&&e.target!==query){e.preventDefault();query.select();query.focus()}
    if(e.key==='Enter'&&e.target===query)grid.querySelector('.effect:not([hidden]) a')?.click();
  });
  $('collection').addEventListener('click',stopCard);
  $('addEffect').addEventListener('click',stopCard);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCard()});
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',()=>{showLast();stars=favorites();list.forEach(starLabel)});
  window.addEventListener('storage',()=>{stars=favorites();list.forEach(starLabel);showLast();if(group==='常用')filter()});
  route();
})();
