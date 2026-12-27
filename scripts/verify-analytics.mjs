import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
const root=path.join(path.dirname(new URL(import.meta.url).pathname),'../dist');
const ctx=vm.createContext({console,document:{addEventListener(){}},Intl});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['data','history','feature-data','zh','features','pitch'])run(fs.readFileSync(path.join(root,f+'.js'),'utf8'));
run(`const CURRENT_SEASON='2026/27',seasonList=[CURRENT_SEASON,'2025/26','2024/25','2023/24'],positions={GK:'门将',DF:'后卫',MF:'中场',FW:'前锋'},snap=DATA_SNAPSHOT;const esc=x=>String(x??''),fmt=x=>Number(x).toLocaleString('zh-CN');`);
run(fs.readFileSync(path.join(root,'player-data-center.js'),'utf8'));
const details=run(`JSON.stringify({
 snapshot:DATA_SNAPSHOT, current:dcDataset().rows.length, expectedPlayers:players.length, complete:dcGoalTotals()?.matches,
 leaders:dcRank(dcDataset(),'goals').slice(0,4).map(x=>[x.name,x.rank,x.goals]),
 knownAssists:dcRank(dcDataset(),'assists').length,
 historical:seasonList.slice(1).map(s=>dcDataset(s).rows.length),
 formations:officialMatchArchive.matches.filter(item=>matchPitch(item,{...item,finished:true}).includes('pitch-grid')).length,
 sample:dcComparison(dcDataset()).includes('球员对比')
})`);
const d=JSON.parse(details);
assert.equal(d.current,d.expectedPlayers);assert.ok(d.formations>=5);assert.ok(d.sample);
if(d.snapshot==='2026-12-26'){
 assert.equal(d.complete,24);assert.deepEqual(d.leaders.slice(0,2),[['奥利塞',1,15],['哈里·凯恩',2,10]]);
 assert.equal(d.leaders[2][1],3);assert.equal(d.leaders[3][1],3);assert.equal(d.knownAssists,13);
}
assert.deepEqual(d.historical,[32,29,29]);
assert.equal(run(`(()=>{const k=matchKey(past[0]),before=goalArchive.matches[k];delete goalArchive.matches[k];const result=dcGoalTotals();goalArchive.matches[k]=before;return result===null})()`),true);
assert.equal(run(`matchPitch(null,{finished:true}).includes('尚未收录')`),true);
console.log('Analytic snapshots, goal total verification, tie ranks, archive data and tactical shapes passed',d);
