'use strict';
const $=id=>document.getElementById(id);
const all=q=>Array.from(document.querySelectorAll(q));
const schemes=[
  ['原片黑红','#22221f','#deded7','#f23254','#f0f3e8','#008e78'],
  ['暖白朱砂','#f1eadb','#28251f','#b3391d','#ffcb4f','#271e11'],
  ['夜蓝荧光','#111a2a','#d4dfee','#7ca7ff','#adfce7','#172337'],
  ['暮色橙红','#2a1112','#f7e5ce','#ff7754','#ff6e30','#25100a']
];
const colorNames=['paper','ink','accent','band','focus'];
const palette=i=>Object.fromEntries(colorNames.map((k,j)=>[k,schemes[i][j+1]]));
const initial={
  title:'阅读的节奏与视觉停留',
  before:'打开一本书，我们的目光很少以恒定的速度向前移动。一个标点，一句意外的比喻，甚至是两段文字之间的空白，都会让阅读产生短暂的停顿。\n同一句话放在不同的位置，读者会注意到不同的细节。编辑在纸页上留下的空白，也为理解一段话留出了时间。\n当文字来到屏幕上，纸张的边界变成了镜头的边界。原文还在眼前，只是注意力有了新的落点。',
  prefix:'文中提到，',first:'当我们的目光在一句话上停留，',second:'阅读就有了自己的节奏。',
  after:'读者可以在这里多停留一会儿，再带着这句话回到上下文。一次停顿，给了我们重新理解整段文字的机会。\n留白改变的并非文字本身，而是我们读到下一句之前，愿意为上一句留出多少时间。\n在屏幕上阅读，移动的速度和停顿的长度同样重要。高亮沿着原文前进，镜头在句子换行时轻轻移动，让视线自然回到下一行。\n好的注释始终保留原文的位置。看完被标记的部分，我们仍然能找到它之前的铺垫和之后的解释。\n再次翻开这一页，先前留下的一条细线，会把我们带回第一次阅读时的想法。',
  captions:'读到这里，停一下\n当目光在一句话上停留\n我们会读得慢一点\n阅读就有了节奏',
  ...palette(0),size:23,font:'sans',subtitleY:1160,guide:false,guideSafe:true,
  enter:19,zoomTime:23,sweep:114,hold:57,zoom:179
};
const ranges={
 size:['正文字号',18,34,'px'],subtitleY:['字幕高度',840,1660,'px'],zoom:['镜头放大',135,260,'%'],
 enter:['01　文献入场',8,75,'f'],zoomTime:['02　镜头推近',8,75,'f'],sweep:['03　逐字高亮',20,270,'f'],hold:['04　换行停留',15,180,'f']
};
const stages=['文献入场','镜头推近','逐字高亮','换行追踪'];
const docKey='literature-motion-v1';
function validate(raw) {
  if(!raw || typeof raw.title!=='string'||typeof raw.first!=='string'||typeof raw.second!=='string')throw Error('请选择本编辑器保存的 JSON 方案');
  const s={...initial};
  for(const k of Object.keys(s)){
    if(!(k in raw) || typeof raw[k]!==typeof s[k])continue;
    if(ranges[k]) s[k]=Math.max(ranges[k][1],Math.min(ranges[k][2],Math.round(raw[k])));
    else if(colorNames.includes(k)){if(/^#[a-f\d]{6}$/i.test(raw[k]))s[k]=raw[k]}
    else if(k==='font')s[k]=raw.font==='serif'?'serif':'sans';
    else if(typeof raw[k]==='string')s[k]=raw[k].slice(0,document.querySelector('[data-k="'+k+'"]')?.maxLength||1200);
    else s[k]=raw[k];
  }
  if(s.guideSafe)s.subtitleY=Math.min(s.subtitleY,1190);
  return s;
}
let state={...initial},anim,frame=105,running=false,loop=true,rate=1,origin=0,start=0,raf=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock=f=>(f/30).toFixed(2).padStart(5,'0');
function toast(msg){$('toast').textContent=msg;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').textContent='',3000)}
function showPreview(){$('player').scrollIntoView({behavior:reduced?'instant':'smooth'})}
function playIcon(){
  $('run').innerHTML='<svg><use href="#'+(running?'pause':'play')+'"/></svg>';
  $('run').setAttribute('aria-label',running?'暂停':'播放');
}
function draw(n){
  frame=Math.min(anim.total-1,Math.max(0,Math.round(n)));
  anim.draw(frame,state.guide);
  $('time').innerHTML=clock(frame)+' <span>/ '+clock(anim.total)+' s</span>';
  $('seek').value=frame; $('seek').style.setProperty('--pc',100*frame/(anim.total-1)+'%');
  const active=anim.beats.filter(f=>frame>=f).length-1;
  all('#stages button').forEach((b,i)=>b.setAttribute('aria-current',i===active));
}
function pause(){running=false;cancelAnimationFrame(raf);playIcon()}
function tick(t){
  if(!running)return;
  const f=origin+Math.floor(Math.max(0,t-start)*rate*30/1000);
  if(f>=anim.total&&!loop){draw(anim.total-1);pause();return}
  if(f%anim.total!==frame)draw(f%anim.total);
  raf=requestAnimationFrame(tick);
}
function play(n){
  pause();draw(n);running=true;origin=frame;start=performance.now();playIcon();raf=requestAnimationFrame(tick);
}
function toggle(){if(running)pause();else play(frame>=anim.total-1?0:frame)}
function jump(i){
  showPreview();pause();draw(anim.beats[i]+(reduced?[12,15,Math.floor(state.sweep*.75),12][i]:0));
  if(!reduced)play(frame);
}
function mount(){
  stages.forEach((name,i)=>{
    const a=document.createElement('button');
    a.innerHTML='<small>#0'+(i+1)+'</small><span>'+name+'<svg><use href="#arr"/></svg></span>';
    a.onclick=()=>jump(i);$('chapters').append(a);
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>{pause();draw(anim.beats[i])};$('stages').append(b);
  });
  schemes.forEach(([name,paper,ink,accent,band,focus],i)=>{
    const btn=document.createElement('button');
    btn.innerHTML='<span class="swatch">'+[paper,accent,band].map(col=>'<em style="background:'+col+'"></em>').join('')+'</span>'+name;
    btn.onclick=()=>{Object.assign(state,palette(i));sync();rebuild(true);if(!reduced)play(anim.beats[2]+Math.round(state.sweep*.55))};
    $('schemes').append(btn);
  });
  colorNames.forEach((k,i)=>{
    $('colors').insertAdjacentHTML('beforeend','<label><input type="color" data-k="'+k+'">'+['纸张背景','正文文字','重点原文','高亮色带','高亮文字'][i]+'</label>');
  });
  for(const [k,[name,min,max]] of Object.entries(ranges)){
    $(['size','subtitleY','zoom'].includes(k)?'type':'timings').insertAdjacentHTML('beforeend','<label>'+name+'<output id="v'+k+'"></output><input data-k="'+k+'" type="range" min="'+min+'" max="'+max+'"></label>');
  }
  all('[data-k]').forEach(el=>el.oninput=()=>{
    const k=el.dataset.k;
    state[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;
    if(k==='guideSafe'&&state.guideSafe)state.subtitleY=Math.min(state.subtitleY,1190);
    if(k==='subtitleY'&&state.guideSafe&&state.subtitleY>1190)state.subtitleY=1190;
    let target=frame;
    if(k==='second')target=anim.beats[3]+14;
    if(['first','prefix','band','focus','zoom'].includes(k))target=anim.beats[3]-4;
    if(['title','after','before'].includes(k))target=state.enter;
    if(k==='captions')target=state.enter+Math.floor((anim.total-state.enter)*el.value.slice(0,el.selectionStart).split('\n').length/Math.max(1,el.value.split('\n').length))-3;
    if(['enter','zoomTime','sweep','hold'].includes(k))target=[state.enter*.6,state.enter+state.zoomTime*.6,state.enter+state.zoomTime+state.sweep*.6,state.enter+state.zoomTime+state.sweep+12][['enter','zoomTime','sweep','hold'].indexOf(k)];
    frame=target;rebuild(true);
  });
  all('.tabs [aria-pressed]').forEach((b,i)=>b.onclick=()=>{
    all('.tabs [aria-pressed]').forEach((a,j)=>a.setAttribute('aria-pressed',j===i));
    all('.pane').forEach((el,j)=>el.hidden=j!==i);
  });
}
function sync(){
  for(const el of all('[data-k]')){
    const v=state[el.dataset.k];if(el.type==='checkbox')el.checked=v;else el.value=v;
  }
}
function rebuild(save=false){
  pause();
  anim=createMotion($('screen'),state);
  const yControl=document.querySelector('[data-k="subtitleY"]');
  yControl.max=state.guideSafe?1190:1660;yControl.value=state.subtitleY;
  $('seek').max=anim.total-1;
  $('ticks').innerHTML=anim.beats.slice(1).map(f=>'<span style="left:'+f*100/(anim.total-1)+'%"></span>').join('');
  $('frames').textContent=anim.total+' 帧 · '+clock(anim.total)+' s';
  for(const [k,r] of Object.entries(ranges)){
    const v=state[k];
    $('v'+k).textContent=r[3]==='f'?v+' 帧 / '+(v/30).toFixed(2)+' s':v+r[3];
    document.querySelector('[data-k="'+k+'"]').style.setProperty('--pc',(v-r[1])*100/(+document.querySelector('[data-k="'+k+'"]').max-r[1])+'%');
  }
  all('#schemes button').forEach((b,i)=>b.setAttribute('aria-pressed',colorNames.every(k=>state[k]===palette(i)[k])));
  all('#stages button').forEach((b,i)=>b.title='跳转至 '+clock(anim.beats[i])+' s');
  draw(frame);
  if(save)try{localStorage.setItem(docKey,JSON.stringify(state));$('note').textContent='已保存在此浏览器'}catch{$('note').textContent='请手动保存方案'}
  if(!state.first.trim()||!state.second.trim())$('note').textContent='建议填齐两处高亮句';
  else if([state.first,state.second].some(v=>Array.from(v).length>18))$('note').textContent='高亮句过长，已压缩字宽';
}
mount();
try{if(localStorage.getItem(docKey)){state=validate(JSON.parse(localStorage.getItem(docKey)));$('note').textContent='已恢复本地方案'}else $('note').textContent='示例文案 · 可直接编辑'}catch{}
sync();rebuild();
$('run').onclick=toggle;$('screen').onclick=toggle;$('restart').onclick=()=>play(0);
$('repeat').onclick=()=>{loop=!loop;$('repeat').setAttribute('aria-pressed',loop)};
$('rate').onchange=()=>{rate=+$('rate').value;if(running)play(frame)};
$('seek').oninput=e=>{pause();draw(+e.target.value)};
$('demo').onclick=()=>{showPreview();play(0)};
$('full').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  try{await $('player').requestFullscreen()}catch{$('player').classList.toggle('big')}
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('player').classList.contains('big')){e.preventDefault();$('player').classList.remove('big')}
  if($('article').hidden||$('box').open||e.target.closest('button,a,input,textarea,select')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Space'){e.preventDefault();showPreview();toggle()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pause();draw(frame+(e.key==='ArrowRight'?1:-1))}
});
function modal(title,html){
  pause();$('modal').innerHTML='<h2>'+title+'</h2>'+html;
  if(!$('box').open)$('box').showModal();
}
document.querySelector('.x').onclick=()=>$('box').close();
$('help').onclick=()=>modal('使用说明','<p>01　将文献分成上文、两处重点与下文，分别贴入编辑器。较长的上下文保留靠近重点的部分。高亮句建议每段 8–16 字。</p><p>02　选择配色，调节镜头和时间。空格播放或暂停，左右方向键逐帧查看。若正在输入，先点一下预览外的空白。</p><p>03　方案以 JSON 保存，可重新导入。导出独立网页可离线循环播放。MP4 是无声画面，可放进口播剪辑。文案只在本机处理。</p>');
$('reset').onclick=()=>{
  modal('恢复初始示例？','<p>当前文案、配色和节奏将被替换。需保留时，请先保存方案。</p><button class="choice" id="confirmReset">恢复示例</button>');
  $('confirmReset').onclick=()=>{state={...initial};frame=105;sync();rebuild(true);$('box').close()};
};
function download(data,name,type){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name;
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function filename(){return (state.title.trim()||'文献高亮').replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,36)}
$('save').onclick=()=>download(JSON.stringify(state,null,2),filename()+'.json','application/json');
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>100000)throw Error('方案文件过大');
    const parsed=validate(JSON.parse(await file.text()));
    state=parsed;frame=state.enter+state.zoomTime+Math.round(state.sweep*.67);
    sync();rebuild(true);toast('方案已导入');
  }catch(err){toast(err instanceof SyntaxError?'JSON 文件无法读取':err.message)}
  e.target.value='';
};

// 自包含导出只带渲染函数与数据，无外部脚本、字体或网络请求。
function standalone(){
  const json=JSON.stringify({...state,guide:false}).replaceAll('<','\\u003c');
  const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>文献高亮</title><style>body{background:#090909;margin:0;display:grid;place-items:center;height:100dvh}canvas{width:min(100vw,56.25dvh);cursor:pointer;display:block}</style><canvas width="1080" height="1920" aria-label="单击或按空格切换播放状态"></canvas><script>\n'+createMotion.toString()+
    '\nconst canvas=document.querySelector("canvas"),config='+json+
    ';document.title=config.title;const motion=createMotion(canvas,config);let running=true,base=performance.now(),last=-1;function tick(t){if(running){const f=Math.floor(Math.max(0,t-base)*.03)%motion.total;if(last!==f)motion.draw(last=f)}requestAnimationFrame(tick)}function toggle(){running=!running;base=performance.now()-last/.03}canvas.onclick=toggle;onkeydown=e=>{if(e.code==="Space"){e.preventDefault();toggle()}};requestAnimationFrame(tick);<\/script></html>';
  download(html,filename()+'.html','text/html;charset=utf-8');
}
async function mp4(){
  const info=$('progress'),box=$('box');
  const width=1080,height=1920;
  let encoder,aborted=false,problem;
  const cancel=()=>{aborted=true};
  box.addEventListener('close',cancel,{once:true});
  all('dialog .choice').forEach(b=>b.disabled=true);
  try{
    if(!window.VideoEncoder||!window.Mp4Muxer)throw Error('当前浏览器不支持 MP4 编码，请使用新版 Chrome 或导出 HTML。');
    const cfg={codec:'avc1.64002a',width,height,bitrate:50000000,framerate:30,hardwareAcceleration:'prefer-hardware',avc:{format:'avc'}};
    if(!(await VideoEncoder.isConfigSupported(cfg)).supported)cfg.hardwareAcceleration='no-preference';
    if(!(await VideoEncoder.isConfigSupported(cfg)).supported)throw Error('此设备无法编码 H.264，请导出独立网页。');
    const target=new Mp4Muxer.ArrayBufferTarget();
    const mux=new Mp4Muxer.Muxer({target,video:{codec:'avc',width,height,frameRate:30},fastStart:'in-memory'});
    encoder=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>problem=e});
    encoder.configure(cfg);
    const buffer=document.createElement('canvas');buffer.width=width;buffer.height=height;
    const motion=createMotion(buffer,{...state});
    for(let f=0;f<motion.total;f++){
      if(aborted)return;
      if(problem)throw problem;
      motion.draw(f);
      const pts=Math.round(f*1e6/30);
      const vf=new VideoFrame(buffer,{timestamp:pts,duration:Math.round((f+1)*1e6/30)-pts});
      try{encoder.encode(vf,{keyFrame:f%60===0})}finally{vf.close()}
      if(f%5===0 || encoder.encodeQueueSize>6){
        info.textContent='正在编码 '+Math.floor(f*100/motion.total)+'%　关闭窗口取消';
        do{await new Promise(r=>setTimeout(r,5))}while(encoder.encodeQueueSize>6&&!problem&&!aborted);
      }
    }
    await encoder.flush();if(aborted)return;
    if(problem)throw problem;
    mux.finalize();download(target.buffer,filename()+'.mp4','video/mp4');box.close();
  }catch(err){info.textContent=err.message||'编码失败，请导出 HTML';info.className='warn'}
  finally{if(encoder&&encoder.state!=='closed')encoder.close();box.removeEventListener('close',cancel);all('#modal button').forEach(b=>b.disabled=false)}
}
$('export').onclick=()=>{
  modal('导出动效','<button class="choice" id="html">独立网页　HTML<small>离线循环播放，点击画面暂停，内含动画源码</small></button><button class="choice" id="mp4">高清无声视频　MP4<small>1080 × 1920　/　30 fps　/　H.264</small></button><p id="progress">不包含编辑器界面和安全框。可编辑的参数请用「保存方案」另存。</p>');
  $('html').onclick=()=>{standalone();$('box').close()};
  $('mp4').onclick=mp4;
};
