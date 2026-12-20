'use strict';
const $=id=>document.getElementById(id);

// 公开目录接受独立的站内网页和外部 HTTPS 动效链接。
const publicEffects = [
  ...Object.values(library).filter(d=>d.agent).map(({id,name,code})=>({id,name,code,url:'./studio/index.html#'+id})),
  {name:'文献高亮', editor:true},
  {name:'同轴双柱起量', url:'./studio/index.html#01', code:'01'},
  {name:'大数字拉远', url:'./studio/index.html#02', code:'02'},
  {name:'聚字与一对多分线', url:'./studio/index.html#03', code:'03–04'},
  {name:'原文横移高亮', url:'./studio/index.html#05', code:'05–06'},
  {name:'多步进度接力', url:'./studio/index.html#07', code:'07'},
  {name:'透视对话与追问', url:'./studio/index.html#08', code:'08–09'},
  {name:'主图分支与回推', url:'./studio/index.html#10', code:'10–12'},
  {name:'定心饼图', url:'./studio/index.html#13', code:'13'},
  {name:'挂板与双签', url:'./studio/index.html#14', code:'14'},
  {name:'亮边框换主语', url:'./studio/index.html#17', code:'17'},
  {name:'等距换景与点阵', url:'./studio/index.html#18', code:'18–19'},
  {name:'多字错切与回焦', url:'./studio/index.html#20', code:'20–21'}
];

(() => {
  const storeKey='motion-library-entries-v1';
  function webAddress(value, published=false) {
    const url=published?new URL(value,document.baseURI):new URL(value);
    if(url.protocol!=='https:' && !(published && value.startsWith('./')))throw Error('请填写以 https:// 开头的动效网址');
    if(url.username || url.password)throw Error('请去掉网址中的账号和密码');
    return url;
  }
  function read(){
    try{
      const entries=JSON.parse(localStorage.getItem(storeKey)||'[]');
      if(Array.isArray(entries))return entries;
    }catch{}
    return [];
  }
  let entries=read();
  function commit(next){
    try{localStorage.setItem(storeKey,JSON.stringify(next));entries=next}
    catch{$('entryError').textContent='当前浏览器无法保存，请检查存储空间和权限。';return}
    openLibrary();
  }
  function button(label, action, cls=''){
    const el=document.createElement('button');
    el.type='button';el.className=cls;el.textContent=label;el.onclick=action;
    return el;
  }
  function loadTemplate(settings){
    if(settings){
      state=validate(settings);
      frame=state.enter+state.zoomTime+Math.round(state.sweep*.67);
      sync();rebuild(true);
    }
    $('box').close();
    if(location.hash!=='#studio')location.hash='studio';else $('article').scrollIntoView();
  }
  function openLibrary(){
    entries=read();
    modal('我的方案','<p>点名称继续编辑。草稿和收藏保存在当前浏览器。</p><div id="catalog"></div>');
    function row(entry,index){
      const published=index===undefined;
      const line=document.createElement('div');
      line.className='library-row';
      let item,description;
      if(entry.url){
        const url=webAddress(entry.url,published);
        item=document.createElement('a');
        item.href=url.href;
        if(!entry.code){item.target='_blank';item.rel='noopener noreferrer'}
        else item.onclick=()=> $('box').close();
        description=entry.code?'TSR '+entry.code+' · '+(entry.draft?'自动保存的草稿':'打开工作台'):(published?'公开动效':'个人链接')+' · '+(url.host||'本地网页')+' ↗';
      }else{
        item=button('',()=>loadTemplate(entry.settings));
        description=entry.editor?'内置编辑器 · 继续编辑':'个人模板 · 载入编辑器';
      }
      item.className='item';item.textContent=entry.name;
      const sub=document.createElement('small');sub.textContent=description;
      item.append(sub);line.append(item);
      if(!published){
        line.append(button('编辑',()=>edit(entry,index)),button('移除',()=>{
          modal('移除这条动效？','<p id="removeName"></p><p>只移除个人收藏，原网页和编辑器内容会保留。</p><div id="entryError" class="warn"></div><div id="entryActions"></div>');
          $('removeName').textContent=entry.name;
          $('entryActions').append(button('取消',openLibrary),button('确认移除',()=>commit(entries.filter((_,i)=>i!==index))));
        }));
      }
      $('catalog').append(line);
    }
    const drafts=[];
    for(const entry of publicEffects){
      if(!entry.code){if(entry.url)row(entry);continue}
      try{
        const saved=JSON.parse(localStorage.getItem('motion-draft-v1-'+(entry.id||entry.code.slice(0,2))));
        if(saved)drafts.push({...entry,draft:true,name:String(saved.title||entry.name),at:saved.at});
      }catch{}
    }
    try{if(localStorage.getItem(docKey))row({name:state.title||'文献高亮',editor:true})}catch{}
    drafts.sort((a,b)=>b.at-a.at).forEach(entry=>row(entry));
    entries.forEach(row);
    if(!$('catalog').childElementCount)$('catalog').textContent='还没有保存的方案。打开任意动效修改内容后，草稿会自动保留。';
    $('modal').append(button('回动效库',()=>{ $('box').close();location.hash='library' },'library-add'));
    $('modal').append(button('＋ 添加动效',choose,'library-add'));
  }
  function edit(entry,index){
    const isLink='url' in entry;
    const isNew=index===undefined;
    const heading=isNew?(isLink?'添加网页动效':'保存文献方案'):'编辑动效';
    modal(heading,'<form id="entryForm"><label>动效名称<input required maxlength="50" type="text" name="label" placeholder="给动效起个名字" autofocus></label>'+
      (isLink?'<label>网页地址<input type="url" name="link" required maxlength="2048" placeholder="https://…"></label>':'')+
      '<p>仅保存在此浏览器，可在「我的方案」中找到。</p><div id="entryError" role="alert" class="warn"></div><div id="entryActions"><button type="button" id="back">返回</button><button type="submit">保存</button></div></form>');
    const form=$('entryForm');
    form.elements.label.value=entry.name;
    if(isLink)form.elements.link.value=entry.url;
    form.elements.label.select();
    $('back').onclick=isNew?choose:openLibrary;
    form.onsubmit=e=>{
      e.preventDefault();
      const name=form.elements.label.value.trim();
      if(!name){$('entryError').textContent='请填写动效名称';return}
      const next={...entry,name};
      if(isLink){
        try{next.url=webAddress(form.elements.link.value.trim()).href}
        catch{$('entryError').textContent='请填写有效的 HTTPS 网页地址，不含账号和密码。';return}
      }
      const items=entries.slice();
      if(isNew)items.unshift(next);else items[index]=next;
      commit(items);
    };
  }
  function saveCurrent(){entries=read();edit({name:state.title.trim()||'文献高亮',settings:{...state}})}
  function choose(){
    entries=read();
    modal('添加动效','<button class="choice" id="addURL">添加网页动效<small>输入名称和网址，收藏其他动效</small></button><button class="choice" id="snapshot">保存文献方案<small>保存文献高亮的文案、配色和节奏</small></button><p>个人收藏仅对当前浏览器可见。</p>');
    $('addURL').onclick=()=>edit({name:'',url:''});
    $('snapshot').onclick=saveCurrent;
  }
  $('collection').onclick=openLibrary;
  $('addEffect').onclick=choose;
  $('storeEffect').onclick=saveCurrent;
})();
