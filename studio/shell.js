export const markup = `<header><a href="../" class="brand" title="回到动效库">← 动效库</a><span class="crumb"> /　动效工作台</span>
<nav><button id="open">导入方案</button><input hidden type="file" accept=".json,application/json" id="file"><button id="save">保存方案</button><button id="export" class="hot">导出 ↗</button></nav></header>
<main>
<aside><div class="row"><h2>动效库 <em>${ids.length}</em></h2><a href="../#studio">文献高亮 ↗</a></div>
<div class="filters" id="filters"></div><div id="catalog"></div>
</aside>
<section class="stage">
<div class="row"><div><small id="kicker"></small><h1 id="title"></h1></div><div class="row"><button id="start">从头播</button><button id="expand">放大</button></div></div>
<div class="screen"><div id="wrap"><canvas width="1080" height="1920" id="canvas" aria-label="点击切换播放"></canvas><div id="guides" hidden></div></div></div>
<div id="rail"></div>
<input aria-label="时间轴" type="range" id="seek" min="0" step="1" value="0">
<div class="row read"><output id="clock"></output><output id="counter"></output></div>
<div class="controls"><button id="loop" aria-pressed="false">循环</button><button id="prev" aria-label="上一帧">−1</button><button id="play" class="hot">▶ 播放</button><button id="next" aria-label="下一帧">+1</button><select id="rate" aria-label="播放速度"><option value=".1">0.1×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select><button id="listen">开声音</button></div>
</section>
<section class="inspector">
<div class="row"><h2>编辑模板</h2><div><button id="undo">撤销</button><button id="redo">重做</button><button id="reset">还原</button></div></div>
<div id="tabs"></div><div id="form"></div>
</section>
</main>
<footer><span id="status" role="status">仅在本机处理素材</span><button id="help">使用说明</button></footer>
<dialog id="dialog"><div class="row"><h2 id="modalTitle"></h2><button id="close">关闭 ×</button></div><div id="modal"></div></dialog>`
