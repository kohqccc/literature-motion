export function bindExports({ $, E, cv, button, copyState, modal, notice, saveLocal, render, read, busy, assets }) {
let s,d,res,scene,frame
function download(blob,suffix){
 let a=E('a'),url=URL.createObjectURL(blob);a.href=url
 a.download=(s.titleName.trim()||d.name).replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,64)+suffix
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000)
}
$('save').onclick=()=>{({s,d}=read());if(s){download(new Blob([JSON.stringify(s)],{type:'application/json'}),'.json');saveLocal(s)}}
function offline(settings){
 const canvas=document.querySelector('canvas'),btn=document.querySelector('button')
 loadMedia(settings).then(res=>{
  if(res.font)document.fonts.add(res.font)
  const scene=createScene(canvas,settings,res),length=total(settings)
  let start=performance.now(),n=-1,ac,sound
  function tick(now){
   const f=Math.floor((now-start)*.03)%length
   if(n!==f){n=f;seekClips(settings,res,n,false);scene.draw(n)}
   requestAnimationFrame(tick)
  }
  btn.onclick=()=>{
   if(sound){sound.stop();sound=null;btn.textContent='开声音';return}
   ac??=new AudioContext();ac.resume()
   let raw=makeSound(settings,res),buf=ac.createBuffer(2,raw[0].length,48000)
   raw.forEach((v,i)=>buf.copyToChannel(v,i))
   sound=ac.createBufferSource();sound.loop=true;sound.buffer=buf;sound.connect(ac.destination);sound.start();start=performance.now()
   btn.textContent='关声音'
  }
  requestAnimationFrame(tick)
 }).catch(()=>btn.textContent='素材读取失败')
}
async function pack(){
 const a=copyState(s)
 async function get(path){const r=await fetch(new URL(path,assets));if(!r.ok)throw Error('资源加载失败，请联网后重试');return r}
 for(let [k,[,src]] of Object.entries(slotsOf(d)))if(src&&!a.media[k])a.media[k]=await asURL(await(await get('./art/'+src+'.webp')).blob())
 const code=await Promise.all(['catalog','agent','tracks','scenes','draw','media'].map(async name=>(await get('./'+name+'.js?v=ag1')).text()))
 const body='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>动效预览</title><style>body{margin:0;background:'+(s.transparent?'transparent':'#111')+';display:grid;place-items:center;height:100dvh}canvas{width:min(100vw,'+(d.agent?75:56.25)+'dvh);height:auto}button{position:fixed;bottom:10px;right:10px;color:white;background:#161616a0;border:0;padding:8px;opacity:.6}</style><canvas width="1080" height="'+(d.height||1920)+'" ></canvas><button>开声音</button><script>'+code.join('\n;\n')+'\n;('+offline.toString()+')('+JSON.stringify(a).replaceAll('<','\\u003c')+')</script></html>'
 return new Blob([body],{type:'text/html;charset=utf-8'})
}
// Measure the encoder's startup delay on this browser with a separate impulse.
async function encoderDelay(cfg){
 let enc,dec,err,pos=0,peak=0,where=0
 const error=e=>{err=e}
 try{
  dec=new AudioDecoder({error,output:data=>{
   const samples=new Float32Array(data.numberOfFrames)
   data.copyTo(samples,{planeIndex:0,format:'f32-planar'})
   for(let x of samples){if(Math.abs(x)>peak){where=pos;peak=Math.abs(x)}pos++}
   data.close()
  }})
  enc=new AudioEncoder({error,output:(c,m)=>{
   if(m.decoderConfig)dec.configure(m.decoderConfig)
   dec.decode(c)
  }})
  enc.configure(cfg)
  let a=new Float32Array(16384);a[1024]=a[9216]=.8
  let src=new AudioData({format:'f32-planar',numberOfChannels:2,sampleRate:48000,numberOfFrames:8192,timestamp:0,data:a})
  enc.encode(src);src.close();await enc.flush();await dec.flush()
  if(err||!peak||where<1024||where>8192)throw Error('无法测量音频延迟，请导出 WAV')
  return where-1024
 }finally{for(let e of [enc,dec])if(e&&e.state!=='closed')e.close()}
}
async function movie(audio,check){
 await ensureMuxer()
 const base={width:1080,height:d.height||1920,codec:'avc1.64002a',avc:{format:'avc'},bitrate:24000000,framerate:30}
 if(!window.VideoEncoder||!window.Mp4Muxer||!(await VideoEncoder.isConfigSupported(base)).supported)throw Error('此浏览器无法导出 H.264，请用桌面版 Chrome 打开网站。')
 const cfg={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000}
 if(audio&&(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(cfg)).supported))throw Error('此浏览器不支持 AAC。可分别导出静音 MP4 和 WAV。')
 const target=new Mp4Muxer.ArrayBufferTarget(),mux=new Mp4Muxer.Muxer({
  target,video:{codec:'avc',width:1080,height:d.height||1920,frameRate:30},fastStart:'in-memory',firstTimestampBehavior:'offset',
  ...(audio?{audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}}:{})
 })
 const canvas=E('canvas');canvas.width=1080;canvas.height=d.height||1920
 const sc=createScene(canvas,s,res),N=total(s),wait=()=>new Promise(r=>setTimeout(r,5))
 let err,ve,ae
 const error=e=>{err=e}
 try{
  ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error});ve.configure(base)
  if(audio){
   let delay=await encoderDelay(cfg),skip=Math.ceil(delay/1024),pad=skip*1024-delay,idx=-skip,meta
   ae=new AudioEncoder({output:(c,m)=>{
    if(m.decoderConfig)meta=m
    let start=idx++*1024
    if(start<0||start>=N*1600)return
    let bytes=new Uint8Array(c.byteLength);c.copyTo(bytes)
    const ts=samples=>Math.round(1e6*samples/48000)
    mux.addAudioChunkRaw(bytes,c.type,ts(start),ts(Math.min(start+1024,N*1600))-ts(start),meta)
    meta=undefined
   },error});ae.configure(cfg)
   let [l,r]=makeSound(s,res).map(ch=>{let v=new Float32Array(ch.length+pad);v.set(ch,pad);return v})
   for(let i=0;i<l.length;i+=1024){
    if(err)throw err
    let len=Math.min(l.length-i,1024),data=new Float32Array(len*2)
    data.set(l.subarray(i,i+len));data.set(r.subarray(i,i+len),len)
    let ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:len,numberOfChannels:2,timestamp:Math.round(i*1e6/48000),data})
    ae.encode(ad);ad.close()
    while(ae.encodeQueueSize>20&&!err){check(0);await wait()}
   }
   await ae.flush()
  }
  for(let i=0;i<N;i++){
   check(i/N)
   if(err)throw err
   await seekClips(s,res,i,true);sc.draw(i)
   let t=Math.round(i*1e6/30),vf=new VideoFrame(canvas,{timestamp:t,duration:Math.round((i+1)*1e6/30)-t})
   ve.encode(vf,{keyFrame:i%60===0});vf.close()
   while(ve.encodeQueueSize>5&&!err)await wait()
   if(i%6===0)await wait()
  }
  await ve.flush();if(err)throw err
  mux.finalize();return new Blob([target.buffer],{type:'video/mp4'})
 }finally{for(let e of [ve,ae])if(e&&e.state!=='closed')e.close()}
}
$('export').onclick=()=>{
 if(read().exporting)return
 ;({s,d,res,scene,frame}=read())
 if(!s)return
 const box=modal('导出动效')
 box.append(E('p','1080 × '+(d.height||1920)+'　·　30 fps　·　'+(total(s)/30).toFixed(2)+' 秒。音频会按音效页设置导出，与试听开关无关。'))
 function option(name,note,ext,run){
  let b=button(name,async()=>{
   let owner=s,progress=E('progress'),label=E('p','正在准备…')
   box.replaceChildren(label,progress);busy(true)
   function check(v){
    if(owner!==read().s||!$('dialog').open)throw Error('已取消')
    progress.value=v;label.textContent='正在导出　'+Math.round(v*100)+'%　·　关闭可取消'
   }
   try{
    if(!['.wav','.html'].includes(ext)&&!await fullMedia(res))throw Error('原图未加载完成。请联网后重试，或换成本机素材。')
    check(0)
    let data=await run(check);check(1)
    if(!data)throw Error('生成失败，请重新导出。')
    if(data!==true)download(data,ext);$('dialog').close();notice('已生成 '+name+'，请查看浏览器下载。')
   }catch(e){if($('dialog').open)box.replaceChildren(E('p','导出失败　'+e.message),button('返回导出选项',()=>{ $('export').click() }))}
   finally{busy(false);render()}
  },'option')
  b.append(E('small',note));box.append(b)
 }
 option('带声音 MP4','H.264 + AAC　·　透明区域会变黑','.mp4',fn=>movie(true,fn))
 option('静音 MP4','H.264　·　透明区域会变黑','-静音.mp4',fn=>movie(false,fn))
 option('音轨 WAV','48 kHz 立体声　·　音效和自选音轨混合','.wav',()=>new Blob([wave(makeSound(s,res))],{type:'audio/wav'}))
 option('当前帧 PNG','第 '+frame+' 帧　·　在素材页可选透明背景','-F'+frame+'.png',async()=>{await seekClips(s,res,frame,true);scene.draw(frame);return new Promise(r=>cv.toBlob(r,'image/png'))})
 option('透明 PNG 序列 ZIP','自动移除背景　·　按 30 fps 导入剪辑软件　·　文件较大','-透明序列.zip',sequence)
 option('离线播放 HTML','内嵌所选素材和字体　·　可离线循环播放','.html',pack)
}
// Stored ZIP entries, one per PNG. Stream to disk when the picker API is available.
async function sequence(check){
 let dest,blocks=[],directory=[],offset=0
 const path=(s.titleName.trim()||d.name).replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,64)+'-透明序列.zip'
 const N=total(s),canvas=E('canvas')
 canvas.width=1080;canvas.height=d.height||1920
 const sc=createScene(canvas,{...s,transparent:true},res)
 const table=Array.from({length:256},(_,k)=>{
  for(let j=0;j<8;j++)k=k&1?0xedb88320^(k>>>1):k>>>1
  return k
 })
 function record(...fields){
  const bytes=new Uint8Array(fields.reduce((n,a)=>n+(Array.isArray(a)?4:2),0))
  const view=new DataView(bytes.buffer)
  let p=0
  for(let a of fields){
   if(Array.isArray(a)){view.setUint32(p,a[0],true);p+=4}
   else{view.setUint16(p,a,true);p+=2}
  }
  return bytes
 }
 async function write(bytes){
  offset+=bytes.length
  if(offset>=4294967295)throw Error('超过 ZIP 容量，请缩短动画。')
  if(dest)await dest.write(bytes)
  else blocks.push(bytes)
 }
 try{
  if(window.showSaveFilePicker){
   const handle=await window.showSaveFilePicker({suggestedName:path,types:[{description:'PNG 序列',accept:{'application/zip':['.zip']}}]})
   dest=await handle.createWritable()
  }
  for(let i=0;i<N;i++){
   check(i/N)
   await seekClips(s,res,i,true);sc.draw(i)
   let blob=await new Promise(r=>canvas.toBlob(r,'image/png'))
   let buf=new Uint8Array(await blob.arrayBuffer()),crc=-1
   for(let j=0;j<buf.length;j++)crc=(crc>>>8)^table[(crc^buf[j])&255]
   const name=new TextEncoder().encode('motion_'+String(i).padStart(5,'0')+'.png')
   const common=[20,0,0,0,33,[~crc],[buf.length],[buf.length],name.length,0]
   directory.push(record([0x02014b50],20,...common,0,0,0,[0],[offset]),name)
   await write(record([0x04034b50],...common));await write(name);await write(buf)
  }
  check(1)
  let start=offset
  for(let v of directory)await write(v)
  await write(record([0x06054b50],0,0,N,N,[offset-start],[start],0))
  if(dest){await dest.close();return true}
  return new Blob(blocks,{type:'application/zip'})
 }catch(e){if(dest)await dest.abort().catch(()=>{});throw e}
}

}
