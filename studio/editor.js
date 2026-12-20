import {ideas,ranges} from './ideas.js?v=3'
import {bindExports} from './export.js?v=ag1'
const assets=new URL('./',import.meta.url)
export function createEditor(root,nav){
const shell=root.querySelector('.shell')||document.body
let shown=!nav, pendingId='', edited=false
const $=id=>root.getElementById(id),cv=$('canvas'),tabs=['内容','素材','样式','节奏','字幕','音效'],
db=new Promise((ok,no)=>{let r=indexedDB.open('motion-library-studio-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
db.catch(()=>{})
let s,d,res={},scene,frame=0,running=false,repeat=false,listen=false,guide=false,rate=1,tab=0,flt='全部',base=0,ac,node,token=0,writing,op=0,activeFont,lastChange='',lastTime=0
let historyBack=[],future=[]
const E=(tag,txt,cls)=>{let el=document.createElement(tag);if(txt!=null)el.textContent=txt;if(cls)el.className=cls;return el}
function button(label,fn,cls){let e=E('button',label,cls);e.type='button';e.onclick=fn;return e}
function notice(t,w=false){$('status').textContent=t;$('status').className=w?'warn':''}
function modal(label){stop();$('modalTitle').textContent=label;$('modal').replaceChildren();if(!$('dialog').open)$('dialog').showModal();return $('modal')}
$('close').onclick=()=>$('dialog').close()
function copyState(a){return {...a,media:{...a.media},layout:Object.fromEntries(Object.entries(a.layout).map(([k,v])=>[k,{...v}])),beats:a.beats.map(b=>({...b}))}}
function remember(key=''){
 if(!key||key!==lastChange||Date.now()-lastTime>700){
  historyBack.push(copyState(s));if(historyBack.length>32)historyBack.shift()
 }
 future=[];lastChange=key;lastTime=Date.now();enable()
}
function enable(){$('undo').disabled=!historyBack.length;$('redo').disabled=!future.length}
async function saveLocal(a){
 try{let tx=(await db).transaction('drafts','readwrite');tx.objectStore('drafts').put(a,a.id)
 await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no;tx.onerror=no})
 // Keep the library index small. The actual draft and all media stay in IndexedDB.
 try{
  const k='motion-draft-v1-'+a.id
  if(Object.keys(a.media).length||JSON.stringify(a)!==JSON.stringify(defaults(library[a.id]))){
   localStorage.setItem(k,JSON.stringify({title:a.titleName,at:Date.now()}))
  }else localStorage.removeItem(k)
 }catch{}
 if(a===s){notice('已保存在此浏览器　·　跨设备请保存方案');validateCues()}
 }catch{notice('浏览器未能保存草稿，请点「保存方案」备份。',true)}
}
async function getLocal(id){try{return await new Promise(async(ok)=>{try{let r=(await db).transaction('drafts').objectStore('drafts').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}})}catch{return null}}
function validateCues(){
 let count=s.subs.split('\n').map(t=>s.clean?t.replace(/[\p{P}…·～]/gu,''):t).filter(t=>t.trim()).length
 if(s.cues.trim()&&!cueFrames(s,count))notice('字幕起始帧无效，暂时按时长均分。共 '+count+' 句，可用帧 0–'+(total(s)-1),true)
}
function cache(){edited=true;clearTimeout(writing);let draft=s;writing=setTimeout(()=>{if(s===draft)edited=false;saveLocal(draft)},380)}
const types={font:'font/ttf,font/otf,font/woff,font/woff2,.ttf,.otf,.woff,.woff2',audio:'audio/*',image:'image/png,image/jpeg,image/webp',video:'image/png,image/jpeg,image/webp,video/mp4,video/webm'}
function checked(raw){
 if(!raw||!ids.includes(raw.id)||raw.version!==1)throw Error('请选择工作台导出的 JSON 方案')
 let d=library[raw.id],a=defaults(d)
 for(let [k,v] of Object.entries(fieldsOf(d))){
  let val=raw[k]
  if(typeof val!==typeof v[1])continue
  if(typeof val==='number'){if(Number.isFinite(val))a[k]=clamp((v[4]||1)===1?Math.round(val):val,v[2],v[3])}
  else if(typeof val==='boolean')a[k]=val
  else if(Array.isArray(v[2])){if(v[2].includes(val))a[k]=val}
  else if(String(v[1]).startsWith('#')){if(/^#[0-9a-f]{6}$/i.test(val))a[k]=val}
  else a[k]=val.slice(0,v[2]?3000:180).split('\n').slice(0,v[2]||1).join('\n')
 }
 a.beats.forEach((b,i)=>{const r=raw.beats?.[i];if(!r)return
  for(let [k,mn,mx]of [['len',1,360],['gain',0,150],['offset',-120,120]])if(Number.isFinite(r[k]))b[k]=clamp(Math.round(r[k]),mn,mx)
  if(sounds.includes(r.sound))b.sound=r.sound
 })
 for(let [k,l]of Object.entries(a.layout)){
  let r=raw.layout?.[k]||{}
  for(let [key,mn,mx]of [['x',0,100],['y',0,100],['z',10,450],['opacity',0,100],['rotate',-180,180],['start',0,7200]])if(Number.isFinite(r[key]))l[key]=clamp(r[key],mn,mx)
  l.hide=r.hide===true;if(['完整','铺满'].includes(r.fit))l.fit=r.fit
 }
 for(let k of [...Object.keys(a.layout),'bed','font',...a.beats.map((_,i)=>'fx'+i)]){
  let value=raw.media?.[k];if(!value)continue
  if(typeof value!=='string'||!/^data:(image\/(?:webp|jpeg|png)|video\/(?:mp4|webm)|font\/[a-z0-9-]+|audio\/[a-z0-9.+-]+|application\/(?:octet-stream|font-woff|x-font-ttf));base64,/i.test(value)||/["'<>\s()]/.test(value))throw Error('无法识别的内嵌素材')
  if(k==='bed'||k.startsWith('fx')){if(!value.startsWith('data:audio/'))throw Error('请选择音频文件')}
  else if(k==='font'){if(!/^data:(font|application)\//.test(value))throw Error('请选择字体文件')}
  else if(k==='mask'||k==='page'){if(!value.startsWith('data:image/'))throw Error('需要图片')}
  else if(Object.hasOwn(a.layout,k)&&!/^data:(image|video)\//.test(value))throw Error('图片或视频类型不匹配')
  a.media[k]=value
 }
 return a
}
function startSound(){
 if(!listen)return
 try{ac??=new AudioContext();ac.resume()
 let raw=makeSound(s,res),b=ac.createBuffer(2,raw[0].length,48000)
 raw.forEach((ch,i)=>b.copyToChannel(ch,i))
 node=ac.createBufferSource();node.buffer=b;node.playbackRate.value=rate;node.connect(ac.destination);node.start(0,frame/30)
 }catch{notice('声音预览不可用',true)}
}
function stopSound(){if(node){try{node.stop()}catch{}node=null}}
function stop(){running=false;token++;stopSound();$('play').textContent='▶ 播放'}
function render(v=frame){
 if(!scene)return
 frame=Math.round(clamp(v,0,total(s)-1));seekClips(s,res,frame,false);scene.draw(frame)
 $('seek').max=total(s)-1;$('seek').value=frame
 $('clock').textContent=(frame/30).toFixed(2)+' / '+(total(s)/30).toFixed(2)+' 秒'
 $('counter').textContent='F '+frame+' / '+(total(s)-1)
 const strip=$('rail')
 Array.from(strip.children).forEach((el,i)=>{
  const active=frame>=startOf(s,i)&&frame<startOf(s,i+1)
  if(active&&!el.classList.contains('active')&&strip.scrollWidth>strip.clientWidth){
   const pos=el.getBoundingClientRect(),bounds=strip.getBoundingClientRect()
   strip.scrollLeft+=Math.min(0,pos.left-bounds.left)+Math.max(0,pos.right-bounds.right)
  }
  if(el.getAttribute('aria-current')!==String(active)){el.classList.toggle('active',active);el.setAttribute('aria-current',String(active))}
 })
}
function jump(v){stop();render(v)}
function play(intro=false){
 if(!s||exporting)return
 stop();if(frame>=total(s)-1)frame=0
 running=true;let id=token;$('play').textContent='Ⅱ 暂停';startSound();base=performance.now()-frame*1000/(30*rate)
 function tick(now){if(id!==token)return;let f=Math.floor((now-base)*.03*rate)
  if(f>=total(s)){if(!repeat){jump(intro?locate():total(s)-1);return}stopSound();f=0;frame=0;startSound();base=now}
  if(frame!==f)render(f)
  requestAnimationFrame(tick)
 }
 render();requestAnimationFrame(tick)
}
// Frame numbers refer to the original shot. Resolve against the edited timeline.
const viewAt={
 '01':{a:55,unit1:55,left:55},
 '02':{from:23,zoom:15},
 '03':{dust:64,lines:161,spread:161,rel:161,left:161,right:161,unit:161,split:161},
 '05':{one:63,label1:63,intro:63,hi1:63,x1:63,y1:63,w1:63,page:63},
 '07':{items:9,demoPic:71,demo:71,detail:71,check:68},
 '08':{again:157,result:157,wipe:68,caret:39},
 '10':{title:38,result:301,pull:301,trend:89,main:38,pic1:88,pic2:144,pic3:234},
 '13':{from:78,counter:103},
 '14':{travel:16,gap:135,drop:155,texture:82,back:82,illustration:61,sheet:61},
 '17':{one:21,distance:36,blink:10},
 '18':{office:97,retreat:3},
 '20':{title:13,level1:23,level2:36,level3:51,left:108,right:164,glitch:57,blur:183,zoom:104,arc:130,streak:87}
}
function locate(key,reference){
 let f=reference??d.focus?.[key]??viewAt[d.id]?.[key]??d.at
 if(d.id==='03'&&!s.split&&f>98)f=d.at
 let lo=0,hi=total(s)-1
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(timeline(s,mid)<f)lo=mid+1
  else hi=mid
 }
 return lo
}
const backLink=root.querySelector('.brand')
if(nav){
 backLink.href='#top'
 const docLink=root.querySelector('aside a')
 docLink.href='#studio'
 docLink.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();nav.article()}}
}
function flush(){
 clearTimeout(writing)
 if(!s||!edited)return
 edited=false
 return saveLocal(s)
}
backLink.onclick=async ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return
 ev.preventDefault();stop()
 if(nav){nav.close();return}
 await flush()
 if(document.referrer&&new URL(document.referrer).origin===location.origin&&
    new URL(document.referrer).pathname.replace(/index\.html$/,'')===new URL(backLink.href).pathname&&history.length>1)history.back()
 else location.assign(backLink.href)
}

function rail(){
 $('rail').replaceChildren(...s.beats.map((b,i)=>{let el=button(b.label,()=>jump(startOf(s,i)));el.title='F'+startOf(s,i)+' · '+b.label+' · '+b.len+' 帧';return el}))
}
function catalog(){
 $('filters').replaceChildren(...['全部',...new Set(ids.map(i=>library[i].group))].map(v=>button(v,()=>{flt=v;catalog()},v===flt?'active':'')))
 $('catalog').replaceChildren(...ids.filter(id=>flt==='全部'||flt===library[id].group).map(id=>{
  let a=library[id],b=button('',()=>{if(id!==s?.id||pendingId){if(nav)nav.select(id);else location.replace('#'+id)}},'tile'+(s?.id===id?' active':''))
  let pic=E('span',null,'poster'),pos=nav?.poster(id)
  if(a.agent)pic.style.background='url('+new URL('art/'+id+'.webp',assets)+') center/cover'
  else if(pos)pic.style.backgroundPosition=pos
  else{pic=E('img');pic.src=new URL('art/'+id+'.jpg',assets);pic.decoding='async';pic.alt=''}
  let txt=E('span')
  txt.append(E('small',(a.agent?(a.variant?'变化 ':'智能体 '):'拆活 ')+'TSR '+(a.code||ranges[id]||id)+'  /  '+(a.frames/30).toFixed(2)+'s'),a.name);b.append(pic,txt);return b
 }))
}
async function activate(a,how='switch',focus,preview){
 stop();let ver=++op
 try{
 let media=await loadMedia(a,{},assets,!!nav)
 if(ver!==op)return
 if(how==='switch'){if(flt!=='全部'&&flt!==library[a.id].group)flt='全部';historyBack=[];future=[];tab=0;lastChange=''}
 if(activeFont)document.fonts.delete(activeFont)
 if(media.font){activeFont=media.font;document.fonts.add(media.font)}
 s=a;d=library[s.id];res=media
 cv.height=d.height||1920;$('wrap').classList.toggle('agent',!!d.agent)
 shell.querySelector('.crumb').textContent=' /　'+(d.agent?'智能体 · 3:4':'拆活 · 9:16')
 for(let v of Object.values(res))if(v instanceof HTMLVideoElement)v.onseeked=()=>{if(!running&&shown&&Object.values(res).includes(v)&&!exporting){let k=Object.keys(res).find(k=>res[k]===v);if(Math.abs(v.currentTime-videoTime(s,k,v,frame))>.002)seekClips(s,res,frame,false);else scene.draw(frame)}}
 scene=createScene(cv,s,res)
 document.title=d.name+' · 动效库';$('title').textContent=d.name;$('kicker').textContent='TSR '+(d.code||ranges[d.id]||d.id)+'　/　'+d.group+'　·　30 FPS'
 if(nav)nav.changed(s.id);else history.replaceState(null,'','#'+s.id)
 if(how==='switch'||!$('catalog').children.length)catalog()
 enable();rail();form()
 const autoplay=how==='switch'&&focus==null&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!autoplay)render(focus??locate())
 if(how==='switch'){
  $('form').scrollTop=0
  if(nav)root.host.scrollTop=0;else if(matchMedia('(max-width:690px)').matches)window.scrollTo(0,0)
  try{localStorage.setItem('motion-last-v1',s.id)}catch{}
  if(autoplay){
   frame=preview!=null?locate(null,preview):0;play(true)
  }
 }
 if(pendingMedia.has(media))fullMedia(media).then(ok=>{
  if(res!==media||!shown)return
  if(!ok)notice('原图加载失败，正在显示预览。请联网重试或替换图片。',true)
  else if(!running&&!exporting)render()
 })
 if(how!=='switch')cache()
 let tile=$('catalog').querySelector('.active')
 if(tile)requestAnimationFrame(()=>{
  if(!tile.isConnected||ver!==op)return
  const container=$('catalog'),a=tile.getBoundingClientRect(),b=container.getBoundingClientRect()
  container.scrollLeft+=Math.min(0,a.left-b.left)+Math.max(0,a.right-b.right)
  container.scrollTop+=Math.min(0,a.top-b.top)+Math.max(0,a.bottom-b.bottom)
 })
 return true
 }catch(e){notice('载入失败，检查素材格式。'+e.message,true);return false}
}
let switching=0
async function route(requested,preview){
 const wasOpen=shown
 shown=true
 let key=typeof requested==='string'?requested:location.hash.slice(1),ticket=++switching
 if(s&&key===s.id){
  if(pendingId&&pendingId!==key)op++
  pendingId=''
  document.title=d.name+' · 动效库'
  if(!wasOpen&&!matchMedia('(prefers-reduced-motion: reduce)').matches){frame=preview!=null?locate(null,preview):0;play(true)}
  return true
 }
 if(!key){try{key=localStorage.getItem('motion-last-v1')}catch{}}
 let id=ids.includes(key)?key:'01'
 pendingId=id
 if(s){stop();flush()}
 op++
 let temp=await getLocal(id),a=defaults(library[id])
 if(ticket!==switching)return
 try{if(temp)a=checked(temp)}catch{notice('草稿格式不符，显示内置示例',true)}
 let ok=await activate(a,'switch',undefined,preview)
 if(!ok&&temp&&ticket===switching)ok=await activate(defaults(library[id]))
 if(ticket===switching)pendingId=''
 return ok
}
function numeric(label,v,min,max,step,fn){
 let l=E('label',null,'field'),pair=E('div',null,'pair'),r=E('input'),a=E('input')
 r.type='range';a.type='number'
 for(let el of [r,a]){Object.assign(el,{min,max,step,value:v});el.setAttribute('aria-label',label)}
 function set(value){let u=clamp(Math.round(value/step)*step,min,max);u=+u.toFixed(4);r.value=u;fn(u);return u}
 a.oninput=()=>{if(a.value!==''&&+a.value>=min&&+a.value<=max)set(+a.value)}
 a.onchange=()=>a.value=set(a.value===''?+r.value:+a.value);r.oninput=()=>a.value=set(+r.value)
 pair.append(r,a);l.append(E('span',label),pair);return l
}
function field(obj,k,v,target=$('form'),key=k){
 let [label,def,extra,max,step]=v,ctrl
 function set(val){stop();remember(key);obj[k]=val
  if(k==='len')rail()
  if(d.id==='a10'&&k==='rate'&&s.auto){
   s.auto=false;$('form').querySelector('input[type=checkbox]').checked=false
  }
  if(['subs','cues','len'].includes(k))validateCues()
  const slot=tab===1?Object.keys(s.layout).find(id=>s.layout[id]===obj):null
  render((tab===0&&k!=='titleName')||slot?locate(slot||k):frame);cache()
 }
 if(typeof def==='number'){target.append(numeric(label,obj[k],extra,max,step||1,set));return}
 const area=typeof extra==='number',color=String(def).startsWith('#'),sel=Array.isArray(extra),bool=typeof def==='boolean'
 let l=E('label',null,'field'+(color||sel||bool?' inline':''))
 ctrl=E(sel?'select':area?'textarea':'input')
 if(sel){for(let t of extra)ctrl.append(E('option',t))}
 else if(area){ctrl.rows=Math.min(extra,4);ctrl.maxLength=3000}
 else ctrl.type=bool?'checkbox':color?'color':'text'
 if(!sel&&!area&&!bool&&!color)ctrl.maxLength=180
 if(bool)ctrl.checked=obj[k];else ctrl.value=obj[k]
 ctrl.oninput=()=>{
  if(area&&ctrl.value.split('\n').length>extra){ctrl.value=ctrl.value.split('\n').slice(0,extra).join('\n');notice('最多 '+extra+' 行，超出的内容未加入。',true)}
  set(bool?ctrl.checked:ctrl.value)
 }
 l.append(E('span',label),ctrl);target.append(l)
}
function upload(k,label,kind,where){
 let box=E('div',null,'pair'),pick=E('label',label,'file'),file=E('input');file.type='file';file.hidden=true;file.accept=types[kind]
 pick.tabIndex=0;pick.onkeydown=e=>{if(e.key==='Enter')file.click()};pick.append(file)
 async function change(url){
  let a=copyState(s);if(url)a.media[k]=url;else delete a.media[k]
  if(a.layout[k])a.layout[k].hide=false
  if(k==='font')a.font=url?'导入字体':'黑体'
  remember();let pos=$('form').scrollTop;await activate(a,'change',a.layout[k]?locate(k):frame);$('form').scrollTop=pos
 }
 file.onchange=()=>useFile(file.files[0])
 pick.ondragover=e=>{e.preventDefault();pick.classList.add('dragging')}
 pick.ondragleave=()=>pick.classList.remove('dragging')
 pick.ondrop=e=>{e.preventDefault();pick.classList.remove('dragging');useFile(e.dataTransfer.files[0])}
 async function useFile(f){
  if(!f)return
  try{
   let owner=s,uri=await asURL(f);if(s!==owner)return
   if(kind==='font')uri=uri.replace(/^data:[^;]*;/,'data:font/ttf;')
   checked({...s,media:{...s.media,[k]:uri}})
   await change(uri)
  }catch(e){notice(e.message,true)}
  file.value=''
 }
 if(res[k] instanceof HTMLImageElement){let i=E('img');i.src=res[k].src;box.append(i)}
 box.append(pick)
 if(s.media[k])box.append(button('移除',()=>change('')))
 where.append(box)
}
function form(){
 $('tabs').replaceChildren(...tabs.map((t,i)=>button(t,()=>{tab=i;form();$('form').scrollTop=0},tab===i?'active':'')))
 const el=$('form');el.replaceChildren()
 const tip=v=>el.append(E('p',v,'tip')),fields=str=>str.split(' ').forEach(k=>field(s,k,fieldsOf(d)[k]))
 if(!tab){
  let hint=E('details');hint.append(E('summary','调整说明'),E('p',d.tip,'tip'))
  let panel=E('div',null,'adjust')
  panel.append(E('small','试换文案'))
  for(let [name,patch] of d.ideas||ideas[d.id])panel.append(button(name,()=>{
   stop();remember()
   for(let [k,v] of Object.entries(d.fields))s[k]=v[1]
   Object.assign(s,patch);s.titleName=d.name+' · '+name
   form();render(Math.round(total(s)*d.at/d.frames));cache()
   notice('已套用示例内容，保留素材、节奏和字幕。可撤销。')
  }))
  el.append(panel)
  if(d.agent){
   tip(d.tip)
   const guide=E('details'),slots=Object.values(d.slots).map(v=>v[0])
   guide.append(E('summary','可替换项与节奏　'+Object.keys(d.fields).length+' 项设置'),E('p','素材　'+[...slots,'背景'].join('、'),'tip'),E('p','可按拍调时长和音效　'+s.beats.map(b=>b.label+' '+b.len+' 帧').join(' → '),'tip'))
   const jumps=E('div',null,'adjust')
   for(const j of [1,2,3,4,5])jumps.append(button(tabs[j],()=>{$('tabs').children[j].click()}))
   guide.append(jumps);el.append(guide)
   if(d.id==='a15'||d.id==='a01'){
    const cuts=E('div',null,'adjust')
    cuts.append(E('small','跳到画面'))
    for(const [label,pos] of d.id==='a15'?[['折线',75],['答案',174],['文件',279],['计量条',470]]:[['消息',89],['第一句',152],['第二句',190],['扫光',231]])
      cuts.append(button(label,()=>jump(locate(null,pos))))
    el.append(cuts)
   }
  }
  Object.entries(d.fields).forEach(([k,v])=>field(s,k,v));fields('titleName');if(!d.agent)el.append(hint)}
 if(tab===1){
  tip(d.agent?'可换入自己的图片和视频。视频从对应动作开始播放，原声请在音效页添加。示例中的图文为可替换示意。':'点击或拖入图片、视频。视频使用原画面，声音在音效页添加。')
  for(let [k,[label]] of Object.entries(slotsOf(d))){
   let part=E('details');part.open=!!res[k]||Object.keys(slotsOf(d))[0]===k;part.append(E('summary',label+(s.media[k]?'　· 自选素材':res[k]?'　· 示例图':'')))
   upload(k,res[k]?'更换'+label:'选择'+label,['page','mask'].includes(k)?'image':'video',part)
   if(res[k]){
    let props=k==='page'&&!d.agent?{}:{fit:['显示方式','完整',['完整','铺满']],x:['横向焦点 %',50,0,100],y:['纵向焦点 %',50,0,100],rotate:['旋转角度',0,-180,180,.5]}
    Object.assign(props,{z:['缩放 %',100,10,450],opacity:['不透明度 %',100,0,100],hide:['隐藏图层',false]})
    if(res[k] instanceof HTMLVideoElement)props.start=['视频起点（秒）',0,0,Math.max(0,res[k].duration-.05),.05]
    for(let [key,v] of Object.entries(props))field(s.layout[k],key,v,part,k+key)
   }
   el.append(part)
  }
  fields('dark transparent')
 }
 if(tab===2){
  tip('配色预设会同步替换背景、文字和两种强调色。安全框仅在预览里显示。')
  let row=E('div',null,'pair')
  for(let [name,a,b,bg,fg]of [['暖橙','#ff8249','#fbda9c','#151311','#fff9ea'],['海松','#70facb','#31adb4','#071718','#f1fffa'],['黄黑','#eaff00','#ffeeb0','#101110','#ffffff'],['纸白','#cc4429','#f0ac39','#f4efe6','#221e18']]){
   let btn=button(name,()=>{remember();Object.assign(s,{accent:a,alt:b,base:bg,fg});form();render();cache()},'swatch');btn.style.background='linear-gradient(110deg,'+a+','+b+')';btn.style.color='#101010';btn.style.padding='3px';row.append(btn)
  }
  el.append(row);fields('accent alt fg base font weight fontScale');upload('font','导入本机字体','font',el);fields('sizeAll offsetX offsetY')
  el.append(button(guide?'隐藏安全框':'显示安全框',()=>{guide=!guide;$('guides').hidden=!guide;form()}))
 }
 if(tab===3){
  tip('每段可分别调帧数，后面的动作和音效一起顺延。预览倍速不会修改导出时长。')
  let bar=E('div',null,'adjust')
  for(let [txt,factor] of [['缩短 20%',.8],['原时长',0],['延长 25%',1.25]])bar.append(button(txt,()=>{stop();remember();s.beats.forEach((b,i)=>b.len=factor?clamp(Math.round(b.len*factor),1,360):d.meta[i].len);rail();form();render();cache()}))
  el.append(bar);fields('ease fadeIn tailFade')
 }
 if(tab===4){
  tip('每行一句，长句压成单行。默认均分，也可填起始帧，如 0,30,60。帧数要递增且与句数一致，最后一句持续到结束。')
  fields('subs cues clean subSize subY subColor subOutline subTilt')
 }
 if(tab===5){
  tip('音效跟着各段起点走，可替换单个音效或添加口播、配乐。上传的声音优先于合成音。开声音后播放试听。')
  fields('volume');upload('bed','添加口播或配乐','audio',el);fields('bedVolume trim delay')
 }
 if(tab===3||tab===5)s.beats.forEach((b,i)=>{
  let part=E('div',null,'unit'),head=E('div',null,'row')
  head.append(E('b',(i+1)+'　'+b.label),button('定位',()=>jump(startOf(s,i)),'jump'));part.append(head)
  if(tab===3)field(b,'len',['时长（帧）',1,1,360],part,'len'+i)
  else{
   field(b,'sound',['合成音','静音',sounds],part,'sound'+i)
   upload('fx'+i,'替换本拍音效','audio',part)
   field(b,'offset',['提前或延迟（帧）',0,-120,120],part,'offset'+i)
   field(b,'gain',['音量 %',80,0,150],part,'gain'+i)
  }
  el.append(part)
 })
}
let exporting=false
async function travel(from,to){
 if(!from.length||exporting)return
 lastChange='';const a=from.pop(),before=copyState(s)
 if(await activate(a,'change',frame))to.push(before)
 else from.push(a)
 enable()
}
$('undo').onclick=()=>travel(historyBack,future)
$('redo').onclick=()=>travel(future,historyBack)
$('reset').onclick=()=>{
 let box=modal('还原这组动效？')
 box.append(E('p','恢复示例内容、节奏和素材。其他动效不受影响。'),button('还原示例',()=>{remember();$('dialog').close();activate(defaults(d),'change',d.at)},'hot'))
}
$('prev').onclick=()=>jump(frame-1)
$('next').onclick=()=>jump(frame+1)
$('seek').oninput=e=>jump(+e.target.value)
$('play').onclick=cv.onclick=()=>running?stop():play()
$('start').onclick=()=>{frame=0;play()}
$('loop').onclick=()=>{repeat=!repeat;$('loop').classList.toggle('active',repeat);$('loop').setAttribute('aria-pressed',String(repeat))}
$('expand').onclick=()=>{$('expand').textContent=shell.classList.toggle('big')?'收起':'放大'}
$('rate').onchange=e=>{rate=+e.target.value;if(running)play()}
$('listen').onclick=()=>{
 listen=!listen;$('listen').classList.toggle('active',listen);$('listen').textContent=listen?'关声音':'开声音'
 if(running)play()
}
document.addEventListener('keydown',e=>{
 if(!shown)return
 const target=e.composedPath()[0]
 if(!s||$('dialog').open||exporting)return
 if(e.key==='Escape'&&!e.isComposing){
  if(shell.classList.contains('big'))$('expand').click()
  else if(!target.matches('input,textarea,select'))backLink.click()
  return
 }
 if(target.matches('input,textarea,select,[contenteditable]'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(frame+(e.shiftKey?10:1)*(e.key==='ArrowRight'?1:-1))}
 if(e.code==='Space'&&!target.matches('button,summary,label')){e.preventDefault();$('play').click()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
})
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 try{
  let a=checked(JSON.parse(await file.text())),same=s?.id===a.id
  if(same)remember()
  if(s)await saveLocal(s)
  if(await activate(a,same?'change':'switch',0)){cache();notice('已载入方案　'+s.titleName)}
 }catch(err){notice('导入失败　'+err.message,true)}
 $('file').value=''
}
$('help').onclick=()=>{
 const box=modal('工作台用法')
 for(let [h,t]of [
 ['选模板','打开后预览一遍，再停在关键帧。改内容或换图会定位到对应画面。按 Esc 回动效库。按空格播放或暂停，左右键逐帧移动，按住 Shift 每次跳 10 帧。'],
 ['换内容','在内容区改文字、数据和专属动作。在素材区换图或视频。短视频播完停在末帧，预览可能跳帧。视频声音请另加到音效区。'],
 ['调节奏','30 帧等于 1 秒。点节奏的定位按钮找起点。字幕按行均分时长。音效跟随节点，音轨独立计时。样式里的安全框帮助检查右边和下方遮挡。'],
 ['保存与恢复','同一浏览器每组自动保留一份草稿。切换模板会清空撤销历史。请先保存 JSON 再导入其他版本。JSON 含所选素材，发给别人前检查授权和隐私。'],
 ['导出','使用桌面版 Chrome。渲染期间保持标签页在前台。建议用短素材，长时间或多个大文件可能耗尽浏览器内存。']
 ])box.append(E('h3',h),E('p',t))
}
bindExports({$,E,cv,button,copyState,modal,notice,saveLocal,render,assets,
 read:()=>({s,d,res,scene,frame,exporting}),busy:value=>{exporting=value}})
if(!nav){
 window.addEventListener('hashchange',route)
 route()
}
window.addEventListener('pagehide',flush)
return {open:route,close(){
 shown=false;switching++;op++;pendingId=''
 stop();flush()
 if($('dialog').open)$('dialog').close()
 if(shell.classList.contains('big'))$('expand').click()
}}
}
