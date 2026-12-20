'use strict';
const ids=Object.keys(library).sort(), clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,
smooth=t=>clamp(t)**2*(3-2*clamp(t)),out=t=>1-(1-clamp(t))**3, total=s=>s.beats.reduce((n,v)=>n+v.len,0),
startOf=(s,k)=>s.beats.slice(0,k).reduce((n,v)=>n+v.len,0);
function timeline(s,n){
 let base=0,d=library[s.id]
 for(let [i,b] of s.beats.entries()){
  if(n<base+b.len||i===s.beats.length-1){
   let t=clamp((n-base)/b.len)
   t=s.ease==='平滑'?smooth(t):s.ease==='先快后慢'?out(t):s.ease==='先慢后快'?t*t:t
   return mix(b.start,s.beats[i+1]?.start??d.frames,t)
  }
  base+=b.len
 }
}
function sample(arr,f){return arr[clamp(Math.round(f),0,arr.length-1)]}
function key(f,xx,yy){let j=1;while(j<xx.length-1&&xx[j]<f)j++;return mix(yy[j-1],yy[j],clamp((f-xx[j-1])/(xx[j]-xx[j-1])))}
function cueFrames(s,count){
 const frames=s.cues.trim().split(/[，,、\s]+/).map(Number)
 return s.cues.trim()&&frames.length===count&&frames.every((v,i)=>Number.isInteger(v)&&v>=0&&v<total(s)&&(!i||v>frames[i-1]))?frames:null
}
function caption(s,n){
 let a=s.subs.split('\n').map(t=>s.clean?t.replace(/[\p{P}…·～]/gu,''):t).map(t=>t.trim()).filter(Boolean)
 const starts=cueFrames(s,a.length)
 return a[starts?starts.filter(v=>v<=n).length-1:Math.floor(n*a.length/total(s))]||''
}
function createScene(cv,s,res={}){
 let d=library[s.id],c=cv.getContext('2d',{willReadFrequently:true}),W=1080,H=d.height||1920,pi=Math.PI,tau=2*pi;
 const hold=fn=>{c.save();fn();c.restore()},at=(x,y,z,fn,angle=0)=>hold(()=>{c.translate(x,y);c.scale(z,z);c.rotate(angle);fn()}),
 alpha=(a,fn)=>{if(a>0)hold(()=>{c.globalAlpha*=clamp(a);fn()})};
 let f,n,A,B,C,face,particles,srcCache=''
 const p=(t,len)=>clamp((f-t)/len),e=(t,l)=>out(p(t,l)),q=(t,l)=>smooth(p(t,l));
 const line=(x,y,X,Y,color,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(color,w)}
 function stroke(col,w=2){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function fill(col){c.fillStyle=col;c.fill()}
 function box(x,y,w,h,r,col,border,lw=1.5){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,r);if(col)fill(col);if(border)stroke(border,lw)}
 function clip(x,y,w,h,fn,r=0){if(w>0&&h>0)hold(()=>{box(x,y,w,h,r);c.clip();fn()})}
 function circle(x,y,r,col,outline=0,a=0,b=tau){if(r<=0||b<=a)return;c.beginPath();c.arc(x,y,r,a,b);outline?stroke(col,outline):fill(col)}
 function grad(x,y,X,Y,...cols){const g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,0,g)}
 function shade(b=24,y=7,color='#0008'){c.shadowColor=color;c.shadowBlur=b*cv.width/W;c.shadowOffsetY=y*cv.width/W}
 function text(str,x,y,size,col=C,max=744,align='center',bold=s.weight,font=face){
  if(str==null||str==='')return
  hold(()=>{c.font=bold+' '+size*s.fontScale/100+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(str),x,y,Math.max(1,max))})
 }
 function image(k,x,y,w,h){
  const img=res[k],l=s.layout[k];if(!img||!l||l.hide)return false
  let iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;if(!iw||!ih)return false
  const scale=(l.fit==='完整'?Math.min:Math.max)(w/iw,h/ih)*l.z/100
  clip(x,y,w,h,()=>alpha(l.opacity/100,()=>{c.translate(x+(w-iw*scale)*l.x/100+iw*scale/2,y+(h-ih*scale)*l.y/100+ih*scale/2);c.rotate(l.rotate*pi/180);c.drawImage(img,-iw*scale/2,-ih*scale/2,iw*scale,ih*scale)}))
  return true
 }
 // Paint a panel once and project narrow strips. Media and glyphs share the same plane.
 let plane
 function project(w,h,tilt,vertical,paint){
  const dest=c,k=cv.width/W
  plane??=document.createElement('canvas')
  if(plane.width!==Math.ceil(w*k)||plane.height!==Math.ceil(h*k)){
   plane.width=Math.ceil(w*k);plane.height=Math.ceil(h*k)
  }
  c=plane.getContext('2d')
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2)
  try{paint()}finally{c=dest}
  const length=vertical?h:w,N=Math.ceil(length*k/4)
  for(let i=0;i<N;i++){
   const off=4*i/k,size=Math.min(4/k,length-off),z=1+(i/N-.5)*tilt
   if(vertical)c.drawImage(plane,0,off*k,w*k,size*k,-w*z/2,off-h/2,w*z,size)
   else c.drawImage(plane,off*k,0,size*k,h*k,off-w/2,-h*z/2,size,h*z)
  }
 }
 function bars(){
  const m=Math.max(s.limit,s.a,s.b,0),min=Math.min(s.a,s.b,0),range=m-min||1,baseline=912+min/range*408
  text(s.title,480,344,53);text(s.note,480,421,30,B,725,'center',500)
  if(s.ticks)for(let j=0;j<=s.ticks;j++)line(108,504+j*408/s.ticks,108+744*e(0,16),504+j*408/s.ticks,C+'26',1.5)
  line(106,baseline,106+748*e(0,16),baseline,C+'96',2)
  ;[s.a,s.b].forEach((v,i)=>{
   const t=i!==Number(s.swap)?67:20,h=v/range*408*q(t,21),x=288+i*384,col=i?A:B
   alpha(e(t,6),()=>{
    box(x-s.barW/2,Math.min(baseline,baseline-h),s.barW,Math.max(.3,Math.abs(h)),1,grad(x,baseline-h,x,baseline,col,col+'ca'))
    text((s.count?+(v*q(t,21)).toFixed(Number.isInteger(v)?0:1):v).toLocaleString('en-US')+(i?s.unit2:s.unit1),x,baseline-h-(v<0?-35:33),45,col,345)
    text(i?s.right:s.left,x,1000,38,C,342)
   })
  })
 }
 function peak(){
  const heights=[523,301,221,182,160,145,134,126,119,114,110,106,104,101,99,97,96,95,93,93,91,91,90,90,89,89,89,89,89,88]
  const t=p(12,57),z=1+(key(t*29,heights.map((_,i)=>i),heights)-88)/435*(s.zoom-1)
  let v=mix(s.from,s.to,t),a=v.toFixed(s.digits)
  if(s.comma)a=v.toLocaleString('en-US',{minimumFractionDigits:s.digits,maximumFractionDigits:s.digits})
  if(s.pad&&a.length===1)a='0'+a
  glow(480,630,600,A+'21')
  alpha(f<12?1:1-clamp((z-1.04)*2.6),()=>text(s.title,480,390,48))
  if(f>=12)at(480,645,z,()=>{
   const numFont='Arial, sans-serif';c.font='900 '+s.size*s.fontScale/100+'px '+numFont
   let w=Math.min(475,c.measureText(a).width)
   text(a,0,0,s.size,A,475,'center',900,numFont)
   alpha(e(68,6),()=>{text(s.pre,-w/2-15,5,78,B,100,'right');text(s.unit,w/2+16,49,53,B,110,'left')})
  })
  alpha(e(28,10),()=>text(s.note,480,899,42))
 }
 function ink(){
  if(s.grid)alpha(e(0,17),()=>{for(let x of [161,798])line(x+7-11*e(0,19),265,x-5,1050,C+'50',1);for(let y of [365,940])line(45,y,982*e(0,19),y,C+'46',1)})
  if(f<98||!s.split)alpha(s.split?1-p(92,6):1,()=>{
   alpha(e(6,12),()=>{text(s.title,480,430,36,C+'aa');text(s.hint,242,873,35,C+'ac',245)})
   if(f<49)return
   const has=res.mask&&!s.layout.mask.hide
   let sig=JSON.stringify([s.word,s.size,s.dust,s.fontScale,s.weight,face,C,s.layout.mask,has?res.mask.src.slice(-80):''])
   if(sig!==srcCache){
    srcCache=sig;particles=[]
    let temp=document.createElement('canvas');temp.width=740;temp.height=310;let t=temp.getContext('2d',{willReadFrequently:true})
    if(has){const l=s.layout.mask,im=res.mask,scale=(l.fit==='铺满'?Math.max:Math.min)(740/im.width,310/im.height)*l.z/100;t.save();t.translate((740-im.width*scale)*l.x/100+im.width*scale/2,(310-im.height*scale)*l.y/100+im.height*scale/2);t.rotate(l.rotate*pi/180);t.drawImage(im,-im.width*scale/2,-im.height*scale/2,im.width*scale,im.height*scale);t.restore()}
    else{t.font=s.weight+' '+s.size*s.fontScale/100+'px '+face;t.textAlign='center';t.textBaseline='middle';t.fillStyle=C;t.fillText(s.word,370,155,700)}
    let buf=t.getImageData(0,0,740,310).data,points=[]
    for(let j=3;j<buf.length;j+=4)if(buf[j]>100)points.push((j-3)/4)
    let seed=321,R=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
    if(points.length)for(let i=0;i<s.dust;i++){let v=points[Math.floor(R()*points.length)];particles.push([v%740+110,Math.floor(v/740)+500,(R()-.5)*870,(R()-.5)*630,R()*.33,1+R()*3])}
   }
   alpha(e(49,9)*(1-p(71,7)),()=>{c.fillStyle=B;for(let [x,y,u,v,j,r] of particles){let k=(1-clamp((p(52,23)-j)/(1-j)))**2;c.fillRect(x+u*k,y+v*k,r,r)}})
   alpha(q(58,19),()=>{shade(17,0,B+'70');if(!has)text(s.word,480,655,s.size,C,700);else image('mask',110,500,740,310)})
  })
  else alpha(e(98,12)*(1-p(198,10)),()=>{
   text(s.rel,480,414,39,C);text(s.left,224,651,118,C,220)
   for(let j=0;j<s.lines;j++){let u=s.lines===1?0:j/(s.lines-1)-.5;hold(()=>{c.setLineDash([530*e(111+Math.abs(u)*15,19)+.01,650]);c.beginPath();c.moveTo(346,650);c.bezierCurveTo(471,650,425,650+s.spread*u,565,650+s.spread*u);stroke(B+'a1',1.9)})}
   alpha(q(118,27),()=>{text(s.right,710,656,133,A,258);text(s.unit,710,803,39,C,240)})
  })
 }
 function evidence(){
  const v=q(80,32),second=v>=.5,hl=second?q(110,13)*(1-p(163,7)):q(41,12)*(1-p(78,6))
  alpha(e(0,9)*(1-p(222,10)),()=>{
   alpha(1-p(79,8),()=>{text(s.one,480,428,119,A);text(s.label1,480,545,38)})
   alpha(e(94,12),()=>{text(s.two,480,450-23*e(94,12),119,A);text(s.label2,480,544,38)})
   clip(0,611,1080,335,()=>{
    box(0,611,1080,335,0,s.paper)
    let w,start
    if(res.page&&!s.layout.page.hide){
     let im=res.page,l=s.layout.page,iw=1080*s.zoom*l.z/100,ih=iw*im.height/im.width
     start=mix(174,425,v);w=iw*(second?s.w2:s.w1)/100
     start=Math.min(start,868-Math.min(740,w))
     alpha(l.opacity/100,()=>c.drawImage(im,start-iw*mix(s.x1,s.x2,v)/100,774-ih*mix(s.y1,s.y2,v)/100,iw,ih))
    }else{
     let parts=[s.intro,s.hi1,s.bridge,s.hi2,s.tail]
     c.font='500 '+s.fontSize*s.fontScale/100+'px '+face
     let widths=parts.map((t,i)=>Math.min(i%2?682:1200,c.measureText(t).width)),gap=12
     let left=Math.min(171,855-widths[1]),right=Math.min(426,855-widths[3])
     let x=mix(left-widths[0]-gap,right-widths[0]-widths[1]-widths[2]-3*gap,v)
     for(let i=0;i<5;i++){if(i===(second?3:1)){start=x;w=widths[i]}text(parts[i],x,774,s.fontSize,s.ink,widths[i],'left',500);x+=widths[i]+gap}
     for(let y of [654,689,862,897])for(let j=0;j<16;j++)box(-145-v*110+j*103,y,62+(j*y)%33,7,3,s.ink+'21')
    }
    hold(()=>{c.globalCompositeOperation='multiply';box(start,774-s.band/2,w*hl,s.band,3,B+'d7')})
   })
   text(s.source,480,1005,26,C+'b5')
  })
 }
 function steps(){
  const names=s.items.split('\n').map(t=>t.trim()).filter(Boolean).slice(0,6),num=names.length||1
  const slide=s.show?q(42,11):0,cy=655+s.drop*slide,width=744/num,h=s.barH
  let knots=names.map((a,i)=>num===3?[20,49,79][i]:num===1?47:mix(20,79,i/(num-1)))
  let front=key(f,[0,...knots,96],[108,...knots.map((_,i)=>108+(i+.89)*width),863])
  if(slide)alpha(slide,()=>{let y=cy-440;if(!image('demoPic',110,y,740,355)){box(110,y,740,355,24,'#fcf9f0');text(s.demo,480,y+92,48,'#242428',680);text(s.detail,480,y+174,33,'#565861',673);names.forEach((a,i)=>box(151+i*662/num,y+252,644/num-12,22,11,[A,s.mid,B][i%3]))}})
  let wave=grad(108,0,852,0,A,s.mid,B)
  names.forEach((name,i)=>{
   let x=108+i*width,y=cy-h/2,k=p(knots[i],5)
   box(x+2,y,width-4,h,h/2,'#474341','#ffffff45')
   hold(()=>{shade(22,0,[A,s.mid,B][i%3]+'94')
    clip(108,cy-h,front-108,h*2,()=>{
     box(x+2,y,width-4,h,h/2,wave,'#fff8',2)
     if(i)box(x-14,cy-12,29,24,6,wave)
     clip(x+2,y,width-4,h,()=>{box(x,y,width,h,0,grad(0,y,0,y+h,'#fff9','#ffffff00','#fff3'));box(front-42,y,85,h,0,grad(front-42,0,front+43,0,'#fff0','#fffe','#fff0'))},h/2)
    })
   })
   let xx=x+width/2
   alpha(s.check?1-k:1,()=>text(name,xx,cy,35,front>xx?'#171714':C,width-29))
   if(s.check)alpha(k,()=>{line(xx-14,cy,xx-5,cy+10,'#222',6);line(xx-5,cy+10,xx+15,cy-11,'#222',6)})
  })
  if(s.pointer)alpha(e(1,4)*(1-p(88,9)),()=>at(front,cy+10*Math.cos(.2*f),1,()=>{shade();c.beginPath();c.moveTo(0,0);c.lineTo(0,41);c.lineTo(12,30);c.lineTo(29,27);c.closePath();fill('#fff');stroke('#151515',2)},-.2))
 }
 function chat(){
  let u=key(f,[0,55,76,114,138,156,160],[39,97,121,169,214,238,246])
  let [yb,wt,wb,xc]=sample(tracks.chat,u-39),k=s.tilt/100
  let base=770+(yb-454)*.94*k,w=mix(740,wb*.925,k),cx=480+(xc-640)*k,sl=(wb-wt)/yb*k
  let L=y=>w/(740+sl*y),Y=y=>base-y*L(y)
  function band(y,fn){at(cx-370*L(y),Y(y),L(y),fn)}
  hold(()=>{
   shade(31,0,A+'80');c.beginPath();c.moveTo(cx-w/2+sl*base/2,-20)
   c.lineTo(cx-w/2,base-39);c.quadraticCurveTo(cx-w/2,base,cx-w/2+39,base)
   c.lineTo(cx+w/2-39,base);c.quadraticCurveTo(cx+w/2,base,cx+w/2,base-39);c.lineTo(cx+w/2-sl*base/2,-20)
   fill(s.panel);stroke(grad(cx-w/2,0,cx+w/2,0,A,s.panel,B),3)
  })
  let a=p(57,18),b=s.again?p(139,16):0,r=q(75,22),r2=s.again?q(137,19):0
  function bubble(str,y,show){
   if(!str||!show)return
   band(y,()=>{c.font=s.weight+' '+s.fontSize*s.fontScale/100+'px '+face;let bw=Math.min(678,c.measureText(str).width+51)
    clip(716-bw*out(show),-49,bw,100,()=>{box(716-bw,-44,bw,88,18,s.bubble);text(str,716-bw/2,0,s.fontSize,s.ink,bw-30)})
   })
  }
  bubble(s.ask,181+r*137+r2*112,a)
  if(f>77)band(181+r2*112,()=>clip(34,-40,667*p(77,35),84,()=>text(s.reply,42,0,s.fontSize,s.ink,643,'left',500)))
  bubble(s.again,181,b)
  band(71,()=>{
   box(22,-42,696,84,42,'#bcbcbc77','#21212130');circle(679,0,28,'#555');text('↑',679,0,32,'#fff',34)
   let follow=f>113,txt=follow?s.again:s.ask,progress=follow?p(115,21):p(2,52),sender=follow?b:a,edge=720-sender*740
   let val=Array.from(txt).slice(0,Math.floor(progress*Array.from(txt).length)).join('')
   clip(48,-40,edge-48,80,()=>{text(val,52,0,s.fontSize,s.ink,560,'left');if(s.caret&&progress>0&&progress<1&&Math.floor(f/6)%2===0){c.font=s.weight+' '+s.fontSize*s.fontScale/100+'px '+face;box(57+Math.min(c.measureText(val).width,560),-21,3,42,0,s.ink)}})
   if(s.wipe&&sender>0&&sender<1)clip(22,-42,696,84,()=>{const tint=follow?B:A;box(edge-90,-42,180,84,0,grad(edge-90,0,edge+90,0,tint+'00',tint,tint+'00'))},42)
  })
  alpha(e(130,10),()=>text(s.result,480,963,53,B))
 }
 function tree(){
  let t=key(f,[0,25,48,81,103,134,154,180,207,237,253,287,313],[648,654,669,693,706,737,755,771,795,811,820,848,866])
  const pose=rows=>rows[0].slice(1).map((_,j)=>key(t,rows.map(a=>a[0]),rows.map(a=>a[j+1])))
  let [x,y,w]=pose(tracks.positions)
  const Y=v=>705+(v-270)*1.15
  y=Y(y);x+=clamp((195-x)/45)*18;w*=1.08*mix(1,s.pull/2.45,q(253,35))
  function photo(k,xx,yy,ww,hh,a){
   if(s.layout[k].hide)return
   at(xx,yy,1,()=>{
    hold(()=>{shade();box(-ww/2,-hh/2,ww,hh,1,s.mat)})
    let m=ww*.044;image(k,-ww/2+m,-hh/2+m,ww-2*m,hh-2*m)
    if(k==='pic1'&&s.trend.trim()){
     let vals=s.trend.split(/[，,\s]+/).map(Number).filter(Number.isFinite).slice(0,40)
     let lo=Math.min(...vals),hi=Math.max(...vals)
     if(vals.length>1)clip(-ww*.46,-hh*.46,ww*.92*q(54,26),hh*.92,()=>{
      let pts=vals.map((v,i)=>[(i/(vals.length-1)-.5)*ww*.74,hh*(.24-.5*(v-lo)/(hi-lo||1))])
      shade(2,1);c.beginPath();for(let [u,v]of pts)c.lineTo(u,v);stroke(B,3.7);for(let [u,v]of pts)circle(u,v,3.8,B)
     })
    }
   },a*pi/180)
  }
  glow(757-(x-160)*.3,500,695,A+'23')
  for(let i=0;i<100;i++)circle((i*417.35+f*.09)%1080,((i*249.38-f*.09*(i%7)+3000)%1300),i%2+1,B+'32')
  if(s.glass)at(x,y,w/200,()=>{
   box(-124,-216,248,328,[73,73,18,18],grad(-124,0,124,0,'#ffe7bd65','#ffe6cc0a','#ffffff36','#ffffff08','#fff9ee54'),'#fff8',2)
   box(-98,-175,23,93,12,'#fffcdb45');c.beginPath();c.ellipse(0,110,131,23,0,0,tau);fill('#17161699');stroke('#ffffff80',2)
  })
  for(let j=0;j<s.count;j++){
   let k='pic'+(j+1);if(s.layout[k].hide)continue
   let [u,v,bw,ang]=pose(tracks.branches[j]),h=bw*[.94,.73,.51][j]
   let r=clamp((t-[658,688,749][j])/[10,17,22][j]),a=out((t-[667,704,770][j])/6)
   if(r<=0)continue
   let sx=x+w*.46,sy=y-3;v=Y(v)
   hold(()=>{if(j===2&&s.dash)c.setLineDash([7,6]);shade(7,0,A+'9f');line(sx,sy,mix(sx,u-bw*.48,r),mix(sy,v,r),A,s.wire)})
   alpha(a,()=>photo(k,u,v,bw,h,ang))
   alpha(out((t-[689,727,784][j])/10)*(1-clamp((t-820)/6)),()=>{shade();text(s['item'+(j+1)],clamp(u,189,780),v+(j===1?1:-1)*(h/2+32),34,A,172)})
  }
  photo('main',x,y,w,w*1.07,0)
  if(!s.layout.main.hide){
   let sw=q(272,12);at(x,y+w*.46,1,()=>{
    if(s.title||s.result)box(-w*.445,-w*.115,w*.89,w*.23,4,'#1a1614f1')
    alpha(1-sw,()=>text(s.title,0,0,w*.163,C,w*.83));alpha(sw,()=>text(s.result,0,0,w*.163,A,w*.83))
   },-.024)
  }
 }
 function pie(){
  const p0=tracks.pie,idx=clamp(Math.round(f-86),0,p0.length-1),prog=f<86?0:f>=118?1:clamp(1-Math.min(...p0.slice(0,idx+1))/p0[0])
  let a=mix(s.from,s.pct,prog),ang=s.angle*pi/180,r=s.radius,h=s.hole*r/100
  const digits=v=>Number(v.toFixed(1))+'%'
  text(s.title,480,339,46);text(s.source,480,1021,25,C+'ab')
  at(480,680,1,()=>{
   c.scale(1,s.flat/100)
   function wedge(start,len,col){
    if(len<=0)return
    c.beginPath();c.arc(0,0,r,start,start+len)
    if(h>0)c.arc(0,0,h,start+len,start,true);else c.lineTo(0,0)
    c.closePath();fill(col)
   }
   hold(()=>{shade(29,18);wedge(0,tau,B)})
   wedge(ang-(s.clockwise?0:a*tau/100),a*tau/100,grad(0,-r,0,r,A,A+'cc'))
  })
  function leader(val,x,y,dir,end){
   let phi=ang+(s.clockwise?1:-1)*val*pi/50,rr=(r+h)*.5,xx=480+Math.cos(phi)*rr,yy=680+Math.sin(phi)*rr*s.flat/100
   hold(()=>{shade(6,1);circle(xx,yy,5,C);line(xx,yy,x,y,C,2);line(x,y,end,y,C,2)})
  }
  alpha(e(60,16),()=>{if(a>0)leader(a/2,360,852,-1,120);if(a<100)leader((a+100)/2,676,481,1,849)})
  hold(()=>{shade(9,2);text(s.primary,244,892,32,C,260);text(s.other,744,444,31,C,210)
   if(s.counter||f>=118)alpha(s.counter?1:e(118,5),()=>{text(digits(a),s.hole>44?480:246,s.hole>44?680:775,s.hole>44?71:109,C,s.hole>44?h*1.6:290);text(digits(100-a),744,396,43,B,208)})
  })
 }
 function board(){
  let ref=key(f,[0,52,122,149,181,215],[10,62,96,123,147,157]),top=ref<14?224-(ref-10)*1.25:sample(tracks.board,ref)
  let y=318+(ref<62?clamp((top-85)/139)*s.travel:clamp((top-85)/65)*52)
  if(s.texture&&!s.transparent)alpha(q(122,27),()=>box(0,0,W,H,0,s.base))
  alpha(key(ref,[10,12,15,18,21,24,27,30],[.035,.17,.35,.56,.75,.9,.97,1]),()=>at(480,y,1+.03*q(141,74),()=>{
   hold(()=>{shade(35,23);box(-313,0,626,680,4,s.paper)})
   if(s.grid)for(let i=-17;i<19;i++){line(i*18,0,i*18,678,s.ink+'13',1);if(i>=-17)line(-312,(i+18)*18,312,(i+18)*18,s.ink+'13',1)}
   image('sheet',-313,0,626,680)
   image('illustration',-304,226,608,451)
   box(-337,-12,674,49,5,grad(0,-12,0,37,'#c9c5bf','#fbf7f0','#b4afa8'))
   for(let x of [-304,304])box(x-8,3,16,16,2,'#645f58')
   text(s.title,0,107,111,s.ink,558);text(s.topic,0,204,69,s.ink,550);text(s.caption,0,262,22,s.ink,528)
   for(let j of [0,1]){
    let keyName='tag'+(j+1),msg=j?s.right:s.left
    if(s.layout[keyName].hide||(!msg&&!res[keyName]))continue
    let t=f-(j?107:73),z=s.drop?f-(j?143:141):-1,dy=key(t,[0,4,8,12,16,19,22,26,30],[0,8,17,29,45,57,64,68,69])
    alpha(key(t,[0,2,5,8,13],[0,.16,.57,.83,1])*(1-smooth((z-10)/18)),()=>{
     at(j?159:-159,448+(j?-1:1)*s.gap/2-(69-dy)*(j?.47:1.03)+133*smooth(z/29),1,()=>{
      hold(()=>{shade(13,12);box(-148,-56,296,112,3,s.tag)})
      image(keyName,-148,-56,296,112)
      text(msg,0,0,45,A,272);line(-130,38,130,38,B+'70')
     },j?.023:-.022)
    })
   }
  }))
 }
 function switcher(){
  let u=key(f,[0,7,20,28,34,40,49,61,88],[14,32,60,83,101,116,146,163,218])
  let [x,y,X,Y]=sample(tracks.edge,u-14),z=(X-x)/910
  const m=(a,b)=>clamp((u-a)/(b-a))
  glow(480,700,620,A+'18')
  at(480,671+(y+Y-625)*.4,z,()=>{
   box(-375,-187,750,374,18,grad(0,-187,0,187,s.panel,'#0c0b0b'),'#ffffff44')
   for(let [xx,yy,col] of [[355,-170,A],[-355,170,B]])alpha(s.glow/100,()=>{
    let g=c.createRadialGradient(xx,yy,0,xx,yy,360);g.addColorStop(0,col);g.addColorStop(1,col+'00')
    for(let [blur,r] of [[30,5],[8,2]])hold(()=>{shade(blur,0,col);box(-375,-187,750,374,18,null,g,r)})
   })
   alpha(m(20,39),()=>text(s.title,0,-107,36,C,680))
   function row(msg,a,b,dx){
    alpha(a,()=>{text(s.verb,-277+dx,-8,34,A,119);text(msg,-126+dx,-8,45,C,153)})
    alpha(b,()=>{hold(()=>{c.setLineDash([5,4]);line(-28,-8,34,-8,C)});line(23,-16,34,-8,C);line(23,0,34,-8,C);text(s.output,196,-8,37,C,262)})
   }
   let first=m(29,37)*(1-m(85,98))
   row(s.one,first,first,-s.distance*m(85,98));row(s.two,m(102,117),m(145,160),s.distance*(1-m(102,117)))
   if(s.bar){box(-352,92,704,78,6,'#ffffff0e');let str=Array.from(s.rule)
    text(str.slice(0,Math.floor(m(17,59)*str.length)).join('')+(s.blink&&u<59?'▏':''),-12,130,33,C,515)
    box(292,106,47,47,3,C+'bd');text('▶',316,130,24,s.panel,32)}
  })
 }
 function office(){
  let a=1-q(161,18),z=1+(s.retreat-1)*(1-q(0,61))
  alpha(a,()=>{at(480,1030,z,()=>image('office',-308,-586,616,616))
   alpha(e(60,8),()=>text(s.a+' '+s.first,285,383,58,C,354))})
  alpha(e(121,8),()=>{text(s.name,689,383,42,C,120);text(s.result,807,383,67,A,101)})
  alpha(e(168,9),()=>text(s.title,293,382,48,C,376))
  function place(k,t,x,y,w,label,lx,ly){
   alpha(e(t,12),()=>{image(k,x-w/2,y-w/2+31*(1-e(t,12)),w,w);text(label,lx,ly,36,C,259)})
  }
  place('office',190,297,540,290,s.a+' '+s.first,620,518)
  place('server',242,578,725,283,s.b+' '+s.second,263,727)
  if(s.dots){
   let m=Math.floor(s.b*q(248,24)),step=Math.min(18,212/s.cols,153/Math.ceil(s.b/s.cols))
   for(let i=0;i<m;i++)circle(154+(i%s.cols)*step,779+Math.floor(i/s.cols)*step,step*.35,A)
  }
  place('box',291,728,928,212,s.boxText,480,984)
 }
 let buffer
 function end(){
  let j=sample(tracks.end,f)
  if(!buffer){buffer=document.createElement('canvas');buffer.width=1080;buffer.height=1220}
  const g=buffer.getContext('2d',{willReadFrequently:true})
  g.clearRect(0,0,1080,1220);g.lineWidth=1;g.lineDashOffset=0;g.shadowColor='transparent';g.lineJoin='round';g.lineCap='round'
  function label(str,x,y,h,col,limit){
   if(!str)return
   g.save();g.translate(x,y);g.transform(1,0,-.13,1,0,0);g.font=s.weight+' '+h*s.fontScale/100+'px '+face
   g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(str,0,0,limit);g.restore()
  }
  function border(x,y,w,h,col,dash=0){
   g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,9);g.strokeStyle=col;g.lineWidth=2
   if(dash){g.setLineDash([w+h,w+h]);g.lineDashOffset=(w+h)*dash;g.shadowBlur=12;g.shadowColor=col}
   g.stroke();g.setLineDash([]);g.shadowBlur=0
  }
  if(s.waves)for(let i=0;i<29;i++){let a=i/28;g.beginPath();g.moveTo(-120,735+90*a);g.bezierCurveTo(237,200+492*a,790,1135+127*Math.sin(j*.02+a),1203,331+182*a);g.strokeStyle=B+'36';g.stroke()}
  if(f<59){
   const y=461-527*smooth(f/59)
   g.beginPath();g.moveTo(480,y-97);g.lineTo(-80,y+790);g.lineTo(1040,y+790);g.fillStyle=B+'85';g.fill()
   label(s.title,480,y,69,A,690)
   for(let i=0;i<3;i++){
    let h=y+179+i*243;g.fillStyle=B+'55';g.fillRect(261,h-98,438,196)
    border(480,h,438,196,A)
    g.globalAlpha=e(3+i*5,9);label(s['level'+(i+1)],480,h,58,C,386);g.globalAlpha=1
   }
  }else{
   let a=q(118,22),pull=f>=181,z=pull?1+.056*(1-q(181,42)):s.zoom+.07*q(59,55)-.12*a
   g.save();g.translate(480,650+(pull?0:s.arc*Math.sin(pi*a)));g.scale(z,z)
   g.translate(-(pull?480:mix(213,747,a)),-645)
   for(let [x,y]of [[213,640],[747,640],[480,868]]){
    g.beginPath();g.moveTo(x,y);g.lineTo(x,522);g.lineTo(480,522);g.strokeStyle=B;g.lineWidth=2;g.stroke()
   }
   for(let [r,w] of [[138,2],[130,1],[119,7]]){
    g.beginPath();g.arc(480,493,r,w===7?j*.006:0,w===7?j*.006+4.9:tau);g.strokeStyle=A;g.lineWidth=w;g.stroke()
   }
   g.beginPath();g.arc(480,493,112,0,tau);g.fillStyle=s.base;g.fill()
   s.core.split('\n').slice(0,2).forEach((v,i)=>label(v,480,459+65*i,44,i?A:B,180))
   ;[s.left,s.right,s.end].forEach((v,i)=>{
    const x=[213,747,480][i],y=i===2?855:646
    g.fillStyle=s.base;g.fillRect(x-111,y-94,222,188);border(x,y,222,188,A)
    for(let dx of [-1,1]){g.fillStyle=A;g.fillRect(x+dx*111-(dx>0?36:0),y-96,36,6)}
    v.split('\n').slice(0,3).forEach((str,k)=>label(str,x,y-55+k*55,k===0?40:35,k===0?A:C,198))
    let t=p([76,145,188][i],28)
    if(s.streak&&t>0&&t<1)border(x,y+25,210,105,'#ffffff',2*t)
   });g.restore()
  }
  hold(()=>{if(f>=181&&f<188)c.filter='blur('+(s.blur*(1-p(181,7))*cv.width/1080)+'px)'
   if(f<5){c.globalAlpha*=1/7;for(let i=-3;i<=3;i++){let h=i*18*(1-e(0,5));c.drawImage(buffer,h,-h*.65)}}
   else if(f>=55&&f<64){
    for(let l=0;l<20;l++){let x=Math.sin((l+1)*(j+2)*33)*s.glitch*Math.sin(p(55,9)*pi)
     if(l%3===0)x=0;c.drawImage(buffer,0,l*61,1080,61,x,l*61,1080,61)}
   }else c.drawImage(buffer,0,0)
  })
 }
 const painters={'01':bars,'02':peak,'03':ink,'05':evidence,'07':steps,'08':chat,'10':tree,'13':pie,'14':board,'17':switcher,'18':office,'20':end}
 function draw(frame){
  n=clamp(frame,0,total(s)-1);f=timeline(s,n)
  A=s.accent;B=s.alt;C=s.fg
  face=({'宋体':'"Songti SC",SimSun,serif','系统粗体':'system-ui,sans-serif','等宽':'monospace','导入字体':'CustomMotion,sans-serif'})[s.font]||'"PingFang SC","Microsoft YaHei",sans-serif'
  c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round'
  if(!s.transparent){
   box(0,0,W,H,0,s.base);glow(465,626,1040,A+'0e')
   if(image('back',0,0,W,H))alpha(s.dark/100,()=>box(0,0,W,H,0,'#000000'))
  }
  let op=(s.fadeIn?out(n/s.fadeIn):1)*(s.tailFade?smooth((total(s)-1-n)/s.tailFade):1)
  if(d.agent)alpha(op,()=>at(540+s.offsetX,720+s.offsetY,s.sizeAll/100,()=>{
   c.translate(-540,-720)
   drawAgent({cv,c,project,s,d,n,f,A,B,C,face,hold,at,alpha,p,e,q,line,stroke,fill,box,clip,circle,grad,glow,shade,text,image})
  }))
  else alpha(op,()=>at(480+s.offsetX,680+s.offsetY,s.sizeAll/100,()=>{c.translate(-480,-680);painters[s.id]()}))
  let sub=caption(s,n)
  if(sub)hold(()=>{c.translate(d.agent?540:480,s.subY);c.transform(.92,0,-Math.tan(pi*s.subTilt/180),1,0,0);c.font='900 '+s.subSize+'px '+face;c.textAlign='center';c.textBaseline='middle';shade(7,6,'#000');c.strokeStyle='#050505';c.lineWidth=s.subOutline*2;if(s.subOutline)c.strokeText(sub,0,0,795);c.fillStyle=s.subColor;c.fillText(sub,0,0,795)})
 }
 return {draw}
}
