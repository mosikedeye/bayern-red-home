/* Player data center: presentation data is calculated from the existing verified snapshots. */
const dcMetrics={
 goals:{label:'进球',rank:'射手榜',unit:'球'},
 assists:{label:'助攻',rank:'助攻榜',unit:'次'},
 mins:{label:'出场时间',rank:'出场时间榜',unit:'分钟'},
 apps:{label:'出场次数',rank:'出场次数榜',unit:'场'}
};
const dcState={season:'2026/27',metric:'goals',position:'all',a:'Harry Kane',b:'Michael Olise'};
const dcGoalAliases={
 'D. Upamecano':'Dayot Upamecano','M. Olise':'Michael Olise','Aleksandar Pavlovic':'Aleksandar Pavlović','H. Kane':'Harry Kane','J. Musiala':'Jamal Musiala','I. Saibari':'Ismael Saibari','N. Brown':'Nathaniel Brown','K. Laimer':'Konrad Laimer','S. Gnabry':'Serge Gnabry','J. Kimmich':'Joshua Kimmich','H. Ito':'Hiroki Ito','T. Bischof':'Tom Bischof','D. Daiber':'David Santos Daiber'
};
// Use only the official-snapshot time window: live results and older roster statistics are never mixed.
function dcGoalTotals(){
 const matches=past.filter(m=>m.finished&&m.date<=DATA_SNAPSHOT);
 if(!matches.length)return null;
 const goals=new Map(players.map(p=>[p.en,0]));
 for(const m of matches){
  const record=goalArchive.matches[matchKey(m)];
  if(!record?.complete||!Array.isArray(record.goals))return null;
  const home=record.goals.filter(g=>g.side==='home').length,away=record.goals.filter(g=>g.side==='away').length;
  if(home!==m.hs||away!==m.as)return null;
  for(const g of record.goals){
   if(g.ownGoal||(g.side==='home'?m.home:m.away)!=='FCB')continue;
   const name=String(g.player??'').trim(),en=dcGoalAliases[name]||name;
   if(!goals.has(en))return null; // unknown current or transferred player: retain separately verified official facts
   goals.set(en,goals.get(en)+1);
  }
 }
 // An inconclusive match archive must never overwrite the club's explicit statistics.
 if(players.some(p=>Number.isFinite(p.goals)&&p.goals!==goals.get(p.en)))return null;
 return {goals,matches:matches.length};
}
function dcDataset(season=dcState.season){
 if(season===CURRENT_SEASON){
  const derived=dcGoalTotals();
  return {season,current:true,scope:'本赛季官网一线队统计 · 正式比赛',derived,rows:players.map(p=>({...p,position:positions[p.pos],goals:derived?derived.goals.get(p.en):p.goals}))};
 }
 const a=playerArchive.seasons[season];
 return {season,current:false,scope:'该赛季德甲实际出场球员 · 仅联赛',derived:null,rows:a.players.map(p=>({...p,pos:Object.keys(positions).find(k=>positions[k]===p.position),mins:null,assists:null}))};
}
function dcRank(data,key=dcState.metric){
 return data.rows.filter(p=>(dcState.position==='all'||p.pos===dcState.position)&&Number.isFinite(p[key])).sort((a,b)=>b[key]-a[key]||b.apps-a.apps||a.name.localeCompare(b.name,'zh-CN')).map((p,i,arr)=>({...p,rank:!i?1:p[key]===arr[i-1][key]?arr.findIndex(q=>q[key]===p[key])+1:i+1}));
}
function dcFormat(n){return Number.isFinite(n)?fmt(n):'—'}
function dcPortrait(p,current,extra=''){
 return current? `<img class="dc-portrait ${extra}" src="assets/players/${p.number}.webp" alt="${esc(p.name)}" loading="lazy" width="384" height="384">` : `<div class="dc-portrait dc-number ${extra}" aria-hidden="true">${esc(p.number??'—')}</div>`;
}
function dcPlayerAction(p,current){return current?`data-player="${p.number}"`:`data-dc-career="${esc(p.en)}"`;}
function dcSelect(label,key,rows,current){
 return `<label class="dc-select-label">${label}<select data-dc-compare="${key}" aria-label="${label}">${rows.map(p=>`<option value="${esc(p.en)}" ${dcState[key]===p.en?'selected':''}>${esc(p.name)} · ${p.number??'—'}号</option>`).join('')}</select></label>`;
}
function dcComparison(data){
 const rowA=data.rows.find(p=>p.en===dcState.a)||data.rows[0],rowB=data.rows.find(p=>p.en===dcState.b&&p.en!==rowA.en)||data.rows.find(p=>p.en!==rowA.en)||rowA;
 dcState.a=rowA.en;dcState.b=rowB.en;
 const options=key=>Object.keys(dcMetrics).filter(k=>data.current||['goals','apps'].includes(k));
 const summary=p=>`<button class="dc-compare-person" ${dcPlayerAction(p,data.current)}>${dcPortrait(p,data.current)}<strong>${esc(p.name)}</strong><span>${p.number??'—'}号 · ${esc(p.position)}</span></button>`;
 return `<section class="panel dc-compare"><div class="dc-section-heading"><div><h2>球员对比</h2><p>在相同赛季、相同数据口径下选择两位球员。</p></div></div><div class="dc-pickers">${dcSelect('球员一','a',data.rows,data.current)}<span aria-hidden="true" class="dc-versus">对比</span>${dcSelect('球员二','b',data.rows,data.current)}</div><div class="dc-compare-players">${summary(rowA)}<span aria-hidden="true" class="dc-versus-marker">对</span>${summary(rowB)}</div><div class="dc-compare-rows">${options().map(k=>{
  const {label,unit}=dcMetrics[k],a=rowA[k],b=rowB[k],known=Number.isFinite(a)&&Number.isFinite(b),max=Math.max(1,Number.isFinite(a)?a:0,Number.isFinite(b)?b:0);
  return `<div class="dc-metric"><div class="dc-metric-values"><b>${dcFormat(a)}${Number.isFinite(a)?' '+unit:''}</b><span>${label}</span><b>${dcFormat(b)}${Number.isFinite(b)?' '+unit:''}</b></div>${known?`<div class="dc-metric-bars" aria-hidden="true"><div><i style="width:${a/max*100}%"></i></div><div><i style="width:${b/max*100}%"></i></div></div>`:'<p class="dc-missing">一方或双方数据暂未披露，不绘制推测比例。</p>'}</div>`;
 }).join('')}</div><p class="subtle dc-explain">位置不同可能承担不同任务，统计对比不代表球员能力高低。点击球员可查看生涯档案。</p></section>`;
}
function dcRankings(data){
 const key=dcState.metric,metric=dcMetrics[key],eligible=data.rows.filter(p=>dcState.position==='all'||p.pos===dcState.position),ranked=dcRank(data,key),unknown=eligible.length-ranked.length,max=Math.max(1,ranked[0]?.[key]||0);
 const winners=ranked.filter(p=>p[key]>0).slice(0,3);
 return `<section class="panel dc-ranking"><div class="dc-section-heading"><div><h2>${metric.rank}</h2><p>${esc(data.scope)} · ${ranked.length}/${eligible.length} 名球员有可核实数据</p></div><label class="dc-pos-label">位置<select data-dc-position aria-label="排行榜位置筛选">${[['all','全部位置'],...Object.entries(positions)].map(([v,l])=>`<option value="${v}" ${dcState.position===v?'selected':''}>${l}</option>`).join('')}</select></label></div><div class="dc-metric-tabs" aria-label="排行榜指标">${Object.entries(dcMetrics).map(([k,v])=>`<button class="chip" data-dc-metric="${k}" aria-pressed="${key===k}" ${!data.current&&['mins','assists'].includes(k)?'disabled title="历史赛季暂未收录此数据"':''}>${v.rank}</button>`).join('')}</div>${winners.length?`<div class="dc-podium">${winners.map(p=>`<button class="dc-leader ${p.rank===1?'dc-first':''}" ${dcPlayerAction(p,data.current)}><span class="dc-leader-rank">第 ${p.rank} 名</span>${dcPortrait(p,data.current)}<span class="dc-leader-name">${esc(p.name)}</span><span class="dc-leader-value"><strong>${dcFormat(p[key])}</strong> ${metric.unit}</span></button>`).join('')}</div>`:''}<div class="table-scroll dc-ranked-scroll" tabindex="0"><table class="table dc-ranked-table"><thead><tr><th scope="col">排名</th><th scope="col">球员</th><th scope="col">${metric.label}</th></tr></thead><tbody>${ranked.length?ranked.map(p=>`<tr><td>${p.rank}</td><td><button class="dc-row-player" ${dcPlayerAction(p,data.current)}>${dcPortrait(p,data.current,'dc-thumb')}<span><strong>${esc(p.name)}</strong><small>${p.number??'—'}号 · ${esc(p.position)}</small></span></button></td><td><div class="dc-ranking-cell"><b>${dcFormat(p[key])}</b><div class="dc-ranking-track" aria-hidden="true"><i style="width:${p[key]/max*100}%"></i></div></div></td></tr>`).join(''):`<tr><td colspan="3">该位置暂无已核实的${metric.label}数据。</td></tr>`}</tbody></table></div>${unknown?`<details class="dc-unknown"><summary>${unknown} 名球员该项数据尚未披露，未参与排名</summary><ul>${eligible.filter(p=>!Number.isFinite(p[key])).map(p=>`<li>${esc(p.name)}（${esc(p.position)}）</li>`).join('')}</ul></details>`:''}<p class="subtle dc-explain">同一数值并列排名，破折号代表未知而非零。历史赛季仅收录德甲进球与出场，不能与本赛季全部赛事直接比较。</p></section>`;
}
function playerDataCenter(){
 app.dataset.page='stats';setHeaderSeason();
 let data=dcDataset();if(!data.current&&['mins','assists'].includes(dcState.metric))dcState.metric='goals';
 const derived=data.derived? `基于 ${data.derived.matches} 场已核对完赛进球记录，排除对方乌龙球；与官网已披露进球逐项核对。`:'进球、助攻、出场时间与次数使用已核对的原始资料，未披露项目留空。';
 app.innerHTML=titleBlock('球员数据 · 赛季表现','球员数据中心','浏览球队内部排名，用同一口径比较两名球员。',`<label class="season-picker">赛季 <select data-dc-season aria-label="球员数据赛季">${seasonList.map(s=>`<option value="${s}" ${s===dcState.season?'selected':''}>${s}${s===CURRENT_SEASON?' · 本赛季':''}</option>`).join('')}</select></label>`)+
 `<div class="archive-bar"><span class="season-state ${data.current?'':'archive'}">${data.current?'进行中':'已结束'}</span><strong>${esc(data.scope)}</strong><span class="archive-info">${data.current?'核对日期 '+snap:'已归档历史赛季'}</span>${externalDataLink(data.current?SOURCES.team:playerArchive.seasons[data.season].source,'官方球员数据')}</div><div class="dc-layout"><div id="dc-ranking">${dcRankings(data)}</div><div id="dc-comparison">${dcComparison(data)}</div></div><p class="disclaimer">${data.current?derived+' 助攻、出场次数与分钟采用俱乐部官网快照，仅展示可明确核实的数值。': '历史排名采用德国足协德甲出场记录，未收录助攻与分钟，不推测。'} <a class="text-link" href="#sources">数据来源与说明</a></p>`;
}
function dcUpdateRegion(which){
 if(view!=='stats')return;
 const data=dcDataset();
 if(which==='ranking'){const el=document.querySelector('#dc-ranking');if(el)el.innerHTML=dcRankings(data)}
 if(which==='compare'){const el=document.querySelector('#dc-comparison');if(el)el.innerHTML=dcComparison(data)}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||view!=='stats')return;
 if(b.dataset.dcMetric){dcState.metric=b.dataset.dcMetric;dcUpdateRegion('ranking');document.querySelector('[data-dc-metric="'+dcState.metric+'"]')?.focus();}
 else if(b.hasAttribute('data-dc-career')){
  // The historical player dialog relies on selectedSeason; restore immediately after building it.
  const prev=selectedSeason;selectedSeason=dcState.season;showHistoricalPlayer(b.dataset.dcCareer);selectedSeason=prev;
 }
});
document.addEventListener('change',e=>{
 if(view!=='stats')return;let el=e.target;
 if(el.matches('[data-dc-season]')){dcState.season=el.value;dcState.position='all';playerDataCenter();document.querySelector('[data-dc-season]')?.focus();}
 else if(el.matches('[data-dc-position]')){dcState.position=el.value;dcUpdateRegion('ranking');document.querySelector('[data-dc-position]')?.focus();}
 else if(el.matches('[data-dc-compare]')){let key=el.dataset.dcCompare,other=key==='a'?'b':'a';if(el.value===dcState[other])dcState[other]=dcState[key];dcState[key]=el.value;dcUpdateRegion('compare');document.querySelector('[data-dc-compare="'+key+'"]')?.focus();}
});
