import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=x=>fs.readFileSync(new URL('../dist/'+x,import.meta.url),'utf8');
const d=vm.runInNewContext(read('data.js')+'\n'+read('history.js')+'\n({players,clubs,past,future,standings,historicalSeasons,DATA_SNAPSHOT})');
const keys=new Set();
for(const [season,x] of Object.entries({...d.historicalSeasons,'2026/27':{matches:[...d.past,...d.future],standings:d.standings}})){
 assert.equal(x.standings.length,18);
 const league=x.matches.filter(m=>m.comp==='德甲');assert.equal(league.length,34);
 const completed=league.filter(m=>m.finished);let totals=[0,0,0,0,0];for(const m of completed){let f=m.home==='FCB'?m.hs:m.as,g=m.home==='FCB'?m.as:m.hs;totals[f>g?0:f===g?1:2]++;totals[3]+=f;totals[4]+=g}
 const b=x.standings.find(r=>r[1]==='FCB');assert(b);assert.equal(completed.length,b[2]);assert.equal(totals.join(','),b.slice(3,8).join(','));assert.equal(b[8],3*b[3]+b[4]);
 for(const m of x.matches){assert(d.clubs[m.home]&&d.clubs[m.away]);assert(m.home==='FCB'||m.away==='FCB');if(m.finished)assert(Number.isInteger(m.hs)&&Number.isInteger(m.as));let key=[m.date,m.home,m.away,m.comp].join('|');assert(!keys.has(key));keys.add(key)}
 console.log(season,'matches',x.matches.length,'verified league rounds',league.length)
}
for(const code of Object.keys(d.clubs))assert(fs.existsSync(new URL('../dist/assets/crests/'+code+(code==='FCB'?'.svg':'.png'),import.meta.url)),code);
for(const p of d.players)assert(fs.existsSync(new URL('../dist/assets/players/'+p.number+'.webp',import.meta.url)),p.en);
const profiles=JSON.parse(read('player-history.json'));
assert.equal(Object.values(profiles.seasons).reduce((n,s)=>n+s.players.length,0),90);
const details=JSON.parse(read('match-details.json'));assert(new Set(details.matches.map(x=>x.url)).size===details.matches.length);
for(const row of details.matches){assert(row.url.startsWith('https://fcbayern.com/'));if(row.lineup){assert.equal(row.lineup[0].length,11);assert.equal(row.lineup[1].length,11)}}
console.log('Official snapshot:',d.DATA_SNAPSHOT,'verified',d.players.length,'players,',Object.keys(d.clubs).length,'club crests,',details.matches.length,'official match links');
