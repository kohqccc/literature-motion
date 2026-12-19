// Examples are written for demonstrating layout, not for citation.
export const ranges={'03':'03–04','05':'05–06','08':'08–09','10':'10–12','18':'18–19','20':'20–21'}
export const ideas={
'01':[
 ['改版前后',{title:'改版后省了多少时间',note:'示例  /  完成同一项工作',left:'改版前',a:80,unit1:'分钟',right:'改版后',b:24,unit2:'分钟',limit:100}],
 ['盈亏对照',{title:'两条业务线的净利润',note:'示例  /  同一季度',left:'门店',a:-7.5,unit1:'万',right:'线上',b:18,unit2:'万',swap:true}]],
'02':[
 ['倒计时',{title:'给自己一个限时任务',from:10,to:0,unit:'秒',pre:'',pad:true,note:'先把需求写成一句话'}],
 ['数量级',{title:'这一批有多少条反馈',from:0,to:12680,unit:'条',pre:'',note:'示例  /  去重后的评论',comma:true,size:167}]],
'03':[
 ['一人多岗',{word:'分工',title:'从个人到团队',hint:'怎么分',left:'1 人',rel:'把目标分给各个岗位',right:'6',unit:'个岗位',lines:6,spread:310}],
 ['单词片头',{title:'先做什么',word:'定标准',hint:'第一步',split:false,size:175,dust:2650,grid:false}]],
'05':[
 ['合同两条',{one:'7 天',label1:'提交样品',two:'3 天',label2:'完成验收',intro:'供应商须在',hi1:'七天内交样',bridge:'采购方收到后应在',hi2:'三天内验收',tail:'并反馈结果',source:'条款示例'}],
 ['财报对读',{one:'18%',label1:'本季收入同比增长',two:'4%',label2:'本季利润同比增长',intro:'报告期内',hi1:'收入增长 18%',bridge:'同期',hi2:'利润增长 4%',tail:'主要受成本影响',source:'虚构财报示例'}]],
'07':[
 ['选题到发布',{items:'找选题\n写脚本\n拍摄\n剪辑\n发布',demo:'内容生产',detail:'从选题到上线',check:false}],
 ['上线验收',{items:'提交\n验收',demo:'上线前最后一步',detail:'复查页面和数据',pointer:false,barH:108}]],
'08':[
 ['客户追问',{ask:'这台咖啡机好清洗吗',reply:'接水盘可以拆洗',again:'奶管也能拆吗',result:'追问真正的使用成本'}],
 ['单轮指令',{ask:'把评论按出现频率排序',reply:'已提取三个常见问题',again:'',result:'先说清楚交付标准',tilt:0}]],
'10':[
 ['产品拆解',{title:'咖啡机实测',item1:'萃取表现',item2:'漏水风险',item3:'同价位对比',result:'再做选择',trend:'',dash:false}],
 ['两项测评',{title:'购买前先看',item1:'出杯速度',item2:'日常清洁',result:'按需选择',trend:'42,41,39,39,36',count:2,glass:false}]],
'13':[
 ['圆环完成度',{title:'本周交付进度',primary:'已完成',other:'待交付',from:0,pct:75,hole:66,flat:100,counter:true,source:'示例  /  共 20 件'}],
 ['返工率下降',{title:'返工占比变化',primary:'需返工',other:'验收通过',from:42,pct:8.5,clockwise:false,angle:90,counter:true,source:'示例  /  同一验收标准'}]],
'14':[
 ['读书摘要',{title:'阅读笔记',topic:'把书里的方法用起来',caption:'',left:'一句话总结',right:'试一次',grid:false}],
 ['改稿批注',{title:'初稿',topic:'新品发布文案',caption:'',left:'先写场景',right:'补上数据',gap:-42,drop:false}]],
'17':[
 ['渠道对照',{title:'不同渠道如何比',verb:'看',one:'自然流量',two:'广告流量',output:'成交成本',rule:'统一统计周期'}],
 ['角色交接',{title:'谁来核对成片',verb:'由',one:'剪辑师',two:'制片人',output:'按表验收',rule:'',bar:false,distance:76}]],
'18':[
 ['增配无改善',{title:'设备翻倍之后',a:2,first:'台设备',b:4,second:'台设备',name:'产出',result:'8 件',boxText:'交付未变',cols:4}],
 ['扩容展示',{title:'系统扩容',a:8,first:'个节点',b:96,second:'个节点',name:'目标',result:'1 秒',boxText:'响应时间',cols:12}]],
'20':[
 ['选型结论',{title:'工具怎么选',level1:'明确需求',level2:'实测成本',level3:'验收输出',left:'看功能\n能做什么\n能否集成',right:'看成本\n学习时间\n长期费用',core:'工具\n选型',end:'先试用\n再复盘\n最后决定'}],
 ['复盘转场',{title:'这次哪里没做好',level1:'定目标',level2:'看结果',level3:'找差距',left:'保留\n有效做法\n记录条件',right:'改进\n失败环节\n定位原因',core:'项目\n复盘',end:'下一轮\n落实到人\n定好时间',glitch:40,arc:68}]]
}
