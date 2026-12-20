'use strict';
// One copy of each template for both views. The fan rotates about a shared point
// below the fold, so the cards stay on the same arc during a drag or a snap.
function createDeck(list,stopCard,reduced){
  const shelf=$('library'),deck=$('deck'),grid=$('newEffects'),mode=$('viewMode');
  const art={
    '10':'<i class="coffee"></i>',
    '13':'<i class="pie"></i><b>82%</b>',
    '03':'<b>拆活</b>',
    '20':'<i class="rings"></i><b>回焦</b>',
    doc:'<b>文献<br><mark>高亮</mark></b>',
    '01':'<i class="bars"></i>',
    '02':'<b>50</b>',
    '05':'<b>原文<br>横移</b>',
    '07':'<b>✓</b>',
    '08':'<b>“</b>',
    '14':'<i class="book"></i>',
    '17':'<b>换</b>',
    '18':'<i class="office"></i>'
  };
  for(const e of list){
    e.tile.dataset.id=e.id;
    const poster=document.createElement('span');
    poster.className='print';poster.setAttribute('aria-hidden','true');
    if(e.d?.agent)poster.style.background='linear-gradient(#0008,transparent 23%,transparent 69%,#0008),url(studio/art/'+e.id+'.webp) center/cover';
    poster.innerHTML=(art[e.id]||'')+'<small>'+(e.d?.agent?(e.d.variant?'变化 · ':'智能体 · '):'')+(e.code?'TSR '+e.code:'MOTION TYPE')+'</small>';
    e.tile.querySelector('a').prepend(poster);
  }
  // Two alternating weights of the same slanted word pass through a curved slit.
  let roll;
  let fan=true;
  try{fan=localStorage.getItem('motion-view')!=='grid'}catch{}
  let items=[],pos=0,target=0,selected,drag,blocked=false,auto=!reduced.matches;
  let frame,delay,visible=false,active=false,hover=false,travel=0,idling=false;
  const mod=(v,n)=>(v%n+n)%n;
  const current=()=>items[mod(Math.round(pos),items.length)];
  const canMove=()=>fan&&items.length>1;
  const loop=()=>items.length>=7;
  function paint(){
    const n=items.length;
    if(!fan||!n)return;
    items.forEach((e,i)=>{
      let step=i-pos;
      if(loop())step=mod(step+n/2,n)-n/2;
      // Short filtered lists keep both ends in reach without duplicating cards.
      const angle=step*30,dist=Math.abs(step);
      const t=e.tile;
      if(dist>3.46&&t.inert&&t.style.opacity==='0')return;
      t.style.transform='rotate('+angle.toFixed(3)+'deg)';
      t.style.zIndex=String(10+Math.round(step));
      t.style.opacity=String(Math.max(0,Math.min(1,(3.46-dist)*3)));
      if(t.inert!==(dist>3.12))t.inert=dist>3.12;
      t.turn=angle;
    });
    const e=current();
    if(e===selected)return;
    selected?.tile.classList.remove('front');selected=e;
    e.tile.classList.add('front');
    $('position').textContent=String(items.indexOf(e)+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
    $('deckCode').textContent=(e.d?.agent?(e.d.variant?'智能体变化　':'智能体　'):'')+(e.code?'TSR '+e.code+'　':'')+e.name;
    $('deckCode').dataset.short=e.code?'TSR '+e.code:'文献高亮';
    $('deckTime').textContent=e.tile.querySelector('.length').textContent;
    $('enterCard').setAttribute('aria-label','进入编辑 '+e.name);
    $('previous').disabled=!loop()&&e===items[0];
    $('following').disabled=!loop()&&e===items.at(-1);
  }
  function halt(){
    clearTimeout(delay);cancelAnimationFrame(frame);target=pos;
  }
  function schedule(){
    clearTimeout(delay);
    if(deck.querySelector(':focus-visible')||!auto||!canMove()||!visible||active||drag||hover||document.hidden||shelf.hidden||$('box').open)return;
    delay=setTimeout(()=>{
      const dir=travel||(!loop()&&pos===0?1:-1);
      travel=travel?0:-dir;
      move(Math.round(pos)+dir,true);
    },420);
  }
  function move(to,idle=false){
    halt();stopCard();
    idling=idle;
    if(!idle)travel=0;
    const start=pos,time=performance.now();
    target=loop()?to:Math.max(0,Math.min(items.length-1,to));
    const duration=reduced.matches||Math.abs(target-pos)<.001?0:idle?2080:Math.min(620,370+Math.abs(pos-target)*70);
    function tick(now){
      const t=duration?Math.min(1,Math.max(0,(now-time)/duration)):1;
      const u=idle?(t<.5?16*t**5:1-16*(1-t)**5):1-(1-t)**4;
      pos=start+(target-start)*u;paint();
      if(t<1)frame=requestAnimationFrame(tick);
      else{idling=false;pos=target=mod(target,items.length);paint();schedule()}
    }
    tick(time);
  }
  function pause(){
    halt();travel=0;idling=false;
    if(fan&&items.length){pos=target=Math.round(pos);paint()}
  }
  function cycle(){
    $('cycle').innerHTML='<svg><use href="#'+(auto?'pause':'play')+'"/></svg>';
    const label=auto?'暂停自动轮播':'开启自动轮播';
    $('cycle').title=label;$('cycle').setAttribute('aria-label',label);
    if(fan&&visible&&!roll)roll=createRibbon($('ribbon'));
    roll?.(auto&&visible&&fan&&!active&&!document.hidden);
    schedule();
  }
  function render(restore){
    pause();stopCard();
    selected?.tile.classList.remove('front');selected=null;
    items=list.filter(e=>!e.tile.hidden);
    for(const e of list){
      e.tile.inert=false;e.tile.removeAttribute('style');delete e.tile.turn;
    }
    shelf.classList.toggle('fan',fan);
    deck.hidden=!items.length;
    deck.classList.toggle('single',items.length===1);
    $('hint').textContent=fan?'左右拖动　点击编辑':'悬停预览　点击编辑';
    mode.querySelector('span').textContent=fan?'网格':'扇形';
    mode.setAttribute('aria-label',fan?'切换到网格视图':'切换到扇形视图');
    mode.querySelector('path').setAttribute('d',fan?'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z':'M8 15V3h8v12zM5 8 2 10l5 10 4-2m8-10 3 2-5 10-4-2');
    pos=target=Math.max(0,items.findIndex(e=>e.id===restore));
    paint();cycle();
  }
  mode.onclick=()=>{
    fan=!fan;render(selected?.id);
    try{localStorage.setItem('motion-view',fan?'fan':'grid')}catch{}
  };
  $('cycle').onclick=()=>{auto=!auto;if(!auto)move(Math.round(pos));cycle()};
  reduced.addEventListener('change',()=>{auto=!reduced.matches;pause();cycle()});
  $('previous').onclick=()=>move(Math.round(idling?pos:target)-1);
  $('following').onclick=()=>move(Math.round(idling?pos:target)+1);
  $('enterCard').onclick=()=>current()?.tile.querySelector('a').click();
  deck.addEventListener('keydown',ev=>{
    if(!canMove()||!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;
    ev.preventDefault();
    const next=ev.key==='Home'?0:ev.key==='End'?items.length-1:Math.round(target)+(ev.key==='ArrowLeft'?-1:1);
    const idx=loop()?mod(next,items.length):Math.max(0,Math.min(next,items.length-1));
    move(loop()?pos+mod(idx-pos+items.length/2,items.length)-items.length/2:idx);
    $('enterCard').focus({preventScroll:true});
  });
  deck.addEventListener('focusout',()=>queueMicrotask(schedule));
  deck.addEventListener('focusin',ev=>{
    if(!fan||drag||!ev.target.matches(':focus-visible'))return;
    clearTimeout(delay);
    const i=items.findIndex(e=>e.tile.contains(ev.target));
    if(i!==-1&&items[i]!==selected)move(loop()?pos+mod(i-pos+items.length/2,items.length)-items.length/2:i);
  });
  grid.addEventListener('pointerenter',ev=>{
    if(ev.pointerType!=='mouse'||!fan)return;
    hover=true;clearTimeout(delay);
    if(idling)move(Math.round(pos));
  });
  grid.addEventListener('pointerleave',()=>{hover=false;schedule()});
  deck.addEventListener('pointerdown',ev=>{
    blocked=false;
    if(!canMove()||ev.button||!ev.isPrimary||ev.target.closest('button'))return;
    halt();travel=0;
    drag={x:ev.clientX,y:ev.clientY,t:ev.timeStamp,start:pos,id:ev.pointerId,w:selected.tile.offsetWidth};
  });
  deck.addEventListener('dragstart',ev=>{if(fan)ev.preventDefault()});
  window.addEventListener('pointermove',ev=>{
    if(!drag||drag.id!==ev.pointerId)return;
    const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
    if(!blocked){
      if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return;
      blocked=true;deck.setPointerCapture(ev.pointerId);deck.classList.add('dragging');stopCard();
    }
    let to=drag.start-dx/(drag.w*1.1);
    pos=loop()?to:Math.max(0,Math.min(items.length-1,to));paint();
  },{passive:true});
  function finish(ev){
    if(!drag||drag.id!==ev.pointerId)return;
    const d=drag;drag=null;deck.classList.remove('dragging');
    const swipe=blocked&&ev.timeStamp-d.t<320&&Math.abs(pos-d.start)>.12;
    if(!blocked&&pos===Math.round(pos)){schedule();return}
    move(swipe&&Math.abs(pos-d.start)<.5?Math.round(d.start)+Math.sign(pos-d.start):Math.round(pos));
  }
  window.addEventListener('pointerup',finish);
  window.addEventListener('pointercancel',finish);
  deck.addEventListener('click',ev=>{
    if(blocked&&ev.detail){ev.preventDefault();ev.stopPropagation();blocked=false}
  },true);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)pause();cycle()},{threshold:.1}).observe(deck);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();cycle()});
  $('box').addEventListener('close',schedule);
  return {render,selected:()=>selected?.id,hoverable:()=>!fan||(!drag&&Math.abs(target-pos)<.02),
    hold(){pause();},
    editing(v){active=v;hover=false;pause();cycle()}};
}

// Map the two title weights onto a rotating cylinder. The pre-rendered strips
// get narrower towards the top and bottom rather than ending at a hard crop.
function createRibbon(host){
  const art=document.createElement('canvas'),out=document.createElement('canvas');
  const w=2000,pitch=232,h=286;
  art.width=out.width=w;art.height=pitch*6;out.height=h;
  const src=art.getContext('2d'),ctx=out.getContext('2d');
  src.font='900 260px Arial, sans-serif';
  src.fillStyle=src.strokeStyle=getComputedStyle(host).color;src.lineJoin='round';
  src.translate(14,0);src.transform((w-28)/src.measureText('MOTION TYPE').width,-.096*(w-28)/src.measureText('MOTION TYPE').width,0,1,0,192);
  for(let i=0;i<6;i++){
    src.lineWidth=i%2?4:11;
    if(i%2===0)src.fillText('MOTION TYPE',0,210+i*pitch);
    src.strokeText('MOTION TYPE',0,210+i*pitch);
  }
  host.replaceChildren(out);
  const strips=[];
  for(let y=0;y<h;y+=2){
    const source=z=>Math.asin(z*2/h-1)*pitch*.635;
    strips.push([y,source(y),source(y+2)-source(y)]);
  }
  let raf,elapsed=0,last=null;
  function draw(){
    ctx.clearRect(0,0,w,h);
    const center=pitch*(4.53-elapsed%2500/1250);
    for(const [y,start,size] of strips)ctx.drawImage(art,0,center+start,w,size,0,y,w,2);
  }
  function step(t){
    if(last!==null)elapsed+=Math.min(64,t-last);
    last=t;draw();raf=requestAnimationFrame(step);
  }
  draw();
  return run=>{
    cancelAnimationFrame(raf);last=null;
    if(run)raf=requestAnimationFrame(step);
  };
}

// Capture the clicked card before the library becomes inert. Only transform
// and opacity animate, including on the return trip.
function cardFlight(reduced){
  let animations=[],ghost;
  function clear(){
    animations.forEach(a=>a.cancel());animations=[];ghost?.remove();ghost=null;
  }
  function capture(link){
    if(!link||reduced.matches||!link.closest('#newEffects')||!link.animate)return;
    const r=link.getBoundingClientRect();
    if(!r.width||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
    const card=link.parentElement,fan=card.closest('.fan'),copy=card.cloneNode(true);
    copy.removeAttribute('style');copy.querySelectorAll('button').forEach(el=>el.remove());
    if(card.classList.contains('playing')){
      const c=copy.querySelector('canvas');
      c.getContext('2d').drawImage(card.querySelector('canvas'),0,0);
    }
    const w=link.offsetWidth,h=link.offsetHeight;
    const layer=document.createElement('div');
    layer.className='flyCard'+(fan?' fan':'');layer.inert=true;
    layer.append(copy);
    Object.assign(layer.style,{width:w+'px',height:h+'px'});
    return {layer,card,w,h,from:'translate3d('+(r.left+(r.width-w)/2)+'px,'+(r.top+(r.height-h)/2)+'px,0) rotate('+(card.turn||0)+'deg)'};
  }
  function fly(source,rect,back=false){
    clear();
    if(!source||!rect?.width||reduced.matches)return;
    const {layer,card,w,h,from}=source;
    const x=rect.x+(rect.width-w)/2,y=rect.y+(rect.height-h)/2;
    const to='translate3d('+x+'px,'+y+'px,0) rotate(0deg) scale('+Math.min(2.25,rect.width/w,rect.height/h)+')';
    ghost=layer;document.body.append(layer);
    const duration=back?350:425;
    const key=back?[{transform:to,opacity:0},{opacity:1,offset:.42},{transform:from,opacity:1}]
      :[{transform:from,opacity:1},{opacity:1,offset:.6},{transform:to,opacity:0}];
    animations.push(card.animate([{opacity:0},{opacity:0}],duration));
    const flight=layer.animate(key,{duration,easing:'cubic-bezier(.24,.66,.2,1)'});
    flight.onfinish=()=>layer.remove();animations.push(flight);
    if(back)return;
    const root=$('workbench').classList.contains('visible')?$('workbench').shadowRoot:$('article');
    for(const [selector,offset] of [['header',0],['aside',-28],['.inspector',28],['#wrap, .view',0]]){
      const panel=root?.querySelector(selector);
      if(panel)animations.push(panel.animate([{opacity:0,transform:offset?'translateX('+offset+'px)':'scale(.84)'},{opacity:1,transform:'none'}],
        {duration:offset?340:400,delay:offset?82:15,fill:'backwards',easing:'cubic-bezier(.2,.75,.2,1)'}));
    }
  }
  return {capture,fly,clear};
}
