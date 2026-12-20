'use strict'
// The defaults use drawn stand-ins. Dropping media replaces only the requested layer.
const agentClouds=new WeakMap()
function drawAgent({cv,c,project,s,d,f,A,B,C,face,hold,at,alpha,p,e,q,line,stroke,fill,box,clip,circle,grad,glow,shade,text:t,image}){
 const rad=Math.PI/180,pi=Math.PI, ink='#161719',white='#fffdfa'
 const rows=str=>str.split('\n'),items=str=>rows(str).filter(x=>x.trim()),each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
 const rnd=i=>Math.abs(Math.sin(i*56.844+4.9)*28363)%1
 const pic=(i,...args)=>image('pic'+i,...args)
 const center=(fn,z=1,a=0)=>at(540,700,z,fn,a*rad)
 const panel=(x,y,w,h,r=20,color='#10141cef',border='#ffffff36')=>hold(()=>{shade(35,15,'#0004');box(x,y,w,h,r,color,border,2)})
 const blur=(v,fn)=>hold(()=>{if(v>.1)c.filter='blur('+v*cv.width/1080+'px)';fn()})
 const grid=(color='#ffffff0b')=>{each(17,i=>line(40+i*63,250,40+i*63,1130,color));each(14,i=>line(40,260+i*64,1048,260+i*64,color))}
 function paper(x,y,w,h,title,label='',slot=-1){
  panel(x,y,w,h,4,'#faf7ef','#e7decb')
  if(slot>=0&&pic(slot,x,y,w,h))return
  t(title,x+w*.5,y+h*.14,h*.065,ink,w*.83)
  t(label,x+w*.5,y+h*.24,h*.039,'#786855',w*.82)
  each(14,j=>{let Y=y+h*(.31+j*.044)
   if(j===4||j===5)box(x+w*.08,Y-h*.01,w*.75,h*.038,1,A+'85')
   box(x+w*.09,Y,w*(j%4===3?.54:.8),h*.012,0,'#2524238f')})
 }
 function texture(){if(s.transparent)return
  each(220,i=>{const y=rnd(i)*1440,x=rnd(i+14)*940;line(x-100,y,x+270,y-12,'#44301f0b',rnd(i+21)*4)})}
 function flight(x,y,v,fn,a=0){alpha(v,()=>at(x,y+65*(1-v),.86+.14*v,fn,a))}
 function query(str,u=1){
  panel(-418,-62,836,124,26,'#111b23ee','#ffffff44')
  t(str.slice(0,Math.ceil(str.length*u)),-369,0,45,A,638,'left');circle(350,0,36,A);t('↑',350,0,41,ink)
 }
 function screen(i,angle,w,h,label,sub,bg,flash){
  project(w,h,angle,false,()=>{
   box(-w/2,-h/2,w,h,4,grad(-w/2,-h/2,w/2,h/2,bg,'#0a0e19'),'#ffffff42',5)
   if(pic(i,-w/2,-h/2,w,h))box(-w/2,-h/2,w,h,0,bg+'88')
   hold(()=>{shade(25,2,'#0009');t(label,0,-30,148,i===3?A:C,w-80);t(sub,0,112,45,C,w-116)})
   if(flash>0&&flash<1)at(mix(-630,630,flash),0,1,()=>box(-180,-400,360,800,0,grad(-180,0,180,0,'#ffffff00','#fff5ce8f','#ffffff00')),.28)
  })
 }
 switch(s.id){
 case 'a01':{
  const msg=items(s.messages)
  if(f<128){
   const z=q(13,20)
   if(!s.transparent){glow(540,680,950,s.red+'5c');alpha(q(50,38),()=>glow(540,680,950,B+'5c'))}
   if(f<33)alpha(1-z,()=>center(()=>{
    panel(-270,-466,540,932,56,'#1c1e24')
    clip(-256,-450,512,902,()=>{if(!pic(0,-256,-450,512,902)){
     t(s.tag,0,-340,54,C,420)
     each(6,i=>{circle(-172,-222+i*104,27,i%2?A:B);t(msg[i%msg.length],-110,-222+i*104,35,C,318,'left');line(-105,-177+i*104,194,-177+i*104,'#ffffff20')})
    }},48)
   },.95+z*1.8,.11/rad))
   alpha(z,()=>{
    each(s.density,i=>{let a=i*2.399,r=345+235*rnd(i),v=e(18+i*55/s.density,29)
     let x=540+Math.cos(a+f*.001)*r*(1.7-.7*v),y=704+Math.sin(a+f*.001)*r*1.19
     alpha(v*(.34+.65*rnd(i+11)),()=>at(x,y,.62+.48*rnd(i+18),()=>{
      box(-109,-31,218,62,15,'#080912de','#ffffff28')
      t(msg[i%msg.length],0,0,29,C,190)
     },.09*Math.sin(i)))})
    const count=Math.round(s.limit*q(24,68))
    center(()=>{t(String(count)+(s.plus&&count===s.limit?'+':''),0,-37,206,count===s.limit?A:C,527,'center',820,'Georgia,serif')
     alpha(q(80,14),()=>t(s.tag,0,134,44,C,506))},1+.06*Math.sin(pi*q(85,20)))
   })
  }else{
   const j=f<171?0:f<213?1:2,st=[128,171,213][j],bg=[s.red,s.blue,'#86511c'][j],v=e(st,11)
   if(!s.transparent)glow(540,700,815,bg+'ab')
   center(()=>screen(j+1,(j===1?-1:1)*s.tilt*.026,876,492,rows(s.phrases)[j],rows(s.notes)[j],bg,s.shine?q(215,28):0),.86+.14*v+p(st,44)*.07)
  }
  break}
 case 'a02':{
  const labels=items(s.labels),push=e(32,67),tear=q(96,51)
  if(f>=96){
   if(!pic(1,0,0,1080,1440))center(()=>paper(-389,-434,778,868,s.end))
  }
  hold(()=>{
   const sign=s.reverse?-1:1,y=720+sign*(tear-.5)*1780
   c.beginPath();c.moveTo(-10,720+sign*950);c.lineTo(-10,y)
   each(58,i=>c.lineTo(i*20,y+(rnd(i)-.5)*s.rough*2))
   c.lineTo(1110,720+sign*950);c.closePath();if(tear>0)stroke(white,29);c.clip()
   if(tear>0&&!s.transparent)box(0,0,1080,1440,0,s.base)
   center(()=>{
    each(s.count,i=>{
     let a=2*pi*i/s.count+(1-push)*s.spin*rad,r=388+rnd(i)*250
     at(Math.cos(a)*r,Math.sin(a)*r,1,()=>{
      panel(-160,-191,320,382,2,white)
      if(!pic(2+i%6,-151,-182,302,338)){
       box(-151,-182,302,338,0,grad(0,-180,0,160,i%2?'#244354':'#905947','#141821'))
       circle(60,-76,43,i%2?B:A);each(7,j=>box(-150+j*44,15-rnd(j+i)*70,43,138,0,'#131c29b8'))
       t(labels[i%labels.length],0,85,44,white,250)
      }
     },.48*Math.sin(i*12.3)+s.spin*rad*(1-push))
    })
    at(0,0,.33+.67*e(4,34),()=>{
     panel(-212,-257,424,514,4,white)
     if(!pic(0,-198,-244,396,479)){box(-193,-232,386,464,0,'#eeeadf');t(s.hero,0,0,78,ink,344);line(-133,74,133,74,B,8)}
    },-.13+.13*push)
   },1+push*1.96)
  })
  break}
 case 'a03':{
  if(f<61)center(()=>{t(f<31?s.brand:s.status,0,0,142,f<31?C:'#ff706a',842);t(s.date,0,155,41,C,636)},.81+.19*e(f<31?0:31,17),-10)
  else{
   const v=q(102,27)
   at(540+111*v,704-65*v,e(61,22),()=>paper(-350,-330,700,660,s.doc1,s.date,0),-s.tilt*rad)
   flight(436,752,v,()=>{
    panel(-349,-304,698,608,6,white)
    const custom=pic(1,-349,-304,698,608)
    if(!custom)t(s.doc2,0,-195,50,ink,610)
    const ls=rows(s.lines),y=custom?-304+6.08*s.markY:-110+Math.min(s.row-1,ls.length-1)*59
    box(-309,y-25,s.markW*6.43*e(136,17),48,2,A+'bf')
    if(!custom)ls.forEach((r,i)=>t(r,-294,-110+i*59,36,ink,586,'left'))
   },s.tilt*rad)
   const w=e(158,14)*886
   clip(540-w/2,618,w,170,()=>{box(97,623,886,160,4,'#111212f5');t(s.result,540,702,69,B,837)})
  }break}
 case 'a03b':{
  const w=s.width
  at(123,528,1,()=>{
   box(0,-49,w*e(0,18),98,0,A);clip(0,-50,w*e(0,18),100,()=>t(s.keyWord,w/2,0,70,ink,w-18))
   alpha(e(11,15),()=>t(s.title,w+21,0,63,C,815-w,'left'))
   line(0,78,0,78+s.rule*e(21,22),B)
   alpha(e(34,9),()=>{box(31,90,260,54,1,A);t(s.date,161,117,33,ink,243)})
   rows(s.body).forEach((r,i)=>flight(36,198+i*59,e(46+i*6,15),()=>t(r,0,0,42,i+1===s.row?B:C,540,'left')))
   alpha(e(44,21),()=>pic(0,590,98,232,285))
  });break}
 case 'a04':{
  const a=rows(s.body),find=key=>a.findIndex(r=>r.includes(key)&&key),first=find(s.start),second=find(s.end)
  const z=mix(.64,s.zoom,q(24,48)),h=s.lineH,idx=mix(Math.max(0,first),Math.max(0,second),q(115,34))
  center(()=>{
   c.translate(-375,-mix((a.length-1)/2,idx,q(24,48))*h)
   t(s.title,0,-95,45,B,735,'left')
   a.forEach((r,i)=>{
    const y=i*h
    t(r,0,y,41,C+'ae',740,'left',500)
    for(const [j,word,st] of [[first,s.start,69],[second,s.end,115]]){
     if(j!==i||f<=st)continue
     hold(()=>{c.font='500 '+41*s.fontScale/100+'px '+face
      const width=r=>c.measureText(r).width,ratio=Math.min(1,740/(width(r)||1))
      const x=width(r.slice(0,r.indexOf(word)))*ratio,w=(width(word)*ratio+9)*q(st,46)
      clip(x-4,y-27,w,54,()=>{box(x-4,y-26,w,52,0,s.invert?A:B+'38');t(r,0,y,41,s.invert?ink:A,740,'left',500)})})
    }
   })
  },z);break}
 case 'a05':{
  grid()
  center(()=>{
   t(s.title,-415,-131,38,C,400,'left');t(s.label,415,-131,31,C,385,'right')
   const dx=804/s.cells,left=Math.max(0,s.cells-s.step*Math.ceil(q(14,35)*s.cells/s.step))
   box(-419,-81,838,162,5,'#0004',C+'55')
   each(left,i=>box(-402+(s.reverse?s.cells-i-1:i)*dx,-65,dx-2.5,130,2,A))
   alpha(e(59,10),()=>t(s.word,0,0,105,B,785))
   flight(247,-254,e(74,11),()=>t(s.ask,0,0,64,C,440))
  })
  if(s.flash&&!s.transparent)alpha(q(92,8),()=>box(0,0,1080,1440,0,'#ffdfb4'));break}
 case 'a06':{
  if(s.paper)texture()
  const v=q(27,42),v2=q(94,38)
  const poses=[[-s.shift*v,-168*v,.99-.48*v],[s.shift*(1-v)-Math.max(185,s.shift)*v2,76*v,.91-.38*v2],[150,82,1]]
  center(()=>{
   if(f>=60&&f<108)hold(()=>{c.setLineDash([e(60,27)*640,900]);c.beginPath();c.moveTo(-s.shift+52,-129);c.quadraticCurveTo(-65,-123-s.curve,-78,0);stroke(C,3.5)
    if(f>77){line(-78,0,-100,-19,C,4);line(-78,0,-64,-24,C,4)}})
   rows(s.terms).forEach((r,i)=>{
    const [x,y,z]=poses[i]
    alpha(e([0,55,119][i],17),()=>at(x,y,z,()=>{
     if(i===2)box(-274,6,548*e(141,19),s.pen,3,A+'e6')
     t(r,0,0,107,C,i===2?530:493);t(rows(s.notes)[i],0,106,38,C,418)
    }))
   })
  });break}
 case 'a07':{
  const v=q(33,31),m=s.main-1,dir=s.reverse?-1:1,offset=dir*q(65,34),labels=rows(s.labels)
  const drawPage=(i,j)=>{let x=(i-2)*183*e(0,22)
   at(mix(x,(j-offset)*240,v),mix((i-2)**2*15,0,v),1,()=>paper(-116,-158,232,316,s.title,labels[i],i),(i-2)*s.arc*rad*(1-v)*.5)}
  center(()=>{if(v<1)each(5,i=>drawPage(i,i-m));else each(7,k=>drawPage((m+k+2)%5,k-3))},mix(.8+.2*e(0,18),s.zoom,v));break}
 case 'a09':{
  const v=e(46,29),y=315-v*73
  center(()=>{
   project(743,1036,s.tilt*v*.014,true,()=>{
   hold(()=>{shade(19,6,A+'99');box(-344,-493,688,986,44,s.panel,A,4)})
   clip(-339,-488,678,976,()=>{
    pic(0,-339,-488,678,976)
    flight(0,-198,e(44,13),()=>{box(-115,-56,403,112,27,'#1111111b');t(s.ask,87,0,37,s.ink,362)})
    alpha(e(72,12),()=>rows(s.reply).forEach((r,i)=>t(r,-283,-63+i*54,37,s.ink,555,'left')))
    alpha(e(93,10),()=>t(+(s.price*e(93,16)).toFixed(2)+' '+s.unit,-283,182,64,s.ink,551,'left'))
    box(-309,y+99,618,90,42,'#12121516')
    t(f<44?s.ask.slice(0,Math.ceil(s.ask.length*p(0,32))):'',-271,y+144,32,s.ink,469,'left')
    circle(257,y+144,35,f<36?'#bdbcba':A);t(s.button,257,y+144,34,ink,49)
   },42)
   })
  },mix(1.25,.91,v),s.tilt*v*.19);break}
 case 'a10':{
  const v=q(30,24)-q(108,24),rate=s.auto?s.done/s.plan*100:s.rate
  center(()=>{
   alpha(v,()=>{
    panel(-382,-204,764,408,19,'#15161a',A+'88')
    pic(0,-382,-204,764,408)
    t(s.title,0,-132,45,C,673);line(-342,-82,342,-82,C+'40')
    t(s.plan+' '+s.unit,-286,-15,48,A,231,'left');t('→',0,-15,47,C)
    t(Math.round(s.done*e(54,21))+' '+s.unit,291,-15,48,A,236,'right')
    line(-342,48,342,48,C+'40');t(s.name,-283,124,38,C,308,'left')})
   t((rate*e(0,23)).toFixed(s.digits)+'%',174*v,126*v,202*(1-v+s.scale*v/100),A,828-531*v,'center',800,'Georgia,serif')
  });break}
 case 'a11':{
  const v=q(143,25),j=f<84?0:1
  if(f<34)alpha(1-q(0,34),()=>blur(s.blur,()=>t(s.pre,540,700,199,A)))
  if(v<1)alpha(e(18,13)*(1-v),()=>center(()=>{
   blur(s.blur*(1-e(j?84:18,26)),()=>{
    t(j?s.third:s.first,-77,-65,63,C,690);t(j?s.fourth:s.second,56,65,98,A,664)
    if(s.bracket)each(2,i=>{const x=i?420:-420,y=i?124:-124;line(x,y,x*.88,y,C,6);line(x,y,x,y*.54,C,6)})
   })
  },1-v*.64))
  if(v)alpha(v,()=>center(()=>query(s.ask,p(167,36)),v));break}
 case 'a12':{
  pic(0,0,0,1080,1440)
  const segments=[s.lead,f<80?s.old:s.word,s.tail],length=r=>Math.max(1,[...r].length)
  const widths=[length(s.lead),Math.max(length(s.old),length(s.word)),length(s.tail)].map(x=>x*89+26)
  const w=widths.reduce((a,b)=>a+b)
  center(()=>{let x=-w/2
   segments.forEach((r,i)=>{
    const charW=(widths[i]-22)/length(r)
    if(i===1)alpha(e(46,9)*(s.fade?1-q(168,14):1),()=>box(x+10-s.pad,-54,widths[i]-20+s.pad*2,108,6,A))
    ;[...r].forEach((ch,j)=>{const v=e(i*9+j/length(r)*11,11),k=s.fade?q(165+i*3,12):0
     alpha(v*(1-k),()=>t(ch,x+11+(j+.5)*charW,(1-v+k)*s.lift-(i===1?17*Math.sin(pi*p(77,10)):0),85,C,charW))})
    x+=widths[i]})
  },Math.min(1,899/w));break}

 case 'a13':{
  const a=items(s.steps),n=a.length,icons=rows(s.icons),w=Math.min(210,(944-(n-1)*s.gap)/Math.max(n,1)),sign=s.reverse?-1:1,end=q(218,36)
  center(()=>{
   alpha(1-end,()=>line(-480*sign,0,sign*(-480+960*e(0,34)),0,A,4))
   a.forEach((r,i)=>{
    const v=e(29+39*i/n,22),turn=p(82+i*116/n,27)
    if(!v)return
    alpha(1-end,()=>flight(sign*(w+s.gap)*(i-(n-1)/2)*(1-end),-14,v,()=>{
     c.scale(Math.max(.02,Math.abs(Math.cos(turn*pi))),1)
     panel(-w/2,-140,w,280,16,turn>.5?'#e2eeff':white)
     t(r,0,-88,38,ink,w-23)
     if(!pic(i,-w*.39,-42,w*.78,141)){
      circle(0,23,w*.29,turn>.5?'#3978c0':'#30394c')
      t(turn>.5?'✓':icons[i],0,23,57,white,w*.52)
     }
    }))
   })
   alpha(end,()=>centerCard())
  })
  function centerCard(){
   at(0,0,.3+.7*end,()=>{
    panel(-235,-304,470,608,25,white)
    if(pic(6,-235,-304,470,608))return
    t(s.final,0,-222,53,ink,395)
    rows(s.details).forEach((r,j)=>{t(r,-178,-104+j*66,34,ink,360,'left');line(-182,-69+j*66,182,-69+j*66,'#14141936')})
    box(-171,178,342,78,17,'#2369b9');t(s.button,0,217,42,white,290)
   })
  }break}
 case 'a15':{
  const prob=s.prob/100,answer=(100*prob**s.steps).toFixed(s.digits)+'%'
  grid()
  if(f<195){
   const tilt=q(65,45),show=q(144,23),len=p(0,101)*s.steps
   center(()=>{
    panel(-361,-420,722,840,24,'#19151eee',A+'44')
    t(s.steps+' 步  '+s.title,0,-334,44,A,605)
    const pt=i=>[-276+i/s.steps*552,149-383*prob**i]
    alpha(1-show*.88,()=>{
     each(5,j=>{line(-276,149-j*96,290,149-j*96,'#ffffff26');t(j*25+'%',-310,149-j*96,20,white,52)})
     for(let i=0;i<=len;i++){
      const [x,y]=pt(i)
      if(i<s.steps){const [X,Y]=pt(i+1),v=clamp(len-i);line(x,y,mix(x,X,v),mix(y,Y,v),A,6)}
      circle(x,y,6,A);if(s.steps<=12||!(i%2))t(i,x,190,24,C)
     }
     t(s.prob+'%',185,-288,33,C,154)
    })
    alpha(e(113,8)*(1-show),()=>t('?',0,22,179,A))
    alpha(show,()=>{t(answer,0,1,147,A,626);if(s.formula)t(String(+(prob.toFixed(4)))+' ^ '+s.steps+' = '+answer,0,157,46,C,600)})
   },.9+.13*tilt-.07*show,s.angle*tilt*(1-show))
  }else if(f<310){
   each(2,i=>{
    const v=e(195+i*15,22),ls=rows(s.lines),flip=q(235,24)
    flight(i?390:667,i?782:613,v,()=>{
     panel(-302,-195,604,390,17,grad(-302,-195,302,195,'#22131f','#502431'),A+'73')
     const custom=pic(i,-302,-195,604,390)
     if(!custom)t(i?s.docB:s.docA,-248,-125,49,white,488,'left')
     ls.forEach((r,j)=>{
      const active=i&&j===Math.min(ls.length,s.risk)-1,y=-44+49*j
      if(active)box(-265,y-24,504*e(244,21),48,5,A+(custom?'90':'db'))
      if(!custom)t(active&&f>244?s.bad:r,-244,y,34,active&&f>260?ink:white,465,'left')
     })
    },i?.076:-.086)
    if(!i)alpha(flip*.24,()=>box(0,0,1080,1440,0,'#000'))
   })
  }else center(()=>{
   panel(-415,-221,830,442,32,'#26191f',A+'89')
   const n=s.cells,l=Math.round(n*s.a/100),r=Math.min(n-l,Math.round(n*s.b/100))
   each(2,i=>{const x=i?267:-267
    if(!pic(2+i,x-59,-164,118,118)){
     box(x-55,-162,110,110,17,null,i?A:B,4);t(i?'＋':'−',x,-108,65,i?A:B)}
    t(i?s.right:s.left,x,3,39,i?A:B,247)
   })
   each(n,i=>{const dx=720/n
    box(-360+i*dx,64,dx*.82,86,2,i<Math.round(e(310,92)*l)?B:i>=n-Math.round(q(365,78)*r)?A:'#ffffff1c')})
  },.77+.23*e(310,22),-3+3*q(340,44))
  break}
 case 'a17':{
  const enter=e(24,47),split=q(122,28)
  if(split<1)alpha(1-split,()=>{
   const key=[s.word,s.weight,s.font,s.fontScale,s.density].join('/')
   let cloud=agentClouds.get(s)
   if(!cloud||cloud.key!==key){
    const m=document.createElement('canvas');m.width=445;m.height=160
    const g=m.getContext('2d');g.font=s.weight+' '+(126*s.fontScale/100)+'px '+face;g.textAlign='center';g.textBaseline='middle'
    g.fillText(s.word,222,80,430)
    const pixels=g.getImageData(0,0,445,160).data,points=[]
    for(let j=3;j<pixels.length;j+=4)if(pixels[j]>80)points.push((j-3)/4)
    cloud={key,points};agentClouds.set(s,cloud)
   }
   if(cloud.points.length)alpha(1-q(64,13),()=>{
    c.fillStyle=C
    each(s.density,i=>{let pos=cloud.points[Math.floor(rnd(i)*cloud.points.length)],a=i+f*.013,r=(1-enter)*s.spread*rnd(i+13)
     c.fillRect(96+pos%445*2+Math.cos(a)*r,540+Math.floor(pos/445)*2+Math.sin(a)*r,4,4)})
   })
   alpha(q(59,17),()=>t(s.word,540,700,252,C,860))
  })
  if(split)alpha(split,()=>each(2,i=>{
   const k=10.8*s.divider,x=i?k:0,w=i?1080-k:k
   clip(x,0,w,1440,()=>{
    box(x,0,w,1440,0,i?'#081824':'#21202a');if(pic(i,x,0,w,1440))box(x,0,w,1440,0,'#0006')
    at(x+w/2,686+(i?1:-1)*(1-split)*273,1,()=>{
     t(i?s.right:s.left,0,-57,110,C,w*.75)
     if(i){const v=e(168,14);box(-w*.32,64,w*.64,94,47,v>.3?A:'#ffffff29');t(s.button,0,111,46,white,w*.52)}
     else t(s.note,0,111,38,C,w*.76)
    })
   })
  }));break}
 case 'a18':{
  const a=rows(s.names),symbols=rows(s.symbols),dim=q(106,33)
  t(s.title,540,436,47,C,758)
  each(3,i=>{
   const idx=(i-s.first+4)%3,v=e([0,11,63][idx],23),x=540+((idx-1)+.5*(1-e(63,23)))*305
   alpha(i+1===s.active?1:1-dim*s.dim/100,()=>flight(x,705,v,()=>{
    const focus=i+1===s.active?dim:0
    c.scale(1+.06*focus,1+.06*focus)
    panel(-139,-174,278,348,23,white,focus?A:'#fff8')
    t(a[i],0,-92,46,ink,248)
    clip(-130,-42,260,206,()=>{
     let y=-40+195*(1-e(24+idx*21,31))
     if(!pic(i,-110,y,220,200)){
      circle(0,y+103,84,i===1?B:A);circle(0,y+103,72,'#fff7',3)
      t(symbols[i],0,y+102,83,ink,128)
     }
    })
   }))
  })
  alpha(q(138,18),()=>t(s.note,540,972,43,A,798));break}
 case 'a19':{
  const turn=q(84,67),side=q(s.swap?401:310,54),top=q(s.swap?310:401,61),back=q(493,63)
  const yaw=s.arc*rad*(side-(s.swap?0:top))*(1-back),pitch=s.high/100*(top-(s.swap?side:0))*(1-back)
  t(s.title,540,320,44,C,790)
  center(()=>{
   each(2,i=>{
    const sign=i?1:-1,col=i?B:A,amt=i?s.b:s.a
    const h=482*amt/Math.max(s.a,s.b,1)*e(145+18*i,69),w=141
    const dx=61*Math.sin(yaw+.37),dy=-27-pitch*75
    at(sign*(195-71*Math.sin(pi*turn))*Math.cos(yaw),sign*93*Math.sin(yaw),1,()=>{
     alpha(1-turn,()=>{panel(-166,-195,332,390,22,col+'22',col+'aa')
      t(i?s.second:s.first,0,15,66,col,288);line(-88,104,88,104,col,4)})
     alpha(turn,()=>{
      c.scale(1,1-pitch*.59)
      const y=313-h
      box(-w/2,y,w,h,1,grad(0,y,0,313,col,col+'44'))
      c.beginPath();c.moveTo(w/2,y);c.lineTo(w/2+dx,y+dy);c.lineTo(w/2+dx,313+dy);c.lineTo(w/2,313);c.closePath();fill(col+'80')
      c.beginPath();c.moveTo(-w/2,y);c.lineTo(w/2,y);c.lineTo(w/2+dx,y+dy);c.lineTo(-w/2+dx,y+dy);c.closePath();fill(col)
      circle(0,y-98,103,col);circle(0,y-98,94,'#321c35')
      clip(-91,y-189,182,182,()=>{if(!pic(i,-91,y-189,182,182))t(i?s.second:s.first,0,y-98,46,white,167)},90)
      if(s.show)t(amt+s.unit,0,384,41,col,246)
     })
    })
   })
  },1+.065*Math.sin(pi*side));break}
 case 'a20':{
  const v=q(88,48),w=q(227,19),sign=s.dir?-1:1
  if(f>=227&&!pic(2,0,0,1080,1440)){
   box(0,0,1080,1440,0,'#061823');center(()=>query(s.ask,w))}
  if(v<1)alpha(1-v,()=>center(()=>{
   if(!pic(0,-303,-126,606,252))t(s.title,0,0,116,C,862)
   const k=1-q(52,32)
   if(k>0)at(-269*k,-152*k,k,()=>{c.beginPath();c.moveTo(0,0);c.lineTo(26,185);c.lineTo(74,127);c.lineTo(163,107);c.closePath();fill(s.cursor)},-.32)
  }))
  if(v>0)at(540+sign*1510*w,701-w*538,.23+v*1.05,()=>paper(-435,-592,870,1184,s.heading,s.title,1),sign*s.angle*rad*w+(1-v)*.35)
  break}
 case 'a21':{
  if(f<292)center(()=>{
   const k=q(72,49)
   if(k<1)alpha(1-k,()=>query(s.ask,p(0,63)))
   alpha(k,()=>{t(s.metric,0,-110,48,C,700)
    const val=mix(s.a,s.b,q(209,61))
    t(+val.toFixed(2)+' '+s.unit,0,36,169,A,756)})
  },1+.08*Math.sin(pi*p(74,126)),s.tilt*.46)
  else if(f<377){
   const a=items(s.rows),idx=clamp(s.pick-1,0,a.length-1)
   center(()=>{
    panel(-461,-344,922,688,8,grad(-461,0,461,0,'#0a1525','#103551'))
    a.forEach((r,i)=>{let j=r.lastIndexOf(' '),y=(i-(a.length-1)/2)*100,active=i===idx
     if(active)alpha(e(327,16),()=>box(-440,y-46,880,94,2,B+'36'))
     t(j<0?r:r.slice(0,j),-374,y,42,C,459,'left')
     t(j<0?'':r.slice(j+1),373,y,74,active?A:B,253,'right')
    })
   },.82+.25*e(292,41),s.tilt)
  }else flight(540,700,e(377,18),()=>{
   t(s.source,0,-219,47,A,816)
   if(!pic(0,-438,-159,876,324)){
    panel(-438,-159,876,324,9,white)
    const a=rows(s.quote);a.forEach((r,i)=>t(r,-394,(i-(a.length-1)/2)*61,39,ink,786,'left'))}
  })
  break}
 case 'a22':{
  const split=q(72,37),end=q(228,34),mid=10.8*s.divide
  if(end<1)alpha(1-end,()=>{
   each(2,i=>{
    const x=i?mid:0,w=i?1080-mid:mix(1080,mid,split),color=i?B:A
    alpha(i?e(104,21):1,()=>at(x+w/2,695,1,()=>{
     if(pic(i,-w/2,-329,w,658))box(-w/2,-329,w,658,0,'#0007')
     t(i?s.src2:s.src1,0,-173,47,C,w*.77)
     const value=(i?s.b:s.a)*e(i?104:0,44)
     t(+value.toFixed(2)+(i?s.u2:s.u1),0,0,129,color,w*.78)
     t(i?s.note2:s.note1,0,159,40,C,w*.77)
    }))
   })
   line(mid,700-267*split,mid,700+267*split,C+'88',2)
  })
  rows(s.conclusion).forEach((r,i)=>flight(540,625+i*141,e(236+i*25,19),()=>t(r,0,0,113,i?A:C,812)))
  break}
 case 'a23':{
  if(f<290)items(s.items).forEach((r,i)=>{
   let sign=i%2?1:-1,v=e(24*i-14,47),leave=q(245+i*5,30)
   alpha(v-leave,()=>at(540+sign*(212+s.distance*(1-v+leave)),566+Math.floor(i/2)*245+sign*49,1,()=>{
    panel(-182,-81,364,162,14,s.panel,A+'84');t(r,0,0,52,C,311)
   },sign*s.tilt*rad*(1-v+.3+leave)))})
  if(f>=264)each(2,i=>flight(540+(i?230:-230),701,e(264+i*48,26),()=>{
   panel(-212,-90,424,180,14,s.panel,i?A:B)
   t(i?s.right:s.left,0,0,58,C,375);pic(i,-68,-256,136,136)
  }))
  break}
 case 'a25':{
  const steps=items(s.items),icons=rows(s.icons),n=steps.length,idx=clamp(s.focus-1,0,n-1)
  const up=q(162,101),pitch=q(262,75),side=q(346,89),back=q(492,80),h=140
  const focus=mix(mix(.55,Math.max(n-2,0),up),idx,side)
  const zoom=mix(1+.15*up+(s.zoom-1.15)*side,Math.min(1,761/(n*h+147)),back)
  const tilt=(pitch*(1-side)+back*.5)*s.angle/100
  at(540+s.travel*side*(1-back),712,zoom,()=>{
   const y0=mix(-focus*h,(-n/2+.98)*h,back)
   const place=(y,fn)=>{let z=1-y/568*tilt;at(0,y*(1-tilt*.46),Math.max(.56,z),fn)}
   place(y0-143,()=>t(s.title,0,0,75,A,677))
   steps.forEach((r,i)=>{
    const on=e(i*179/Math.max(1,n-1),36),hot=side*(1-back),col=['#7a3040','#793661','#603c76','#864f29','#265754','#2b506a'][i]
    place(y0+i*h,()=>alpha((.23+.77*on)*(i===idx?1:1-hot*.58),()=>{
     panel(-286,-57,572,114,13,col,i===idx?A:'#ffffff30')
     circle(-212,0,43,A)
     if(!pic(i,-250,-38,76,76))t(icons[i]||i+1,-212,0,46,ink,68)
     t(r,37,0,62,white,411)
     each(14,k=>circle(-163+k*25,70,2.7,B))
    }))
   })
  },-.059*side*(1-back));break}
 case 'a27':{
  texture()
  const v=q(147,35)
  blur(s.blur*v,()=>center(()=>{
   circle(0,0,184,'#1919212c');circle(0,0,162,'#ffffff55',2)
   at(0,0,.38+.62*e(0,17),()=>{
    if(!pic(0,-143,-143,286,286)){
     circle(0,0,115,A);at(0,0,1,()=>t(s.symbol,0,0,140,white,207),-.39)
    }
   })
   const a=items(s.tags)
   a.forEach((r,i)=>{
    const j=a.length===6?[0,1,5,2,4,3][i]:i,theta=2*pi*j/a.length
    const u=e(12+i*11,23),x=Math.sin(theta)*s.radius*1.12,y=-Math.cos(theta)*s.radius*.8
    alpha(u,()=>at(x*(2.7-1.7*u),y*(2.7-1.7*u),1,()=>{
     panel(-139,-34,278,68,34,s.color);t(r,0,0,34,s.ink,250)
    },s.angle*rad*Math.sin(theta*2)))
   })
   alpha(e(95,17),()=>t(s.question,0,382,44,C,800))
  },1+.45*v));break}
 }
}
