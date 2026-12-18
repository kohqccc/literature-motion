// 独立渲染器。以 1080 × 1920 为设计坐标，输出帧不依赖浏览器的刷新率。
function createMotion(canvas, settings) {
  const c = settings;
  const ctx = canvas.getContext('2d', {alpha:false});
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => (n = clamp(n), n*n*(3-2*n));
  const out = n => 1-Math.pow(1-clamp(n),3);
  const lerp = (a,b,k) => a+(b-a)*k;
  const total = c.enter+c.zoomTime+c.sweep+c.hold;
  const beats = [0,c.enter,c.enter+c.zoomTime,total-c.hold];
  const family = c.font === 'serif' ? '"Songti SC","Noto Serif CJK SC",serif' : '"PingFang SC","Microsoft YaHei",sans-serif';
  const font = (size,weight=400) => weight+' '+size+'px '+family;
  const page = document.createElement('canvas');
  const pen = page.getContext('2d',{alpha:false});
  const W = 1080, H = 1920, left = 82, right = W-left;
  const fs = c.size, line = fs*1.76;
  // 中英文按实际字宽折行，限制可见范围，避免长文造成过大的离屏画布。
  function lines(text, width, face) {
    pen.font=face;
    const rows=[];
    for(const para of text.split('\n')){
      let row='';
      for (const ch of para.trim()){
        if(row && pen.measureText(row+ch).width > width){
          rows.push(row); row='';
        }
        row += ch;
      }
      rows.push(row, null);
    }
    return rows;
  }
  const before=lines(c.before,right-left,font(fs));
  const after=lines(c.after,right-left,font(fs));
  const captions=c.captions.split('\n').map(t=>t.trim()).filter(Boolean);
  const textY=790;
  const secondY=textY+line;
  // 第一行从句中开始，下一行回到左边界。镜头移动后高亮带仍停在同一高度。
  function quote(s, x, y, preferred) {
    pen.font=font(fs,700);
    const natural=Math.max(1,pen.measureText(s).width);
    const w=Math.min(natural,preferred,right-x);
    return {s,x,y,w};
  }
  const magnify=c.zoom/100;
  const available=(c.guideSafe?720:1000)/magnify;
  pen.font=font(fs,700);
  const offset=Math.min(400,pen.measureText(c.prefix).width);
  const a=quote(c.first,left+(c.prefix?Math.min(380,offset+8):0),textY,available);
  const b=quote(c.second,left,secondY,available);
  const scale=Math.min(3,Math.max(2,canvas.width/1080*1.25));
  page.width=W*scale; page.height=H*scale; pen.scale(scale,scale);
  pen.fillStyle=c.paper;pen.fillRect(0,0,W,H);
  pen.textBaseline='middle';
  function write(text,x,y,max,face,color,opacity=1){
    if(!text || max<=1) return;
    pen.save();pen.globalAlpha=opacity;pen.fillStyle=color;pen.font=face;
    pen.fillText(text,x,y,max);pen.restore();
  }
  pen.strokeStyle=c.ink;pen.globalAlpha=.4;pen.lineWidth=1.4;
  for(const y of [135,1723]){pen.beginPath();pen.moveTo(left,y);pen.lineTo(right,y);pen.stroke()}
  pen.globalAlpha=1;
  write('DOCUMENT    /    01',left,93,420,font(25,600),c.accent);
  write('READING NOTES',right-197,93,197,font(22,500),c.ink,.7);
  write(c.title,left,204,right-left,font(54,750),c.ink);
  let y=textY;
  for(let i=before.length-1;i>=0;i--){
    const t=before[i];y-=t===null?line*.65:line;
    if(y<300)break;
    write(t,left,y,right-left,font(fs),c.ink,.8);
  }
  write(c.prefix,left,a.y,a.x-left-6,font(fs,700),c.accent);
  for(const q of [a,b]) write(q.s,q.x,q.y,q.w,font(fs,700),c.accent);
  let rest=after.slice();
  const suffixSpace=right-b.x-b.w-13;
  if(rest[0] && suffixSpace>fs*2) {
    let suffix=''; pen.font=font(fs);
    for(const char of rest[0]){ if(pen.measureText(suffix+char).width>suffixSpace)break; suffix+=char; }
    write(suffix,b.x+b.w+13,b.y,suffixSpace,font(fs),c.ink,.8);
    rest=lines(c.after.trim().slice(suffix.length),right-left,font(fs));
  }
  y=b.y;
  for(let i=0;i<rest.length;i++){
    const t=rest[i];y+=t===null?line*.65:line;
    if(y>1650)break;
    write(t,left,y,right-left,font(fs),i>3&&i<7?c.accent:c.ink,.82);
  }
  pen.strokeStyle=c.accent;pen.lineWidth=5;pen.strokeRect(left,1772,76,76);
  write('01',left+14,1810,54,font(36,700),c.accent);
  write(c.title,left+110,1810,730,font(23,500),c.ink,.76);
  // 与背景独立的排版层使高亮边缘、镜头和字幕能逐帧重算。
  function draw(frame, guide=false) {
    const f=Math.min(total-1,Math.max(0,frame));
    const entering=smooth(f/Math.max(1,c.enter-1));
    const pushing=smooth((f-c.enter)/c.zoomTime);
    const sweep=clamp((f-beats[2])/c.sweep);
    const pan=smooth((f-beats[3])/Math.max(2,Math.min(10,c.hold*.42)));
    const reveal=1-Math.pow(1-smooth(sweep),1.6);
    const z=lerp(1,magnify,pushing);
    const anchorX=c.guideSafe?127:36;
    const anchorY=631;
    const srcX=lerp(a.x,b.x,pan),srcY=lerp(a.y,b.y,pan);
    const dx=pushing*(anchorX-srcX*z);
    const dy=(1-entering)*1575+pushing*(anchorY-srcY*z);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.fillStyle='#090909';ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.translate(dx,dy);ctx.scale(z,z);
    ctx.fillStyle=c.paper;ctx.fillRect(-1500,0,4500,4000);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(page,0,0,W,H);
    ctx.restore();
    if(f>=beats[2]&&c.first+c.second){
      const start=anchorX-10, barH=fs*z*1.46;
      const span=(lerp(c.first?a.w:0,c.second?b.w:0,pan)*z+20)*reveal;
      ctx.save();
      ctx.beginPath();ctx.rect(start,anchorY-barH/2,span,barH);ctx.clip();
      ctx.fillStyle=c.band;ctx.fillRect(start,anchorY-barH/2,span,barH);
      ctx.translate(dx,dy);ctx.scale(z,z);
      ctx.fillStyle=c.focus;ctx.font=font(fs,700);ctx.textBaseline='middle';
      for(const q of [a,b])ctx.fillText(q.s,q.x,q.y,q.w);
      ctx.restore();
    }
    if(captions.length && f>=c.enter-2) {
      const t=clamp((f-c.enter)/(total-c.enter));
      const i=captions.length===4 ? (f>=beats[3]?3: f>=beats[2]+c.sweep*.62?2:f>=beats[2]+c.sweep*.17?1:0) : Math.min(captions.length-1, Math.floor(t*captions.length));
      ctx.save();ctx.globalAlpha=out((f-c.enter+2)/4);
      const shade=ctx.createLinearGradient(0,c.subtitleY-101,0,c.subtitleY+101);
      shade.addColorStop(0,'#0000');shade.addColorStop(.5,'#0006');shade.addColorStop(1,'#0000');
      ctx.fillStyle=shade;ctx.fillRect(0,c.subtitleY-101,W,202);
      ctx.translate(c.guideSafe?480:540,c.subtitleY);
      ctx.transform(1,0,-.09,1,0,0);ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='900 62px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.strokeStyle='#0009';ctx.lineWidth=7;ctx.lineJoin='round';
      ctx.shadowColor='#000c';ctx.shadowBlur=canvas.width*.009;ctx.shadowOffsetY=canvas.height*.002;
      const caption=captions[i],bound=c.guideSafe?720:977;
      ctx.strokeText(caption,0,0,bound);ctx.fillStyle='#fff';ctx.fillText(caption,0,0,bound);
      ctx.restore();
    }
    if(guide){
      ctx.save();ctx.setLineDash([16,10]);ctx.strokeStyle='#ffab5f';ctx.lineWidth=3;
      ctx.strokeRect(100,270,760,978);ctx.restore();
    }
  }
  return {draw,total,beats};
}
