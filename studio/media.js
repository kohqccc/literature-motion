'use strict'
const sounds=['静音','轻点','弹出','掠过','划线','盖章','翻页','故障']
function asURL(file){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error('文件读取失败'));r.readAsDataURL(file)})}
async function asset(url,role){
 if(role==='font'){
  const f=new FontFace('CustomMotion','url("'+url+'")')
  await f.load();return f
 }
 if(/^data:video/.test(url)){
  let v=document.createElement('video');v.muted=true;v.preload='auto';v.playsInline=true
  await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('无法解码此视频，请换用 H.264 MP4'));v.src=url})
  return v
 }
 if(role==='bed'||role.startsWith('fx')){
  const raw=await (await fetch(url)).arrayBuffer()
  return await new OfflineAudioContext(1,1,48000).decodeAudioData(raw)
 }
 let img=new Image();img.src=url;await img.decode();return img
}
// Only the final export needs the full encoder. The bundled muxer is a classic script.
let muxerJob
function ensureMuxer(){
 if(window.Mp4Muxer)return Promise.resolve()
 if(!muxerJob)muxerJob=new Promise((ok,no)=>{
  const script=document.createElement('script')
  script.src=new URL('vendor/mp4-muxer.js',document.baseURI)
  script.onload=ok
  script.onerror=()=>{muxerJob=null;no(Error('编码器下载失败，请联网重试'))}
  document.head.append(script)
 })
 return muxerJob
}
const stock=new Map(),decoded=new Map(),pendingMedia=new WeakMap()
function fullMedia(media){return pendingMedia.get(media)??Promise.resolve(true)}
function builtin(url){
 if(!stock.has(url))stock.set(url,asset(url,'image').then(img=>{decoded.set(url,img);return img}).catch(err=>{stock.delete(url);throw err}))
 return stock.get(url)
}
async function loadMedia(s,all={},base=document.baseURI,quick=false){
 const pending=[]
 let out={},slots=slotsOf(library[s.id])
 let names=[...new Set([...Object.keys(slots),...Object.keys(s.media)])]
 await Promise.all(names.map(async k=>{
  let ref=s.media[k]||all[k]||(slots[k]?.[1]?'art/'+slots[k][1]+'.webp':'')
  if(!ref)return
  if(s.media[k]){out[k]=await asset(ref,k);return}
  let path=new URL(ref,base).href
  const small=quick&&typeof thumbnails!=='undefined'&&thumbnails[slots[k]?.[1]]
  if(!small||decoded.has(path)){out[k]=await builtin(path);return}
  out[k]=await builtin(small)
  if(quick!=='card')pending.push(builtin(path).then(img=>{out[k]=img;return true},()=>false))
 }))
 if(pending.length)pendingMedia.set(out,Promise.all(pending).then(flags=>flags.every(Boolean)))
 return out
}
function videoTime(s,k,v,f){
 let off=startOf(s,k==='demoPic'?2:(library[s.id].mediaBeat?.[k]||0))
 return clamp((s.layout[k]?.start||0)+Math.max(0,f-off)/30,0,Math.max(0,v.duration-.035))
}
function seekClips(s,res,f,exact){
 let queue=[]
 for(let [k,v] of Object.entries(res))if(v instanceof HTMLVideoElement){
  let t=videoTime(s,k,v,f)
  if(Math.abs(v.currentTime-t)<.001&&!v.seeking)continue
  if(!exact&&v.seeking)continue
  if(exact)queue.push(new Promise((ok,no)=>{
   let timeout=setTimeout(()=>{v.removeEventListener('seeked',done);no(Error('等待素材解码超时，请重新选择视频。'))},9000)
   function done(){clearTimeout(timeout);ok()}
   v.addEventListener('seeked',done,{once:true})
  }))
  v.currentTime=t
 }
 return Promise.all(queue)
}
function makeSound(s,res){
 const rate=48000,N=total(s)*1600,tracks=[new Float32Array(N),new Float32Array(N)]
 function add(buffer,start,offset,gain){
  for(let c=0;c<2;c++){
   const a=buffer.getChannelData(Math.min(c,buffer.numberOfChannels-1)),y=tracks[c]
   for(let i=Math.max(0,-start);i<Math.min(N-start,a.length-offset);i++)y[i+start]+=gain*a[i+offset]
  }
 }
 if(res.bed)add(res.bed,s.delay*1600,Math.round(s.trim*rate),s.bedVolume/100)
 for(let [j,b] of s.beats.entries()){
  const start=1600*(startOf(s,j)+b.offset),gain=s.volume*b.gain/10000
  if(res['fx'+j]){add(res['fx'+j],start,0,gain);continue}
  if(b.sound==='静音')continue
  let seed=31,prev=0
  for(let i=0;i<rate*.45;i++){
   let t=i/rate,noise=((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*2-1
   let v=0;prev=.89*prev+.11*noise
   switch(b.sound){
    case '轻点':v=(Math.sin(t*6812)*.43+noise*.37)*Math.exp(-118*t);break
    case '掠过':v=prev*Math.sin(Math.min(1,t/.38)*Math.PI)**2;break
    case '弹出':v=Math.sin(6.283*(364*t+1730*t*t))*Math.exp(-25*t)*.5;break
    case '划线':v=noise*.26*Math.sin(253*t)**2*Math.exp(-9*t);break
    case '盖章':v=(Math.sin(t*580)+noise*.7)*.62*Math.exp(-31*t);break
    case '翻页':v=(noise*.17+prev)*Math.sin(17*t)**2*Math.exp(-8*t);break
    case '故障':v=Math.sin(t*(i%370<180?1356:2410))*.3*(i%1600<880)*Math.exp(-13*t)
   }
   if(start+i<N&&start+i>=0)for(const a of tracks)a[start+i]+=v*gain
  }
 }
 for(let a of tracks)for(let i=0;i<N;i++)a[i]=clamp(a[i],-.87,.87)*Math.min(1,(N-i)/960)
 return tracks
}
function wave(ch){
 let n=ch[0].length,b=new ArrayBuffer(n*4+44),d=new DataView(b)
 function string(i,v){for(let c of v)d.setUint8(i++,c.charCodeAt(0))}
 string(0,'RIFF');d.setUint32(4,n*4+36,true);string(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,48000,true);d.setUint32(28,192000,true);d.setUint16(32,4,true);d.setUint16(34,16,true);string(36,'data');d.setUint32(40,n*4,true)
 for(let i=0;i<n;i++)for(let c=0;c<2;c++)d.setInt16(44+4*i+2*c,Math.round(ch[c][i]*32767),true)
 return b
}
