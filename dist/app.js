'use strict';
const $=id=>document.getElementById(id);
const columnDefinitions=[['sim_return','累计收益率 %','含历轮已实现及当前浮动盈亏，以初始1万美元为分母。'],['sim_capital','本轮投资额','卖出后资金全额复投，允许模拟碎股，不计费用分红。'],['sim_trade_pnl','本轮盈亏','本行显示最新一轮；累计盈亏包含历史。'],
["sim_status", "模拟状态", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_start", "Lead起始日", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_buy_date", "模拟买入日", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_buy", "买入价", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_qty", "股数", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_sell_date", "模拟卖出日", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_sell", "卖出/估值价", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],["sim_pnl", "盈亏美元", "最近一次Lead形成后的次日开盘买入整股，预算1万美元；吊灯22日×3ATR滚动原始线，使用前日止损，跳空按开盘；不计费用、分红。"],
["entry_structure", "候选结构", "辅助规则识别的内包日、收紧或回调支撑。"],
["entry_trigger", "候选触发价", "依据检查日前一完整日结构计算；不是即时买入指令。"],
["entry_invalidation", "候选失效价", "对应已完成结构的低点。"],
["entry_distance", "距触发价 %", "（候选触发价÷检查日收盘−1）×100%。"],
["entry_risk", "结构风险 %", "（触发价−失效价）÷触发价×100%。"],
["entry_asof", "结构依据日期", "结构截至此日；下一根完整日K只用于检查状态。"],
["entry_state", "触发状态", "已突破/失效按完整日高低价判断；同日双触及不推断先后。"],
["entry_basis", "候选判断说明", "结构日期、检查日期及辅助规则边界。"],
 ['symbol','代码','交易所证券代码。'],['security_name','公司名称','数据源提供的证券名称。'],['group','均线组','Lead：EMA9>EMA21>EMA50；Lag相反；Mediocre：EMA21高于或低于另外两线。'],['lead_days','连续多头天数','连续满足 EMA9 > EMA21 > EMA50 的完整交易日数，首日计1；非Lead或未能核对显示—。'],
 ['close','收盘 / 快照价','Potent使用完整日收盘；其余使用所发布扫描快照价格。不是实时行情。'],['change','涨跌 %','选股快照中的日涨跌百分比。'],['setup_status','辅助阶段','完整日K结构观察阶段，属于自定辅助规则，并非Martin本人公式。'],
 ['setup_distance','距突破位 %','（结构参考突破位÷完整日收盘−1）×100%。'],['setup_trigger','参考突破位','最新完整日高点，或仅按三日收紧识别时的三日最高价。'],['setup_invalidation','参考失效位','最新完整日低点，或仅按三日收紧识别时的三日最低价。不是固定止损指令。'],['setup_risk','参考风险 %','（突破位−失效位）÷突破位×100%，未含滑点和费用。'],
 ['market_cap_basic','市值 / 亿美元','Potent上一日市值可能按当前股数和历史价格回推估算。'],['Volatility.W','周波动 %','数据源周波动率，不等于ADR20；Potent门槛>3.5%。'],['Value.Traded','日成交额 / 百万','Potent为完整日成交额；其余模式为当日扫描快照。'],['average_volume_10d_calc','10日均量 / 万股','十日平均成交股数。'],['Value.Traded|1W','周成交额 / 百万','Leader门槛>300百万美元。'],['Perf.1M','月表现 %','数据源近一月价格表现；Leader默认按它降序。'],['premarket_change','盘前涨幅 %','Premarket默认按它降序，没有额外最小涨幅限制。'],['scan_date','选股日期','选股快照所依据的日期。'],['setup_asof','分析日线日期','辅助参考位所使用的最后完整日线日期；可能与扫描日期不同。'],['history_last_seen','最后入选日期','最后一次记录该证券通过当前模式的UTC日期，不是实际移出日期。'],['sector','行业','数据源行业分类。'],['setup_reason','辅助判断依据','结构阶段的判断理由，或未能分析的具体原因。']
];
let snapshot,mode='Potent',historyView=false,sort=null,selected=null,shown=[],dragged=null;
let order=columnDefinitions.map(c=>c[0]);
try{const saved=JSON.parse(localStorage.getItem('martin-column-order'));if(Array.isArray(saved)&&saved.every(x=>typeof x==='string'))order=[...new Set([...saved.filter(k=>order.includes(k)),...order])];}catch{}
order=order.filter(k=>k!=='lead_days');order.splice(order.indexOf('group')+1,0,'lead_days');
const fmt=(v,d=2)=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
function valueText(row,key){if(key==='lead_days')return row[key]??'—';const scale={'market_cap_basic':1e8,'Value.Traded':1e6,'average_volume_10d_calc':1e4,'Value.Traded|1W':1e6};const v=row[key];if(key==='history_last_seen')return v?String(v).slice(0,10):'—';return typeof v==='number'?fmt(v/(scale[key]||1)):v??'—';}
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function sortedRows(rows){
 if(!sort)return rows;
 const [key,desc]=sort;return [...rows].sort((a,b)=>{const av=a[key],bv=b[key],am=av==null||av===''||typeof av==='number'&&!Number.isFinite(av),bm=bv==null||bv===''||typeof bv==='number'&&!Number.isFinite(bv);if(am||bm)return am===bm?0:am?1:-1;const result=typeof av==='number'&&typeof bv==='number'?av-bv:String(av).localeCompare(String(bv),'zh-CN',{numeric:true});return desc?-result:result;});
}
function render(){
 const preset=snapshot.modes[mode],all=preset.current,ids=new Set(all.map(r=>r.symbol));
 let rows=historyView?preset.history.filter(r=>!ids.has(r.symbol)):all;
 const query=$('search').value.trim().toLowerCase();
 rows=rows.filter(r=>(!query||`${r.symbol} ${r.security_name}`.toLowerCase().includes(query))&&($('group').value==='全部'||r.group===$('group').value)&&(!$('small').checked||Number.isFinite(r.market_cap_basic)&&r.market_cap_basic<5e9));
 if($('priority').value==='setup'&&!historyView&&!sort)rows=[...rows].sort((a,b)=>(a.setup_tier??9)-(b.setup_tier??9)||(a.setup_sort_distance??Infinity)-(b.setup_sort_distance??Infinity)||(a.setup_risk??Infinity)-(b.setup_risk??Infinity)||a.symbol.localeCompare(b.symbol));
 if(mode==='Potent'&&!historyView&&!sort&&$('priority').value==='original')rows=[...rows].sort((a,b)=>(a.lead_days??Infinity)-(b.lead_days??Infinity));
 if(mode==='模拟股票'&&!sort)rows=[...rows].sort((a,b)=>(b.sim_return??-Infinity)-(a.sim_return??-Infinity));
 shown=sortedRows(rows);
 $('simSummary').hidden=mode!=='模拟股票';if(mode==='模拟股票'){const valid=all.filter(r=>Number.isFinite(r.sim_value));const total=valid.reduce((n,r)=>n+r.sim_value,0),base=valid.length*10000;$('simSummary').textContent=`2026-11-01起模拟　总收益 $${fmt(total-base)}　总投资额 $${fmt(base)}　总收益率 ${base?fmt((total/base-1)*100):'—'}%　已计 ${valid.length}/${all.length} 只（缺行情不计入）`;}
 $('count').textContent=shown.length.toLocaleString();$('modeName').textContent=mode;$('listTitle').textContent=`${mode} ${historyView?'历史移出名单':'观察名单'}`;$('viewBadge').textContent=mode==='自选池'?'本机自选':historyView?'历史快照':'当前候选';$('history').textContent=historyView?'显示当前选择股票':'历史移出名单';$('rule').textContent=historyView?'历史入选快照，非当前行情。未入选也可能因字段缺失；辅助参考位请重新复核。':preset.rule;
 for(const b of $('modes').children)b.classList.toggle('active',b.dataset.mode===mode);
 const head=$('headings');head.replaceChildren();
 for(const key of order.filter(k=>mode==='模拟股票'?['symbol','sim_status','sim_start','sim_buy_date','sim_buy','sim_qty','sim_sell_date','sim_sell','sim_pnl','sim_return','sim_capital','sim_trade_pnl'].includes(k):!k.startsWith('sim_'))){const def=columnDefinitions.find(c=>c[0]===key);const th=node('th',def[1]+(sort?.[0]===key?(sort[1]?' ↓':' ↑'):''));th.scope='col';th.title=def[2]+' 点击排序；按住拖动可调整栏目位置。';th.draggable=true;th.tabIndex=0;th.setAttribute('aria-sort',sort?.[0]===key?(sort[1]?'descending':'ascending'):'none');const apply=()=>{sort=[key,sort?.[0]===key?!sort[1]:false];render();};th.addEventListener('click',apply);th.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();apply();}});th.addEventListener('dragstart',e=>{dragged=key;e.dataTransfer.setData('text/plain',key);e.dataTransfer.effectAllowed='move';});th.addEventListener('dragover',e=>{e.preventDefault();th.classList.add('drag-over');});th.addEventListener('dragleave',()=>th.classList.remove('drag-over'));th.addEventListener('drop',e=>{e.preventDefault();if(!dragged||dragged===key)return;const target=order.indexOf(key);order.splice(order.indexOf(dragged),1);order.splice(target,0,dragged);try{localStorage.setItem('martin-column-order',JSON.stringify(order));}catch{}dragged=null;render();});head.append(th);}
 if(mode==='模拟股票')head.append(node('th','历史记录'));
 const body=$('stocks');body.replaceChildren();
 for(const row of shown){const tr=node('tr');tr.classList.toggle('selected',row.symbol===selected);tr.tabIndex=0;tr.setAttribute('aria-selected',String(row.symbol===selected));for(const key of order.filter(k=>mode==='模拟股票'?['symbol','sim_status','sim_start','sim_buy_date','sim_buy','sim_qty','sim_sell_date','sim_sell','sim_pnl','sim_return','sim_capital','sim_trade_pnl'].includes(k):!k.startsWith('sim_'))){const td=node('td');if(key==='group'){td.append(node('span',valueText(row,key),'group'));}else td.textContent=valueText(row,key);if(key==='security_name')td.className='name';if(['change','Perf.1M','premarket_change'].includes(key)&&Number.isFinite(row[key]))td.className=row[key]>=0?'positive':'negative';td.title=String(valueText(row,key));tr.append(td);}if(mode==='模拟股票'){const td=node('td');if(row.sim_history?.length){const button=node('button','历史记录');button.onclick=e=>{e.stopPropagation();const target=$('helpContent');target.replaceChildren(node('h3',row.symbol+' 模拟历史'));const table=node('table');const h=node('tr');for(const t of ['Lead起始','买入日','买入价','投资额','卖出日','卖出价','盈亏'])h.append(node('th',t));table.append(h);for(const record of row.sim_history){const r=node('tr');for(const k of ['sim_start','sim_buy_date','sim_buy','sim_capital','sim_sell_date','sim_sell','sim_trade_pnl'])r.append(node('td',typeof record[k]==='number'?fmt(record[k]):record[k]??'—'));table.append(r);}target.append(table);$('dialog').showModal();};td.append(button);}tr.append(td);}tr.addEventListener('click',()=>selectStock(row));tr.addEventListener('keydown',e=>{if(e.key==='Enter')selectStock(row);});body.append(tr);}
 if(!shown.length){const tr=node('tr');const td=node('td',historyView?'暂没有历史移出记录；历史会随每天更新逐步积累。':'没有符合当前筛选的股票。','empty-row');td.colSpan=order.length;tr.append(td);body.append(tr);}
 $('results').textContent=`${shown.length} 只股票 · ${historyView?'历史入选快照':'已发布扫描结果'} · ${preset.missing} 只扫描字段不足`;
 if(!shown.some(r=>r.symbol===selected)){selected=null;if(shown.length)selectStock(shown[0]);else{++chartToken;tvRow=null;clearTimeout(tvTimer);$('tvMount').replaceChildren();clearChart('当前名单没有股票');}}
}
let chartData=[],chartPayload=null,chartToken=0,start=0,end=0,hoverIndex=null,period=365,geometry=null,drag=null;
const canvas=$('chart'),ctx=canvas.getContext('2d');
function clearChart(message){chartData=[];chartPayload=null;$('chartEmpty').textContent=message;$('chartEmpty').hidden=false;$('ohlc').textContent='暂无当前股票行情';$('chartSource').textContent='图表仅提供已发布的历史行情；不以模拟数据替代。';$('range').textContent='滚轮缩放 · 拖动平移';drawChart();}
async function selectStock(row){
 selected=row.symbol;syncTradingView(row);const token=++chartToken;$('chartSymbol').textContent=row.symbol;$('chartName').textContent=row.security_name||'';[...$('stocks').children].forEach((tr,i)=>{tr.classList.toggle('selected',shown[i]?.symbol===selected);tr.setAttribute('aria-selected',String(shown[i]?.symbol===selected));});clearChart('加载已发布K线…');
 if(!row.chart){clearChart('该股票暂无有效日K：'+(row.chart_error||row.setup_reason||'数据源未返回行情或代码需核对')+'。名单保留，后续更新重试。');return;}
 try{const response=await fetch(row.chart);if(!response.ok)throw Error('图表文件不可用');const payload=await response.json();const data=payload.charts?.[row.symbol]??payload;if(token!==chartToken)return;chartPayload=data;chartData=data.rows;if(!chartData?.length)throw Error('历史行情为空');$('chartEmpty').hidden=true;$('chartSource').textContent=`${data.source} · 截至 ${chartData.at(-1).date} · ${data.adjustment}${data.warning?' · '+data.warning:''} · ${row.entry_basis||''} · ${row.entry_state||'候选待分析'} / 触发 ${fmt(row.entry_trigger)} / 失效 ${fmt(row.entry_invalidation)}`;setPeriod(period);}
 catch(error){if(token===chartToken)clearChart(`图表加载失败：${error.message}。请稍后重新选择。`);}
}
function setPeriod(days){period=days;if(!chartData.length)return;const cutoff=days===null?'0000-00-00':new Date(new Date(chartData.at(-1).date+'T12:00:00Z').getTime()-days*86400000).toISOString().slice(0,10);start=chartData.findIndex(r=>r.date>=cutoff);if(start<0)start=0;end=chartData.length;hoverIndex=null;for(const b of $('periods').children)b.classList.toggle('active',String(days??'all')===b.dataset.days);drawChart();}
function drawChart(){
 const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.max(1,rect.width),h=Math.max(1,rect.height);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#111c28';ctx.fillRect(0,0,w,h);if(!chartData.length||end<=start)return;
 const left=12,right=w-65,top=12,bottom=h-74,volTop=h-62,volBottom=h-23,visible=chartData.slice(start,end),prices=visible.flatMap(r=>[r.high,r.low,r.ema9,r.ema21,r.ema50]).filter(Number.isFinite);let lo=Math.min(...prices),hi=Math.max(...prices);const padding=(hi-lo||hi*.02)*.025;lo-=padding;hi+=padding;const step=(right-left)/visible.length,x=i=>left+(i-start+.5)*step,y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);geometry={left,right,top,bottom,step,lo,hi,w,h};
 ctx.font='9px -apple-system,Segoe UI,sans-serif';ctx.textBaseline='middle';ctx.strokeStyle='#20303e';ctx.lineWidth=.6;for(let i=0;i<=4;i++){const yp=top+(bottom-top)*i/4;ctx.beginPath();ctx.moveTo(left,yp);ctx.lineTo(right,yp);ctx.stroke();ctx.fillStyle='#60788c';ctx.fillText(fmt(hi-(hi-lo)*i/4),right+9,yp);}
 const maxVol=Math.max(1,...visible.map(r=>r.volume||0));
 for(let i=start;i<end;i++){const r=chartData[i],color=r.close>=r.open?'#3caa8d':'#ce737b',xp=x(i);ctx.strokeStyle=color;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(xp,y(r.high));ctx.lineTo(xp,y(r.low));ctx.stroke();ctx.fillStyle=color;const body=Math.max(1,Math.min(step*.62,13));ctx.fillRect(xp-body/2,Math.min(y(r.open),y(r.close)),body,Math.max(1,Math.abs(y(r.open)-y(r.close))));if(Number.isFinite(r.volume)){ctx.globalAlpha=.3;const vh=(r.volume/maxVol)*(volBottom-volTop);ctx.fillRect(xp-body/2,volBottom-vh,body,vh);ctx.globalAlpha=1;}}
 for(const [key,color] of [['ema9','#50a0e8'],['ema21','#e5a956'],['ema50','#ae86ce']]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=.8;let first=true;for(let i=start;i<end;i++){const v=chartData[i][key];if(!Number.isFinite(v))continue;if(first){ctx.moveTo(x(i),y(v));first=false;}else ctx.lineTo(x(i),y(v));}ctx.stroke();}
 const annotations=chartPayload?.supertrend;
 if(annotations){
  const dates=new Map(chartData.map((r,i)=>[r.date,i]));
  ctx.save();ctx.lineWidth=1.2;let prev=null;
  for(const point of annotations.lines||[]){const i=dates.get(point.date);if(i===undefined||i<start||i>=end){prev=null;continue;}if(prev&&prev.trend===point.trend){ctx.strokeStyle=point.trend?'#58d8a6':'#ff8686';ctx.beginPath();ctx.moveTo(x(prev.i),y(prev.price));ctx.lineTo(x(i),y(point.price));ctx.stroke();}prev={...point,i};}ctx.restore();
 }

 ctx.fillStyle='#60788c';ctx.textAlign='center';for(let t=0;t<5;t++){const i=Math.min(end-1,start+Math.floor((end-start-1)*t/4));ctx.fillText(chartData[i].date,x(i),h-9);}ctx.textAlign='left';
 const high=visible.reduce((a,b)=>a.high>=b.high?a:b),low=visible.reduce((a,b)=>a.low<=b.low?a:b);$('range').textContent=`${visible[0].date} — ${visible.at(-1).date} · 高 ${fmt(high.high)} / 低 ${fmt(low.low)}`;
 if(hoverIndex!==null&&hoverIndex>=start&&hoverIndex<end){ctx.setLineDash([3,3]);ctx.strokeStyle='#5c7488';ctx.beginPath();ctx.moveTo(x(hoverIndex),top);ctx.lineTo(x(hoverIndex),volBottom);ctx.stroke();ctx.setLineDash([]);}
 const r=chartData[hoverIndex??end-1];$('tradeInfo').textContent='Supertrend ATR10 × 3：绿线多头，红线空头；仅趋势参考，不显示买卖标签。';$('ohlc').textContent=`${r.date}  O ${fmt(r.open)}  H ${fmt(r.high)}  L ${fmt(r.low)}  C ${fmt(r.close)}  V ${r.volume===null?'缺失':fmt(r.volume,0)}`;
}
canvas.addEventListener('wheel',e=>{if(!chartData.length||!geometry)return;e.preventDefault();const ratio=Math.max(0,Math.min(1,(e.offsetX-geometry.left)/(geometry.right-geometry.left))),size=end-start,newSize=Math.max(Math.min(10,chartData.length),Math.min(chartData.length,Math.round(size*(e.deltaY<0?.8:1.25)))),anchor=start+ratio*size;start=Math.max(0,Math.min(chartData.length-newSize,Math.round(anchor-ratio*newSize)));end=start+newSize;hoverIndex=null;drawChart();},{passive:false});
canvas.addEventListener('pointerdown',e=>{if(!chartData.length)return;canvas.focus();canvas.setPointerCapture(e.pointerId);drag={x:e.offsetX,start,end};});
canvas.addEventListener('pointermove',e=>{if(!geometry||!chartData.length)return;if(drag){const shift=Math.round((drag.x-e.offsetX)/geometry.step);start=Math.max(0,Math.min(chartData.length-(drag.end-drag.start),drag.start+shift));end=start+drag.end-drag.start;hoverIndex=null;}else hoverIndex=Math.max(start,Math.min(end-1,start+Math.floor((e.offsetX-geometry.left)/geometry.step)));drawChart();});
canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('pointerleave',()=>{if(!drag){hoverIndex=null;drawChart();}});new ResizeObserver(drawChart).observe(canvas.parentElement);
document.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown'].includes(e.key)||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||$('dialog').open||!shown.length)return;e.preventDefault();const index=shown.findIndex(r=>r.symbol===selected),next=Math.max(0,Math.min(shown.length-1,index+(e.key==='ArrowDown'?1:-1)));selectStock(shown[next]);$('stocks').children[next]?.scrollIntoView({block:'nearest'});});
for(const b of $('periods').children)b.addEventListener('click',()=>setPeriod(b.dataset.days==='all'?null:Number(b.dataset.days)));
for(const id of ['search','group','small','priority'])$(id).addEventListener(id==='search'?'input':'change',()=>{if(id==='priority')sort=null;render();});
$('reset').addEventListener('click',()=>{sort=null;$('priority').value='original';render();});$('history').addEventListener('click',()=>{historyView=!historyView;render();});
$('export').addEventListener('click',()=>{const escape=v=>'"'+String(v??'').replace(/^([=+@\t\r])/,'\'$1').replaceAll('"','""')+'"';const text='\ufeff'+[order.map(k=>escape(columnDefinitions.find(c=>c[0]===k)[1])).join(','),...shown.map(r=>order.map(k=>escape(valueText(r,k))).join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`Martin_${mode}_${historyView?'history':'current'}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
function showHelp(){const target=$('helpContent');target.replaceChildren();for(const [name,preset]of Object.entries(snapshot?.modes||{})){target.append(node('h3',name),node('p',preset.rule));}const sections=[['如何使用','选择扫描策略 → 筛选均线组 → 点击股票看图。点击栏目名称切换升降序，按住拖动调整栏目位置。恢复初始排序只恢复股票排列，保留栏目位置。↑↓换股票，滚轮缩放，按住图表拖动平移。'],['辅助排序不是Martin本人公式','使用完整日线判断收盘>EMA21>EMA50、EMA9/21附近支撑、内包日或收紧结构。就绪候选要求参考风险0至5%。同阶段按距突破位/ADR20，再按风险排序。所有阈值是程序辅助规则，不代表买点或成功概率。'],['历史移出名单','显示历次保存中曾通过同一扫描模式、当前已不在完整候选名单的股票。历史视图保留当时价格与日期；辅助分析按所发布日线计算，请区分选股日期、结构依据日期和检查日期。切换不重新计算或联网扫描，点击股票只读取网站已发布的K线文件。'],['更新与数据覆盖','每日北京时间07:40计划更新（美国夏令时收盘后3小时40分，冬令时后2小时40分）；实际可能延迟。失败保留上次页面，以最后成功更新时间和完整交易日为准。覆盖美国交易所目录，默认不含ETF、OTC及已退市证券；部分证券无行情或字段缺失，不代表100%覆盖。'],['历史K线','免费分享版没有实时价格。已发布K线可离线于行情源查看；未获取的股票明确显示缺失。历史行情源、截止日、复权口径分别标注。仅完整日线，不把未收盘价格作为选股依据。']];for(const [title,text]of sections)target.append(node('h3',title),node('p',text));$('dialog').showModal();}
$('help').addEventListener('click',showHelp);$('about').addEventListener('click',showHelp);$('closeDialog').addEventListener('click',()=>$('dialog').close());$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close();});
let tvEnabled=false,tvRow=null,tvTimer=null;
function tradingViewSymbol(row){
 if(row.ticker&&row.ticker.includes(':'))return row.ticker;
 const known={QNDX:'NASDAQ',SMH:'NASDAQ',IGV:'AMEX',IVV:'AMEX',SOXQ:'NASDAQ',ARKQ:'AMEX',ARKK:'AMEX',DRAM:'CBOE',TLT:'NASDAQ',UCO:'AMEX',IBIT:'NASDAQ'};
 return known[row.symbol]?known[row.symbol]+':'+row.symbol:row.symbol;
}
function syncTradingView(row){
 tvRow=row;if(!tvEnabled)return;
 clearTimeout(tvTimer);tvTimer=setTimeout(()=>mountTradingView(row),150);
}
function mountTradingView(row){
 if(!tvEnabled||row!==tvRow)return;
 const symbol=tradingViewSymbol(row),mount=$('tvMount');mount.replaceChildren();
 $('tvExternal').href='https://www.tradingview.com/chart/?symbol='+encodeURIComponent(symbol);
 $('tvNotice').textContent=row.symbol+' · TradingView独立行情，可能有延迟；EMA按当前周期计算。可在指标设置中核对9/21/50参数。';
 const container=node('div');container.id='tvEmbeddedChart';container.style.height='100%';mount.append(container);
 const create=()=>{if(!tvEnabled||row!==tvRow||!container.isConnected)return;try{new TradingView.widget({container_id:container.id,autosize:true,symbol,interval:$('tvInterval').value,timezone:'America/New_York',theme:'dark',style:'1',locale:'zh_CN',allow_symbol_change:false,hide_side_toolbar:false,enable_publishing:false,studies_overrides:{'moving average exponential.0.plot.color':'#50a0e8','moving average exponential.1.plot.color':'#e5a956','moving average exponential.2.plot.color':'#ae86ce'},studies:[{id:'MAExp@tv-basicstudies',inputs:{length:9}},{id:'MAExp@tv-basicstudies',inputs:{length:21}},{id:'MAExp@tv-basicstudies',inputs:{length:50}},{id:'Supertrend@tv-basicstudies',inputs:{atrPeriod:10,factor:3}}]});}catch(error){$('tvNotice').textContent='TradingView加载失败，可切回本地图表或在新窗口打开。';}};
 if(window.TradingView){create();return;}
 const script=document.createElement('script');script.src='https://s3.tradingview.com/tv.js';script.onload=create;script.onerror=()=>{$('tvNotice').textContent='TradingView未能加载，请检查网络；本地图表仍可使用。';};container.append(script);
}
function switchChart(enabled){
 tvEnabled=enabled;$('tvPanel').hidden=!enabled;document.querySelector('.chart-panel').hidden=enabled;$('tvIntervalLabel').hidden=!enabled;$('tvExternal').hidden=!enabled;$('tvChartButton').setAttribute('aria-pressed',String(enabled));$('localChartButton').setAttribute('aria-pressed',String(!enabled));
 if(enabled&&tvRow)syncTradingView(tvRow);else if(!enabled){clearTimeout(tvTimer);$('tvMount').replaceChildren();drawChart();}
}
$('localChartButton').addEventListener('click',()=>switchChart(false));$('tvChartButton').addEventListener('click',()=>switchChart(true));$('tvInterval').addEventListener('change',()=>{if(tvRow)syncTradingView(tvRow);});
async function init(){try{const response=await fetch('data/manifest.json',{cache:'no-cache'});if(!response.ok)throw Error(`HTTP ${response.status}`);snapshot=await response.json();delete snapshot.modes['Potent盘中'];try{installWatchlist();}catch(error){console.error('自选池初始化失败',error);$('loadError').hidden=false;$('loadError').textContent='自选池暂不可用：'+error.message+'；原有观察池仍可使用。';}for(const [name,preset]of Object.entries(snapshot.modes)){const b=node('button');b.dataset.mode=name;b.title=preset.rule;b.append(node('span',name),node('small',preset.current.length));b.addEventListener('click',()=>{mode=name;historyView=false;sort=null;render();});$('modes').append(b);}$('session').textContent=snapshot.complete_session||'未提供';$('coverage').textContent=`${snapshot.matched.toLocaleString()} / ${snapshot.scope.toLocaleString()}`;$('unmatched').textContent=`${snapshot.unmatched} 只未匹配`;const updated=new Date(snapshot.fetched);$('updated').textContent=Number.isNaN(updated.getTime())?snapshot.fetched:updated.toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});const stale=Date.now()-updated.getTime()>72*3600*1000;$('freshness').textContent=stale?'快照超过72小时，请留意日期':`已发布 · ${snapshot.chart_count} 只K线`;const missingHistory=snapshot.history_health?.missing_current||[];if(missingHistory.length){$('loadError').hidden=false;$('loadError').textContent=`本次名单已更新，${missingHistory.length}只候选暂无日K：${missingHistory.slice(0,15).join('、')}。其他股票正常显示；缺失行情下次重试。`;}const cachedDirs=Object.entries(snapshot.directory_status||{}).filter(([k,v])=>v.cached);if(cachedDirs.length){$('loadError').hidden=false;$('loadError').textContent='交易所目录临时使用缓存：'+cachedDirs.map(([k,v])=>k+' '+v.date).join('；')+'。新上市/退市变动可能延迟；行情日期另见图表。';}render();}catch(error){$('loadError').hidden=false;$('loadError').textContent=`选股快照读取失败：${error.message}。请刷新页面重试。`;$('results').textContent='无法读取数据';clearChart('尚无可用数据');}}
init();

function installWatchlist(){
 const key='martin-watchlist-v1';let codes=[];
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))codes=[...new Set(saved.filter(v=>typeof v==='string'))];}catch{}
 const available=new Map();for(const preset of Object.values(snapshot.modes))for(const row of [...preset.history,...preset.current])available.set(row.symbol,row);
 for(const row of snapshot.watchlist||[])available.set(row.symbol,row);
 let simulations;try{simulations=JSON.parse(localStorage.getItem('martin-simulations-v1')||'null');}catch{}if(!Array.isArray(simulations))simulations=["TSLA", "CBOE", "TARS", "EXTR", "ZETA", "MWH", "GEO", "CGON", "SAIL", "EWTX", "FROG", "DUOL", "ADPT", "XMTR", "AXGN", "ORKA", "TIGO", "MRX", "ARMK", "SKYA", "CAKE", "TUNTSK", "ATEN", "INSM"];
 const simPool={rule:'2026-11-01起，每只初始1万美元；此前只热身，不承接旧仓，期间新形成Lead后次日开盘全额投入（模拟碎股）；吊灯22×3ATR当日触及退出，前日线已知；跳空按开盘。卖出资金逐轮全额复投，不计费用。历史按已发布日线重建。',current:[],history:[],missing:0};snapshot.modes['模拟股票']=simPool;
 const rebuildSim=()=>{simPool.current=simulations.map(symbol=>available.get(symbol)||{symbol,sim_status:'未发布行情／代码待核对'});};rebuildSim();
 $('addSimulation').onclick=()=>{if(!selected)return;if(!simulations.includes(selected))simulations.push(selected);try{localStorage.setItem('martin-simulations-v1',JSON.stringify(simulations));}catch{}rebuildSim();$('watchFeedback').textContent=selected+' 已添加模拟';for(const b of $('modes').children)if(b.dataset.mode==='模拟股票')b.querySelector('small').textContent=simulations.length;};
 const pool={rule:'个人自选，仅保存于本浏览器；不是策略筛选结果。仅网站已发布的股票有日K。',current:[],history:[],missing:0};snapshot.modes['自选池']=pool;delete snapshot.modes['模拟股票'];snapshot.modes['模拟股票']=simPool;
 const rebuild=()=>{pool.current=codes.map(symbol=>available.get(symbol)||{symbol,security_name:'自选代码·未发布行情',entry_state:'未发布日K',entry_basis:'当前网站无此代码的行情；需由维护者加入云端下载名单，浏览器添加不会自动上传。'});};rebuild();
 const controls=node('div');controls.style.cssText='display:flex;gap:8px;padding:8px;flex-wrap:wrap';
 const input=node('input');input.placeholder='自选代码，例如 TSLA NVDA';input.setAttribute('aria-label','添加自选股票代码');
 const save=(stay=false)=>{try{localStorage.setItem(key,JSON.stringify(codes));}catch{alert('浏览器未允许保存，关闭后名单可能丢失。');}rebuild();if(!stay){mode='自选池';historyView=false;sort=null;render();}for(const b of $('modes').children)if(b.dataset.mode==='自选池')b.querySelector('small').textContent=codes.length;};
 const add=node('button','添加自选');add.title='输入代码，以空格或逗号分隔。未知代码可保存但没有已发布日K。';add.onclick=()=>{const items=input.value.toUpperCase().split(/[\s,，;；]+/).filter(Boolean);if(items.some(v=>! /^[A-Z0-9.$^/\-]{1,20}$/.test(v))){alert('请填写有效的股票代码。');return;}codes=[...new Set([...codes,...items])];input.value='';save();};
 input.addEventListener('keydown',e=>{if(e.key==='Enter')add.click();});
 const remove=node('button','移除当前自选');remove.title='从个人自选名单中移除当前选中的股票。';remove.onclick=()=>{if(mode!=='自选池'||!selected)return;codes=codes.filter(v=>v!==selected);save();};
 $('addSelectedWatch').onclick=()=>{const row=shown.find(r=>r.symbol===selected);if(!row){$('watchFeedback').textContent='请先选择一只股票';return;}if(codes.includes(row.symbol)){$('watchFeedback').textContent=row.symbol+' 已在自选池';return;}codes.push(row.symbol);save(true);$('watchFeedback').textContent=row.symbol+' 已添加';};
 controls.append(input,add,remove);$('modes').after(controls);
}
