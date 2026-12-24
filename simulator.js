import './sim-engine.js?v=map85'
import './sim-tnc.js?v=27c'
const style=document.createElement('style');style.textContent=".sxdraft{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}.sxdraft .sxteam{padding-top:15px}.sxdraft .sxteam label:first-of-type{color:#a12735}.sxdraft .sxgrid{margin:0}.sx,.sxpanel,.sxteam,.sxintro{display:grid;gap:18px;min-width:0;grid-template-columns:minmax(0,1fr)}\n.sx{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.sx .sxbar,.sxseg,.sxrun,.sxfields,.sxclub,.sxprob{display:flex;align-items:center;flex-wrap:wrap;gap:12px}\n.sx .sxbar,.sxprob{justify-content:space-between}\n.sx .sxpanel{background:white;padding:clamp(16px,3vw,28px);border:1px solid var(--line);border-radius:14px;box-shadow:0 3px 8px #0c192e06;scroll-margin:20px}\n.sx .sxseg{background:#e8edf4;width:max-content;max-width:100%;padding:4px;border-radius:10px;gap:3px}\n.sxseg button{background:transparent;border-color:transparent;min-height:36px;padding:7px 15px;color:#34455c;flex:auto}\n.sxseg button:hover{background:#ffffff80}\n.sxseg button[aria-pressed=true]{background:var(--dark);color:white}\n.sxmeta,.sx .sxinfo summary{font-size:14px;color:var(--muted)}\n.sx .sxfields,.sx .sxrun{align-items:end}\n.sx label{font-size:14px;flex:1 1 140px;grid-template-columns:minmax(0,1fr)}\n.sx input,.sx select{height:44px;margin:0}\n.sx select{appearance:none;padding-right:34px;background:white url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 6l5 5 5-5' fill='none' stroke='%23526279' stroke-width='2'/%3E%3C/svg%3E\") no-repeat right 12px center/15px;text-overflow:ellipsis}\n.sxfields label:has([data-field=fixture]){flex:4 1 300px}\n.sxduo,.sxgrid{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}\n.sxgrid{grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));margin-top:15px}\n.sxteam{background:#f5f8fc;padding:18px;border-radius:10px;border-top:3px solid #345b87;align-content:start;gap:12px}\n.sxteam:nth-child(2){border-color:#c38b2e;background:#fcf9f2}\n.sxclub{font-weight:bold;flex-wrap:nowrap;gap:10px}\n.sxclub svg{flex:none;width:28px;height:28px}\n.sxteam svg,.sxscore svg{width:42px;height:42px}\n.sxteam h3{font-size:20px}\n.sx summary{font-weight:650;cursor:pointer;padding:6px 0}\n.sxmaps{border-block:1px solid var(--line);padding:10px 0}\n.sxrun button{min-height:44px}\n.sxrun .primary{flex:2 1 160px}\n.sxwarn,.sxerror{color:#96262d}\n.sxerror:empty,.sxout:empty{display:none}\n.sxscore{background:var(--dark);color:white;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;text-align:center;border-radius:12px;padding:24px 8px}\n.sxscore>div:last-of-type{grid-column:3}\n.sxscore>b{grid-area:1/2;font-size:clamp(20px,3.7vw,42px);color:#ffe299}\n.sxscore .sxclub{justify-content:center;font-size:clamp(16px,2vw,22px)}\n.sxscore svg{background:white;padding:4px;border-radius:50%}\n.sxscore small{color:#d3deef;margin-top:8px}\n.sxprob{flex-wrap:nowrap;text-align:center;font-size:20px}\n.sxmeter{background:#d1a049;border-radius:4px;overflow:hidden;margin-top:-8px}\n.sxmeter i{display:block;height:9px;background:#345b87}\n.sxlist>div{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}\n.sxlist .sxclub{justify-self:end}\n.sxscroll{overflow:auto;max-width:100%}\n.sxscroll table{width:100%;white-space:nowrap}\n.sxscroll :is(td,th){text-align:right;padding:10px}\n.sxscroll :is(td,th):first-child{text-align:left}\n.sxscroll tr:nth-child(4) td{border-bottom:2px solid #c38b2e}\n.sxgame{border-top:1px solid var(--line);padding-top:8px}\n.sxgame .sxscore{margin:10px 0}\n@media(max-width:680px){.sxduo{grid-template-columns:1fr}.sxfields label:has([data-field=fixture]){order:3;flex-basis:100%}.sxscore .sxclub{flex-direction:column;gap:4px}.sx .sxteam{padding:12px}.sx .sxseg{width:100%}.sxseg button{padding:6px 10px}.sxlist .sxclub{font-size:14px;gap:5px}.sxlist .sxclub svg{width:20px}.sx .sxrun .primary{flex-basis:100%}.sx .sxrun label{flex-basis:100px}.sxscore small{font-size:13px}.sxscore{gap:4px}}";document.head.append(style)
function springTeams(base,live){
 const byId=new Map(base.teams.flatMap(t=>t.drivers.map(d=>[d.id,d])))
 const pairs=base.teams.flatMap(t=>t.pairs)
 const seen=new Set()
 return base.teams.map(t=>{
   const roster=live.teams.find(c=>c.id===t.id)
   if(roster?.drivers?.length!==4)throw Error('Incomplete roster')
   const drivers=roster.drivers.map(({id,handle})=>{
     if(!id||seen.has(id))throw Error('Invalid roster')
     seen.add(id)
     const grade=byId.get(id)||{skills:Array(7).fill(80),overall:80,consistency:80,clutch:80,form:80,estimated:true}
     return {...grade,id,handle:handle||grade.handle||id}
   })
   const links=drivers.flatMap(({id:a},i)=>drivers.slice(i+1).map(({id:b})=>
     pairs.find(p=>p.a===a&&p.b===b||p.b===a&&p.a===b)||{a,b,chem:65}))
   const captain=[roster.captain,t.captain].find(id=>drivers.some(d=>d.id===id))
   return {...t,drivers,captain,pairs:links}
 })
}
export async function openSimulator(host,{ratings,feed},office,mark){
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const pct=n=>n>0&&n<.0005?'<0.1%':(100*n).toFixed(1)+'%'
 const opts=(key,label,items,current)=>`<label>${esc(label)}<select data-field="${key}">${items.map(([k,v])=>`<option value="${esc(k)}" ${String(k)===String(current)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
 const btn=(key,label,extra='')=>`<button type="button" data-sim="${key}" ${extra}>${esc(label)}</button>`
 const seg=(key,items,val)=>`<div class="sxseg">${items.map(([k,v])=>btn(key+':'+k,v,`aria-pressed="${k===val}"`)).join('')}</div>`
 const spin=()=>Math.floor(Math.random()*900000+100000).toString()
 const when=s=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):''
 const el=x=>host.querySelector(x)
 let side='ptl',mode='match',year=2026,seed=spin(),runs=1000,db,fixture,filter='',duo=[],manual=false,best=5,picks=[],order=[],output=null,tab='',week=1,locks=true,token=0,pending=false
 const team=id=>db.teams.find(t=>t.id===id),name=id=>team(id)?.name||id
 const icon=t=>mark(`${t.league||(side==='ptl'?'west':'east')}:${t.originalId||t.id}`)
 const club=id=>`<span class="sxclub">${icon(team(id))}${esc(name(id))}</span>`
 const player=(id,p)=>team(id)?.drivers.find(d=>d.id===p)?.handle||p
 const choices=t=>t.drivers.flatMap((a,i)=>t.drivers.slice(i+1).map(b=>[a.id,b.id]))
 const valid=(t,ids)=>Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1]&&ids.every(id=>t.drivers.some(d=>d.id===id))
 const label=(id,p)=>p.map(x=>esc(player(id,x))).join(' + ')

 let draftOn=false,slots=[],neutral=[]
 const canDraft=()=>best===7||best===9
 const drafting=()=>mode==='match'&&canDraft()&&draftOn
 const picksEach=()=>best===7?2:3
 const resetDraft=()=>{slots=Array(2+2*picksEach()).fill('');neutral=[]}
 const eligible=()=>db.maps.filter(m=>!slots.includes(m.name))
 const permute=list=>{
   for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
   return list
 }
 function fillDraft(){
   const remaining=permute(eligible().map(m=>m.name))
   slots=slots.map(x=>x||remaining.pop());neutral=remaining
 }
 const complete=()=>slots.length===2+2*picksEach()&&slots.every(Boolean)&&neutral.length>=3
 const series=()=>drafting()?[...slots.slice(2),...neutral.slice(0,3)].map(n=>db.maps.find(m=>m.name===n)):order.slice(0,best)
 function draftPanel(){
   const field=(idx,title)=>opts('slot'+idx,title,[['','Choose map'],...db.maps.filter(m=>m.name===slots[idx]||!slots.includes(m.name)).map(m=>[m.name,m.name+' · '+m.primary])],slots[idx])
   return `<section class="sxdraft"><div class="sxbar"><h3>Picks and bans</h3>${btn('free','Free map order')}</div>
   <p>Each team bans one map and picks ${picksEach()}. Picks alternate, starting with ${esc(name(duo[0]))}. Three neutral maps finish the order.</p>
   <div class="sxduo">${duo.map((id,i)=>`<section class="sxteam">${club(id)}${field(i,'Ban')}${Array.from({length:picksEach()},(_,j)=>field(2+i+2*j,'Pick '+(j+1)+' · Map '+(1+i+2*j))).join('')}</section>`).join('')}</div>
   <div class="sxbar">${btn('resetdraft','Clear draft')}${complete()?btn('neutrals','Shuffle neutral maps'):btn('filldraft','Fill empty slots randomly')}</div>
   ${complete()?`<div class="sxgrid">${neutral.slice(0,3).map((x,i)=>opts('neutral'+i,'Neutral · Map '+(best-2+i),eligible().map(m=>[m.name,m.name+' · '+m.primary]),x)).join('')}</div>
   <p><strong>Series order</strong> · ${series().map(m=>esc(m.name)).join(' · ')}</p>
   ${neutral.length>3?`<small>Unused · ${neutral.slice(3).map(esc).join(' · ')}</small>`:''}`:'<small>Finish the draft to draw the last three maps. Each map can only be used once.</small>'}</section>`
 }

 function setGame(g){
   fixture=g;duo=g.teams.slice();best=g.bestOf||5;resetDraft()
   picks=duo.map((id,i)=>valid(team(id),g.pairs?.[i]||g.lineups?.[i])?(g.pairs?.[i]||g.lineups[i]):null)
   order=db.maps.slice()
   for(const [j,m] of (g.maps||[]).entries()){let k=order.findIndex(x=>x.name===m.name);if(k>=0&&j<order.length)[order[k],order[j]]=[order[j],order[k]]}
 }
 async function load(){
   const id=++token
   host.innerHTML='<p role="status">Loading fixtures and lineups…</p>'
   output=null;manual=false;filter='';locks=true
   if(side==='tnc'){mode='match';db=ATATNC.build(ratings,feed,year)}
   else{
     const reg=side==='ptl'?'west':'east',base=ratings[side]
     db=structuredClone(base)
     try{
       const live=await office(reg,'state')
       if(id!==token||!host.isConnected)return
       db.teams=springTeams(base,live)
       const fixtures=live.fixtures
       let matched=0
       for(const g of db.schedule){
         const f=fixtures.find(f=>String(g.id)===String(f.id)&&f.teams.every((tid,i)=>tid===g.teams[i]))
         if(!f)continue
         matched++
         g.pairs=f.teams.map((tid,i)=>{
           const pair=f.result?.drivers?.[i]||(!f.lineups?.[i]?.stale&&f.lineups?.[i]?.starters)
           return valid(team(tid),pair)?pair:null
         })
         if(f.result?.maps?.length){
           let score=[0,0];for(let m of f.result.maps)score[Number(m.scores[1]>m.scores[0])]++
           if(Math.max(...score)===3){g.score=score;g.maps=f.result.maps;g.played=true}
         }
       }
       db.live=matched===db.schedule.length
     }catch{if(!host.isConnected||id!==token)return;db.live=false}
   }
   if(!db.live)locks=false
   setGame(db.schedule.find(g=>!g.played)||db.schedule[0]);draw()
 }
 function lineup(id,i){
   const t=team(id),pairs=choices(t),sel=pairs.findIndex(pair=>pair.every(p=>picks[i]?.includes(p)))
   const preset=manual?null:fixture.pairs?.[i]||fixture.lineups?.[i]
   const groups=pairs.map((pair,j)=>{
     const chem=t.pairs.find(p=>pair.includes(p.a)&&pair.includes(p.b))?.chem
     return [j,pair.map(p=>player(id,p)).join(' + ')+(chem!=null?`  ·  ${Math.round(chem)}`:'')]
   })
   return `<section class="sxteam"><div class="sxclub">${icon(t)}<div><h3>${esc(t.name)}</h3><small>${esc(t.coaches.map(x=>x.name).join(' / ')||'No coach listed')}</small></div></div>
   ${manual?opts('team'+i,'Team '+(i+1),db.teams.filter(x=>x.id!==duo[1-i]).map(x=>[x.id,x.name]),id):''}
   ${opts('pair'+i,'Starting pair · chemistry',[[-1,'Automatic · best fit for maps'],...groups],sel)}
   ${valid(t,preset)?`<small>${fixture.played?'Recorded starters':'Coach lineup'} · ${label(id,preset)}</small>`:''}</section>`
 }
 const games=()=>db.schedule.filter(g=>!filter||g.teams.includes(filter))
 function config(){
   const match=mode==='match',nat=side==='tnc'
   return `<div class="sxbar"><div><h2>Simulator</h2><p>Private projections. No changes to scores or lineups.</p></div>${seg('league',[['ptl','PTL'],['etl','ETL'],['tnc','TNC']],side)}</div>
   <div class="sxpanel">
   <div class="sxbar">${nat?opts('year','Championship',ATATNC.years.map(y=>[y,`TNC ${y}`]),year):seg('mode',[['match','Single match'],['season','Full season']],mode)}
   <span class="sxmeta">${nat?'National championship':'Spring 2027'} · ${db.maps.length} maps</span></div>
   ${!db.live?'<p class="sxwarn">Live schedule incomplete. Using preseason rosters. Check each starting pair before simulating.</p>':''}
   ${match?`<div class="sxfields">${nat?'':opts('filter','Filter by team',[['','All teams'],...db.teams.map(t=>[t.id,t.name])],filter)}
   ${opts('fixture',nat?'Championship match':'Fixture',[['custom','Custom matchup'],...games().map(g=>[g.id,`${g.label||'Week '+g.week} · ${when(g.date)} · ${g.teams.map(name).join(' vs ')}${g.played?' · Replay':''}`])],manual?'custom':fixture.id)}
   ${opts('best','Format',(manual?[3,5,7,9,11]:[best]).map(x=>[x,'Best of '+x]),best)}</div>
   <div class="sxduo">${duo.map(lineup).join('')}</div>
   ${drafting()?draftPanel():`${canDraft()?'<div class="sxbar"><h3>Map selection</h3>'+btn('draft','Picks and bans')+'</div>':''}
   <details class="sxmaps"><summary>Map order · ${best} selected</summary><div class="sxbar"><p>Choosing a map already in play swaps the two slots.</p>${btn('shuffle','Shuffle maps')}</div>
   <div class="sxgrid">${order.slice(0,best).map((m,j)=>opts('map'+j,`Map ${j+1} · ${m.primary}`,db.maps.map(z=>[z.name,z.name]),m.name)).join('')}</div></details>`}`
   :`<div class="sxintro"><h3>Regular season and playoffs</h3><p>Simulate 176 fixtures and seven playoff matches per run. Each team plays 22 times. Four teams from each conference qualify.</p>
   ${opts('locks','Starting point',[...(db.live?[[1,`Use ${db.schedule.filter(g=>g.score).length} published results and submitted lineups`]]:[]),[0,'Start fresh · simulate all matches']],locks?1:0)}</div>`}
   <div class="sxrun">${opts('runs','Simulations',[100,500,1000,2000].map(x=>[x,x.toLocaleString('en-US')]),runs)}
   <label>Seed<input data-field="seed" maxlength="40" value="${esc(seed)}" placeholder="Random"></label>${btn('seed','New seed')}
   ${btn('run',match?'Simulate match':'Simulate season','class="primary"'+(drafting()&&!complete()?' disabled':''))}</div>
   <div role="alert" class="sxerror"></div>
   <details class="sxinfo"><summary>How the model works</summary><p>${nat?esc(db.estimated):'Spring 2027 uses league rosters with preseason grades. Unrated drivers start at 80 and new partnerships at 65.'} Map skills account for 85% of base pace (85% primary style, 15% secondary). Overall skill, consistency and form account for the remaining 15%. Pair chemistry and coaching apply smaller adjustments. Clutch and coach pressure ratings matter on elimination maps. Each map goes to 10 points.</p><p>Auto picks the best pair for the chosen series. Season runs rotate pairs and draw new maps, then simulate the playoffs. Repeat a seed with the same settings and model version to reproduce the sample. Change it for another draw.</p></details>
   </div>`
 }

 function scorecard(m){
   const a=m.teams
   return `<div class="sxscore">${a.map((id,i)=>`<div>${club(id)}<small>${label(id,m.pairs[i]||[])}${m.chemistry[i]!=null?' · '+Math.round(m.chemistry[i])+' chemistry':''}</small></div>`).join('')}<b>${m.score.join(' – ')}</b></div>
   ${m.odds?`<div class="sxprob"><strong>${esc(pct(m.odds[0]))}</strong><small>Series win probability</small><strong>${esc(pct(m.odds[1]))}</strong></div><div class="sxmeter"><i style="width:${m.odds[0]*100}%"></i></div>`:''}
   <div class="sxlist">${m.maps.map(x=>`<div><span>${esc(x.name)}<small>${esc(db.maps.find(y=>y.name===x.name)?.primary)}</small></span><b>${x.scores.join(' – ')}</b>${club(a[+(x.scores[1]>x.scores[0])])}</div>`).join('')}</div>`
 }
 function results(){
   if(!output)return ''
   const o=output
   let body=''
   if(mode==='match')body=scorecard(o)
   else{
     body=seg('view',[['odds','Season odds'],['table','Standings'],['games','Matches'],['bracket','Playoffs']],tab)
     if(tab==='table'||tab==='odds'){
       const odds=tab==='odds',rows=odds?o.rows:o.standings
       body+=`<p>${odds?'Average regular-season results and playoff odds across all runs.':'First simulation only. The top four in each conference advance.'}</p>`
       for(const conf of new Set(rows.map(x=>x.conf))){
         body+=`<div class="sxscroll"><table><thead><tr>${[conf,...(odds?['Avg W','Avg L','Map diff','Playoffs','Final','Title']:['W','L','Map diff','Points'])].map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${rows.filter(x=>x.conf===conf).map(x=>`<tr><td>${club(x.id)}</td>${(odds?[x.wins.toFixed(1),x.losses.toFixed(1),x.diff.toFixed(1),pct(x.playoffs),pct(x.final),pct(x.title)]:[x.w,x.l,x.diff,x.pts]).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
       }
     }else{
       let play=tab==='bracket'
       body+=play?`<p>Sample champion · <strong>${esc(name(o.champion))}</strong></p>`:opts('week','Sample schedule',Array.from(new Set(o.matches.map(x=>x.week))).map(w=>[w,'Week '+w]),week)
       body+=(play?o.bracket:o.matches.filter(x=>x.week===week)).map(g=>`<details class="sxgame"><summary>${esc(play?[g.conf,g.round].filter(Boolean).join(' · '):when(g.date))} · ${esc(name(g.teams[0]))} ${g.score.join('–')} ${esc(name(g.teams[1]))}${g.completed?' · Published':''}</summary>${scorecard(g)}</details>`).join('')
     }
   }
   return `<div class="sxpanel" id="sxresult" tabindex="-1"><div class="sxbar"><div><h2>${mode==='match'?'Sample result':'Season projection'}</h2><p>${esc(side.toUpperCase())} · ${o.runs.toLocaleString()} runs · Seed ${esc(o.seed)} · Sample 1</p></div>${btn('save','Download JSON')}</div>${body}</div>`
 }
 function draw(focus){
   const expanded=el('.sxmaps')?.open
   host.innerHTML=`<div class="sx">${config()}<div class="sxout">${results()}</div></div>`
   if(expanded&&el('.sxmaps'))el('.sxmaps').open=true
   if(focus)el(focus)?.focus({preventScroll:true})
 }
 function show(jump=false){
   el('.sxout').innerHTML=results()
   if(jump){el('#sxresult').focus({preventScroll:true});el('#sxresult').scrollIntoView({block:'start'})}
 }
 host.addEventListener('input',ev=>{
   if(ev.target.dataset.field==='seed'){seed=ev.target.value;output=null;show()}
 })
 host.addEventListener('change',ev=>{
   const k=ev.target.dataset.field,v=ev.target.value
   if(!k||k==='seed')return
   if(k==='week'){week=+v;show();el('[data-field=week]').focus({preventScroll:true});return}
   output=null
   if(k==='year'){year=+v;return load()}
   if(k==='filter'){filter=v;manual=false;setGame(games().find(g=>!g.played)||games()[0])}
   if(k==='fixture'){manual=v==='custom';if(!manual)setGame(games().find(g=>String(g.id)===v));else picks=[null,null]}
   if(k==='runs')runs=+v
   if(k==='locks')locks=v==='1'
   if(k==='best'){best=+v;resetDraft()}
   if(k==='fixture'||k.startsWith('team'))resetDraft()
   if(k.startsWith('slot')){
     const i=+k.slice(4)
     slots[i]=v
     neutral=slots.every(Boolean)?permute(eligible().map(m=>m.name)):[]
   }
   if(k.startsWith('neutral')){
     const i=+k.slice(7),j=neutral.indexOf(v)
     if(j>=0)[neutral[i],neutral[j]]=[neutral[j],neutral[i]]
   }
   if(k.startsWith('team')){let i=+k.slice(4);duo[i]=v;picks[i]=null}
   if(k.startsWith('pair')){let i=+k.slice(4);picks[i]=choices(team(duo[i]))[+v]||null}
   if(k.startsWith('map')){let i=+k.slice(3),j=order.findIndex(m=>m.name===v);[order[i],order[j]]=[order[j],order[i]]}
   draw(`[data-field="${k}"]`)
 })
 host.addEventListener('click',async ev=>{
   const action=ev.target.closest('[data-sim]')?.dataset.sim
   if(!action||pending)return
   const [k,v]=action.split(':')
   if(k==='save'){
     let url=URL.createObjectURL(new Blob([JSON.stringify({competition:side,season:side==='tnc'?year:'Spring 2027',scenario:mode,simulated:true,fixture:mode==='match'&&!manual?fixture.id:null,draft:drafting()?{teams:duo,bans:slots.slice(0,2),picks:slots.slice(2),neutral:neutral.slice(0,3)}:null,mapOrder:mode==='match'?series().map(m=>m.name):null,...output},null,2)],{type:'application/json'}))
     const a=document.createElement('a');a.href=url;a.download=`ATA-${side}-${mode}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return
   }
   if(k==='view'){tab=v;show();el(`[data-sim="${action}"]`)?.focus({preventScroll:true});return}
   if(k==='run'){
     if(drafting()&&!complete())return
     pending=true
     const run=el('[data-sim="run"]'),old=run.textContent
     run.textContent='Simulating…';el('.sxerror').textContent=''
     el('.sxpanel').inert=true
     await new Promise(r=>setTimeout(r,35))
     if(!host.isConnected)return
     try{
       seed=seed.trim()||spin();el('[data-field=seed]').value=seed
       if(mode==='match')output=ATASim.match({teams:duo.map(team),maps:series(),pairs:picks,bestOf:best,runs,seed})
       else output=ATASim.season({...db,schedule:locks?db.schedule:ratings[side].schedule,runs,seed})
       week=1;tab='odds';show(true)
     }catch(e){el('.sxerror').textContent=e.message}
     finally{pending=false;run.textContent=old;el('.sxpanel').inert=false}
     return
   }
   output=null
   if(k==='league'){side=v;return load()}
   if(k==='mode')mode=v
   if(k==='seed')seed=spin()
   if(k==='draft')draftOn=true
   if(k==='free')draftOn=false
   if(k==='resetdraft')resetDraft()
   if(k==='neutrals')permute(neutral)
   if(k==='filldraft')fillDraft()
   if(k==='shuffle'){
     for(let i=order.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
   }
   draw(`[data-sim="${action}"]`)
 })
 await load()
}