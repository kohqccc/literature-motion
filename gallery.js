'use strict';
(() => {
  const ready=new Promise(ok=>window.addEventListener('DOMContentLoaded',ok,{once:true}));
  const poster=new Image();
  poster.src='studio/art/gallery.webp';
  poster.decode().then(()=>$('newEffects').dataset.ready='yes').catch(()=>$('newEffects').classList.add('noPoster'));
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
    const id=e.id||e.code?.slice(0,2)||'doc',d=library[id];
    const numbers=(e.code||'').split('–').map(Number);
    return {...e,id,d,group:(!d||d.group==='证据')?'文献':d.group,
      nums:d?.agent?d.nums:d?Array.from({length:numbers.at(-1)-numbers[0]+1},(_,i)=>i+numbers[0]):[],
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
    if(!$('library').hidden){
      galleryState={series:$('series').value,group,q:query.value,y:scrollY,card:deck.selected()};
      history.replaceState(galleryState,'');
    }
  }
  // The gallery shares the editor renderers. Crop the empty portrait margins only here.
  const surface=document.createElement('canvas');
  surface.width=540;surface.height=960;
  const thumbs=new Map();
  async function prepare(entry){
    await ready;
    let {id,d}=entry;
    if(!d)return {motion:createMotion(surface,initial),frames:213,still:128};
    const refs=Object.fromEntries(Object.entries(slotsOf(d)).filter(([,v])=>v[1]).map(([k,v])=>[k,'./studio/art/'+v[1]+'.webp']));
    if(!thumbs.has(id))thumbs.set(id,loadMedia(defaults(d),refs,document.baseURI,'card').catch(e=>{thumbs.delete(id);throw e}));
    return {motion:createScene(surface,defaults(d),await thumbs.get(id)),frames:d.frames,still:d.at};
  }
  function drawCard(entry,model,n){
    const {canvas,id}=entry;
    const ctx=canvas.getContext('2d'),center={doc:704,'05':680,'08':574,'17':735,'18':674,'14':656}[id]||645;
    const h=entry.d?.agent?720:960;
    if(surface.height!==h)surface.height=h;
    model.motion.draw(n);
    const portrait=$('library').classList.contains('fan');
    if(canvas.width!==(portrait?440:624)){
      canvas.width=portrait?440:624;canvas.height=portrait?622:360;
    }
    if(entry.d?.agent){
      const h=portrait?720:312;
      ctx.drawImage(surface,0,(720-h)/2,540,h,0,0,canvas.width,canvas.height);
      return;
    }
    if(portrait){
      ctx.drawImage(surface,0,0,540,763,0,0,canvas.width,canvas.height);
      return;
    }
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
    entry.canvas.style.opacity='';
    current=null;
  }
  async function startCard(entry,manual){
    stopCard();
    if(manual)deck.hold();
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
        if(f!==prev){drawCard(entry,model,f);token.lastFrame=prev=f;entry.canvas.style.opacity='1'}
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
    const index=order.indexOf(e.id);
    if(e.d?.agent)visual.style.background="url(studio/art/"+e.id+".webp) center/cover no-repeat";
    else
    visual.style.backgroundPosition=(index%4*100/3)+'% '+(Math.floor(index/4)*100/3)+'%';
    visual.append(canvas,element('small','length',((e.d?.frames||213)/30).toFixed(1)+'s'));
    const label=element('span','effectName',e.name);
    label.append(element('small','num',(e.d?.agent?(e.d.variant?'变化 ':'智能体 '):'')+(e.code||'文献')));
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
      if(ev.pointerType!=='mouse'||reducedMotion.matches||current?.entry===e||!deck.hoverable())return;
      stopCard();hoverTimer=setTimeout(()=>{if(deck.hoverable())startCard(e,false)},$('library').classList.contains('fan')?280:70);
    });
    tile.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse'&&!current?.manual)stopCard()});
    if(e.d)tile.addEventListener('pointerdown',()=>{prepare(e).catch(()=>{})},{passive:true});
  }
  const deck=createDeck(list,stopCard,reducedMotion);
  function filter(restore){
    stopCard();
    const q=query.value.trim().toLowerCase().replace(/tsr\s*/g,'').replace(/[-—–]/g,' ').split(/\s+/);
    let count=0;
    for(const entry of list){
      const haystack=[entry.name,entry.group,aliases[entry.id],entry.d?.agent?'智能体 '+(entry.d.variant?'相近变化':'新组合'):entry.d?'拆活':'',entry.d?.tip,...Object.values(entry.d?.fields||{}).map(f=>f[0])].join(' ').toLowerCase();
      const match=q.every(t=>/^\d+$/.test(t)?entry.nums.includes(+t):haystack.includes(t));
      const series=$('series').value, d=entry.d;
      const included=series==='all'||(d?.agent?series==='agent'||series===(d.variant?'var':'new'):series===(d?'old':'lit'));
      entry.tile.hidden=!included||!match||!(group==='全部'||entry.group===group||group==='常用'&&stars.has(entry.id));
      if(!entry.tile.hidden)count++;
    }
    for(const button of $('groups').children)button.setAttribute('aria-pressed',String(button.textContent===group));
    $('resultCount').textContent=count+' 组';
    $('noMatch').hidden=count!==0;
    $('noMatch').firstElementChild.textContent=group==='常用'&&!stars.size?'点卡片右上角的星标，把常用动效放到这里。':'没找到匹配的动效，试试其他名称或编号。';
    deck.render(restore);remember();
  }
  for(const name of groups){
    const b=element('button','',name);b.onclick=()=>{group=name;if(name==='全部')query.value='';filter()};
    $('groups').append(b);
  }
  $('series').onchange=()=>{group='全部';query.value='';filter()};
  function clear(){$('series').value='all';group='全部';query.value='';filter()}
  query.oninput=filter;$('noMatch').lastElementChild.onclick=clear;
  let galleryState=null;
  const work=$('workbench'),main=document.querySelector('main');
  let controller,boot,intent=0,opened=false,originLink,loading,initialRoute=true;
  const flight=cardFlight(reducedMotion);
  const workID=()=>/^#edit-(a?\d\db?)$/.exec(location.hash)?.[1];
  const changeID=id=>{
    if(opened&&workID()!==id)history.replaceState(history.state,'','#edit-'+id);
  };
  function closeEditor(){
    if(history.state?.fromGrid)history.back();
    else{history.replaceState(galleryState,'','#library');route();$('library').scrollIntoView({behavior:'instant'})}
  }
  function warm(){
    if(boot)return boot;
    const shadow=work.shadowRoot||work.attachShadow({mode:'open'});
    const css=element('link','');
    css.rel='stylesheet';css.href='studio/studio.css?v=ag1';
    const loaded=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject});
    shadow.replaceChildren(css);
    boot=Promise.all([import('./studio/editor.js?v=ag1'),import('./studio/shell.js?v=ag1'),loaded]).then(([api,layout])=>{
      const shell=element('div','shell');
      shell.innerHTML=layout.markup;shadow.append(shell);
      controller=api.createEditor(shadow,{
        close:closeEditor,changed:changeID,poster:id=>findID(id)?.tile.querySelector('.sample').style.backgroundPosition,
        select:id=>{changeID(id);route()},
        article:()=>{history.replaceState(history.state,'','#studio');route()}
      });
      return controller;
    }).catch(err=>{boot=null;throw err});
    return boot;
  }
  function select(entry){
    const snap=current?.entry===entry&&current.model?current.lastFrame:null;
    if($('box').open)$('box').close();
    originLink=entry.tile.querySelector('a');
    remember();
    if(opened)changeID(entry.id);else history.pushState({fromGrid:true},'','#edit-'+entry.id);
    route(snap);
  }
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href]');
    if(!a||ev.defaultPrevented||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||ev.button||a.target==='_blank')return;
    if(['#library','#studio','#top'].includes(a.getAttribute('href'))){
      ev.preventDefault();
      const target=a.getAttribute('href');
      if(target==='#studio'&&a.closest('#newEffects'))originLink=a;
      if(target==='#library'&&!$('article').hidden&&history.state?.fromGrid){history.back();return}
      if(location.hash!==target){
        if(!opened)remember();
        history.pushState(target==='#studio'&&a.closest('#newEffects')?{fromGrid:true}:null,'',target);
      }
      if(target==='#top'){
        route();
        window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'});
      }else ready.then(()=>route());
      return;
    }
    const entry=list.find(item=>item.d&&a.href===new URL(item.target,document.baseURI).href);
    if(!entry)return;
    ev.preventDefault();select(entry);
  });
  function dismiss(){
    if(!opened)return;
    opened=false;controller?.close();
    document.body.classList.remove('editing');work.inert=true;main.inert=false;
    work.classList.remove('visible');
    originLink=null;
  }
  async function route(snap){
    const ticket=++intent,id=workID(),firstRoute=initialRoute;initialRoute=false;
    const returning=opened||!$('article').hidden;
    flight.clear();
    const source=returning?null:flight.capture(originLink);
    const dest=returning?(opened?work.shadowRoot?.getElementById('wrap'):$('screen'))?.getBoundingClientRect():null;
    const previous=originLink;
    deck.editing(Boolean(id)||location.hash==='#studio');
    const entry=findID(id);
    clearTimeout(loading);grid.removeAttribute('aria-busy');
    grid.querySelector('.opening')?.classList.remove('opening');
    stopCard();
    if(document.readyState!=='loading'&&typeof pause==='function')pause();
    if(entry?.d){
      opened=true;
      entry.tile.classList.add('opening');
      grid.setAttribute('aria-busy','true');
      loading=setTimeout(()=>{if(ticket===intent)entry.tile.classList.add('waiting')},160);
      try{
        await ready;
        const api=await warm();
        if(ticket!==intent)return;
        const mounted=await api.open(id,typeof snap==='number'?snap:null);
        if(ticket!==intent)return;
        if(!mounted)throw Error('素材加载失败');
        work.inert=false;main.inert=true;
        document.body.classList.add('editing');
        if(!work.classList.contains('visible')){
          work.classList.add('visible');work.focus({preventScroll:true});
          flight.fly(source,work.shadowRoot.getElementById('wrap').getBoundingClientRect());
        }
      }catch(error){console.error(error);
        if(ticket===intent){dismiss();location.replace(entry.target)}
      }finally{
        entry.tile.classList.remove('waiting');
        if(ticket===intent){
          clearTimeout(loading);grid.removeAttribute('aria-busy');entry.tile.classList.remove('opening');
        }
      }
      return;
    }
    dismiss();
    const doc=location.hash==='#studio';
    $('library').hidden=doc;$('article').hidden=!doc;
    document.title=doc?'文献高亮 · 动效库':'Literature Motion · 动效库';
    if(doc){
      set(lastKey,'doc');
      if(!anim)rebuild();
      $('article').scrollIntoView({behavior:source||reducedMotion.matches||firstRoute?'instant':'smooth'});
      if(!reducedMotion.matches)play(0);
      flight.fly(source,$('screen').getBoundingClientRect());
    }else{
      const toLibrary=['#library','#agent'].includes(location.hash)&&(!returning||!history.state);
      const saved=history.state||galleryState||{};
      if(['#library','#agent'].includes(location.hash)&&!history.state) {saved.y=0;}
      if(!returning&&location.hash==='#top')saved.y=0;
      $('series').value=saved.series||(location.hash==='#agent'?'agent':'all');
      group=groups.includes(saved.group)?saved.group:'全部';
      query.value=typeof saved.q==='string'?saved.q:'';
      filter(saved.card);
      showLast();
      if(toLibrary){
        $('library').scrollIntoView({behavior:reducedMotion.matches||firstRoute?'instant':'smooth'});
      }else if(returning)window.scrollTo({top:saved.y||0,behavior:'instant'});
      if(returning&&previous){
        previous.focus({preventScroll:true});
        flight.fly(flight.capture(previous),dest,true);
        originLink=null;
      }
    }
    showLast();
  }
  function showDocument(){
    intent++;deck.editing(true);dismiss();stopCard();pause();
    if(location.hash!=='#studio'){
      remember();history.pushState(null,'','#studio');
    }
    $('library').hidden=true;$('article').hidden=false;
    document.title='文献高亮 · 动效库';
    set(lastKey,'doc');
    if(!anim)rebuild();
    $('article').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
  }
  window.addEventListener('motion:document',showDocument);
  $('myDocs').onclick=()=>$('collection').click();
  document.addEventListener('keydown',e=>{
    if(opened&&e.key==='Escape'&&!work.classList.contains('visible')){closeEditor();return}
    if(opened||$('box').open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(e.key==='Escape'&&!document.fullscreenElement){
      if(!$('article').hidden){if(!e.target.closest('input,textarea,select')&&!e.defaultPrevented)location.hash='library'}
      else if(current)stopCard();else{clear();query.blur()}
      return;
    }
    if($('library').hidden)return;
    if(e.key==='/'&&e.target!==query){e.preventDefault();query.focus({preventScroll:true});query.select();$('library').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'})}
    if(e.key==='Enter'&&e.target===query)(grid.querySelector('.front a')||grid.querySelector('.effect:not([hidden]) a'))?.click();
  });
  $('collection').addEventListener('click',stopCard);
  $('addEffect').addEventListener('click',stopCard);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCard()});
  window.addEventListener('hashchange',()=>route());
  window.addEventListener('pageshow',()=>{showLast();stars=favorites();list.forEach(starLabel)});
  window.addEventListener('storage',()=>{stars=favorites();list.forEach(starLabel);showLast();if(group==='常用')filter()});
  if(location.hash==='#studio'||['#library','#agent'].includes(location.hash)||workID())ready.then(()=>route());else route();
  ready.then(()=>{
    if(!navigator.connection?.saveData){
      warm().catch(()=>{});
      const first=findID(get(lastKey));
      const target=first?.d&&Object.keys(first.d.slots).length?first:findID('10');
      if(!workID()&&location.hash!=='#studio'){
        const base=new URL('./studio/',document.baseURI);
        loadMedia(defaults(target.d),{},base).catch(()=>{});
      }
    }
    if(grid.classList.contains('noPoster'))fallback();
  });
  function fallback(){
    for(const e of list)prepare(e).then(m=>{if(current?.entry!==e){drawCard(e,m,m.still);e.canvas.style.opacity='1'}}).catch(()=>{});
  }
  poster.onerror=()=>ready.then(fallback);
})();
