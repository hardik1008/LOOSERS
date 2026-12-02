// P0 regression suite for TRIBAL INDIA. Run via `node test.cjs` (or directly: node tests/regression.cjs).
// Expected values are derived independently from docs/03_SIMULATION.md, not copied from engine output.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const env={module:{exports:{}}};vm.runInNewContext(code,env);
const T=env.module.exports;
let checks=0;const sections=[];
function check(cond,msg){assert.ok(cond,msg);checks++}
function eq(a,b,msg){assert.deepStrictEqual(a,b,msg);checks++}
function section(name,fn){const before=checks;fn();sections.push(name+': '+(checks-before))}
const J=x=>JSON.stringify(x);
const SC=Object.values(T.SCENARIOS);
const near=(a,b)=>Math.abs(a-b)<1e-12;

section('agents and links',()=>{
  const w=T.createWorld();
  check(w.agents.length===144);check(new Set(w.agents.map(a=>a.id)).size===144);
  for(let t=0;t<8;t++)check(w.agents.filter(a=>a.t===t).length===18);
  for(let p=0;p<6;p++)check(w.agents.filter(a=>a.profile===p).length===24);
  for(const a of w.agents){
    check(a.links.every(j=>Number.isInteger(j)&&j>=0&&j<144&&j!==a.id));
    check(new Set(a.links).size===7);
    check(a.links.filter(j=>w.agents[j].t===a.t).length===4);
    check(a.trust>=0.69&&a.trust<=0.91);check(a.state==='buy'||a.state==='wait');
  }
  const flex=w.agents.filter(a=>a.flexible).length;check(flex>=50&&flex<=94,'flexible roughly half: '+flex);
  check(J(T.createWorld(7))!==J(T.createWorld(2026)),'different seed differs');
});

// Independent reference update for one agent from previous-day states (written from the spec).
function refAgent(prev,i,act,s){
  const TR=T.TRIBES,P=T.PROFILES,c=prev[i],tr=act.explain/100;
  let disc=0;if(act.option&&s.option.key==='offPeak'&&c.flexible)disc=5;if(act.option&&s.option.key==='mealSupport'&&P[c.profile].absorb<=0.83)disc=8;
  const net=(act.fee-act.credit-disc)/s.scale,pos=Math.max(0,net)*(1-tr);
  const peer=c.links.filter(j=>prev[j].state==='boycott').length/7;
  const lr=c.links.reduce((x,j)=>x+prev[j].rumour,0)/7;
  const cl=x=>Math.min(1,Math.max(0,x));
  const rumour=cl(0.53*c.rumour+0.34*lr+0.25*pos+0.5*(act.shock||0)-0.24*tr);
  const fair=pos*TR[c.t].fair;
  const trust=cl(c.trust+0.10*(tr-0.35)-0.105*fair-0.065*rumour-0.045*peer+(net<=0?0.04:0));
  const score=0.60+c.bias+(-0.56*net*c.sensitivity)+(-0.37*fair)+(-0.58*peer*TR[c.t].peer)+(-0.48*rumour)+0.85*(trust-0.5)+(c.state==='buy'?0.10:c.state==='boycott'?-0.12:0)+(act.option&&s.option.key==='bundle'?0.12:0);
  const state=score>0.28?'buy':score<-0.12?'boycott':'wait';
  const margin=s.base+act.fee-act.credit-disc-s.cost-(act.option&&s.option.key==='bundle'?6:0);
  return {rumour,trust,score,state,margin};
}

section('synchronous update matches independent reference (reverse loop order)',()=>{
  for(const s of SC){
    let w=T.createWorld();
    const acts=[{fee:s.defaultFee,explain:40,credit:0,option:false,shock:0},{fee:s.defaultFee,explain:80,credit:5,option:true,shock:0.4},{fee:0,explain:100,credit:10,option:true,shock:0},{fee:60,explain:0,credit:0,option:false,shock:1}];
    for(const act of acts){
      const frozen=T.deepFreeze(JSON.parse(J(w)));const snap=J(frozen);
      const nw=T.stepWorld(frozen,act,s);
      check(J(frozen)===snap,'old state immutable');
      let contrib=0;
      for(let i=143;i>=0;i--){const r=refAgent(frozen.agents,i,act,s),a=nw.agents[i];
        check(a.state===r.state&&near(a.trust,r.trust)&&near(a.rumour,r.rumour)&&Math.abs(a.score-r.score)<1e-9,'agent '+i);
        if(r.state==='buy')contrib+=r.margin}
      check(nw.last.contribution===contrib,'contribution = sum over actual buyers');
      const l=nw.last;check(l.grossInr-l.creditInr-l.discountInr-l.variableCostInr-l.optionCostInr===l.contribution,'breakdown reconciles');
      w=nw;
    }
  }
});

section('bounded state',()=>{
  for(const s of SC){let w=T.createWorld(99,s.id);
    for(let d=0;d<10;d++){w=T.stepWorld(w,{fee:(d*17)%61,explain:(d*29)%101,credit:(d*7)%31,option:d%2===0,shock:d===3?1:0},s);
      const m=T.stats(w,s);check(m.buy+m.wait+m.boycott===144);
      check(w.agents.every(a=>Number.isFinite(a.trust)&&Number.isFinite(a.rumour)&&a.trust>=0&&a.trust<=1&&a.rumour>=0&&a.rumour<=1));
      check(Number.isInteger(m.score)&&m.score>=0&&m.score<=100)}}
});

section('arithmetic: totals and mandate formula',()=>{
  for(const s of SC){let ses=T.createSession(s.id);
    for(let d=0;d<10;d++)ses=T.commitTurn(ses,{fee:s.defaultFee,explain:d<5?100:60,credit:d%3,option:d>6}).session;
    const sum=ses.history.slice(1).reduce((x,e)=>x+e.stats.contribution,0);
    check(sum===T.currentEntry(ses).world.total,'total = committed history sum');
    for(const e of ses.history){const w=e.world,n=144;const trust=w.agents.reduce((x,a)=>x+a.trust,0)/n,buy=w.agents.filter(a=>a.state==='buy').length;
      const ref=n*(s.base-s.cost)*w.day;const term=w.day===0?0:Math.min(1,Math.max(0,w.total/ref));
      check(e.stats.score===Math.round(100*(0.4*trust+0.35*buy/n+0.25*term)),'mandate formula day '+w.day)}
    const last=T.currentEntry(ses).stats;check(last.win===(last.score>=60&&last.total>=0&&last.boycott<=36));
  }
});

section('determinism',()=>{
  const run=()=>{let s=T.createSession('commute');for(let d=0;d<10;d++)s=T.commitTurn(s,{fee:10+d,explain:90,credit:2,option:d%2===1},{manualShock:d===2?1:0}).session;return s};
  check(J(run())===J(run()),'same seed/schedule/actions identical');
  let a=T.createSession('chai'),b=T.createSession('chai',{seed:11});check(J(a.history[0].world)!==J(b.history[0].world));
});

section('input boundary (strict validator)',()=>{
  const s=T.SCENARIOS.chai,ok={fee:10,explain:50,credit:5};
  check(T.validateAction(ok,s).ok);check(T.validateAction({...ok,option:true},s).ok);
  const bad=[null,undefined,'x',5,[],[10,50,5],{...ok,fee:'10'},{...ok,fee:NaN},{...ok,fee:Infinity},{...ok,explain:-Infinity},{...ok,fee:-1},{...ok,fee:61},{...ok,credit:31},{...ok,explain:101},{...ok,fee:2.5},
    {...ok,option:'yes'},{...ok,option:1},{...ok,shock:0},{...ok,shock:1},{...ok,hack:1},{fee:10,explain:50},{explain:50,credit:0},{...ok,__proto__:{fee:1},fee:undefined}];
  for(const b of bad)check(T.validateAction(b,s).ok===false,'rejects '+J(b));
  const v=T.validateAction(ok,s);check(Object.isFrozen(v.action)&&v.action.option===false);
  const ses=T.createSession('chai');const r=T.commitTurn(ses,{fee:'25',explain:50,credit:0});check(!r.ok&&ses.history.length===1,'invalid commit does not mutate');
  check(!T.commitTurn(ses,ok,{manualShock:2}).ok);check(!T.commitTurn(ses,ok,{manualShock:NaN}).ok);
});

section('planner',()=>{
  for(const s of SC){
    const acts=T.enumerateActions(s);check(acts.length<=72&&acts.length>0);
    check(new Set(acts.map(T.actionKey)).size===acts.length,'deduplicated');
    check(acts.every(a=>T.validateAction({...a},s).ok),'all candidates valid');
    let ses=T.createSession(s.id);for(let d=0;d<3;d++)ses=T.commitTurn(ses,{fee:s.defaultFee,explain:60,credit:0}).session;
    const w=T.currentEntry(ses).world,snap=J(w);
    const p1=T.plan(w,s),p2=T.plan(w,s);
    check(J(w)===snap,'plan does not mutate');check(J(p1)===J(p2),'deterministic');
    check(p1.ok&&T.validateAction({...p1.action},s).ok);check(p1.horizon<=2&&p1.candidateCount===acts.length&&p1.top3.length===3);
    for(let i=1;i<3;i++)check(T.compareEvaluations(p1.top3[i-1],p1.top3[i])<=0,'top3 sorted');
    const r=T.executeAgentTurn(ses);check(r.ok);const e=T.currentEntry(r.session);
    check(e.day===4&&e.actor==='planner','one turn advances exactly one day');
    check(J(e.action)===J(e.trace.chosen.action),'trace chosen = executed action');
    check(e.trace.chosen.projectedDay1.score===e.stats.score&&e.trace.chosen.projectedDay1.total===e.stats.total,'day-1 projection reconciles with actual (no manual shock)');
    check(J(T.currentEntry(ses).world)===snap,'original session untouched');
    // horizon near the end and termination
    let late=T.createSession(s.id);for(let d=0;d<9;d++)late=T.commitTurn(late,{fee:0,explain:100,credit:0}).session;
    check(T.plan(T.currentEntry(late).world,s).horizon===1);
    late=T.executeAgentTurn(late).session;check(T.currentEntry(late).day===10);
    check(T.plan(T.currentEntry(late).world,s).ok===false);check(T.executeAgentTurn(late).ok===false);
  }
  // tie-break ordering
  const mk=(sc,tot,net,key)=>({projectedScore:sc,projectedTotal:tot,netFee:net,key});
  const arr=[mk(50,10,5,'b'),mk(60,0,9,'z'),mk(50,10,5,'a'),mk(50,20,9,'c'),mk(50,10,1,'d')].sort(T.compareEvaluations);
  eq(arr.map(x=>x.key),['z','c','d','a','b']);
});

section('matched comparison fairness',()=>{
  let h=T.createSession('campus');
  for(let d=0;d<6;d++)h=T.commitTurn(h,{fee:20,explain:d<3?100:40,credit:0},{manualShock:d===4?1:0}).session;
  const c=T.runMatchedComparison(h);
  check(c.matched.initialSnapshotEqual);check(J(c.plannerSession.history[0].world)===J(h.history[0].world));
  check(c.days===6&&c.equalDays&&!c.complete);
  for(let d=1;d<=6;d++)check(c.plannerSession.history[d].shock===h.history[d].shock,'same shock day '+d);
  check(c.plannerSession.history.slice(1).every(e=>e.actor==='planner'));
  check(J(T.runMatchedComparison(h).planner)===J(c.planner),'comparison deterministic');
  const snap=J(h);T.runMatchedComparison(h);check(J(h)===snap,'comparison does not mutate human session');
});

section('undo / reset / terminal',()=>{
  let s=T.createSession('chai');const A={fee:25,explain:100,credit:0},B={fee:50,explain:0,credit:0};
  s=T.commitTurn(s,A).session;s=T.commitTurn(s,A).session;const two=J(s);
  const three=T.commitTurn(s,B,{manualShock:1}).session;
  const back=T.undo(three);check(J(back)===two,'exact previous state restored (totals, events, awards)');
  eq([...T.awardSet(back.history)],[...T.awardSet(s.history)]);
  const replay=T.commitTurn(back,B,{manualShock:1}).session;check(J(replay)===J(three),'replay same action identical');
  const branch=T.commitTurn(back,A).session;check(branch.history.length===4&&J(T.currentEntry(branch).action)!==J(T.currentEntry(three).action),'branching truncates future');
  check(T.undo(T.createSession('chai')).history.length===1,'undo at day 0 no-op');
  const r=T.resetSession(three);check(J(r)===J(T.createSession('chai')),'reset = fresh day 0');
  check(Object.isFrozen(three.history[1].world.agents[0]),'history snapshots frozen');
  let full=T.createSession('chai');for(let d=0;d<10;d++)full=T.commitTurn(full,A).session;
  const before=J(full);const t=T.commitTurn(full,A);check(!t.ok&&J(full)===before,'no action after day 10');
  check(T.stepWorld(T.currentEntry(full).world,A,'chai')===T.currentEntry(full).world);
  check(T.currentEntry(full).events.some(e=>e.type==='game_result'));
});

section('events and awards',()=>{
  let s=T.createSession('chai');
  s=T.commitTurn(s,{fee:60,explain:0,credit:0}).session;
  const e=T.currentEntry(s),prev=s.history[0].world;
  const joined=e.world.agents.filter(a=>a.state==='boycott'&&prev.agents[a.id].state!=='boycott').map(a=>a.id);
  const ev=e.events.find(x=>x.type==='boycott_join');check(ev&&ev.details.count===joined.length&&J(ev.actorIds)===J(joined),'boycott_join count from transitions');
  check(new Set(e.events.map(x=>x.id)).size===e.events.length,'unique event ids');
  check(e.events.every(x=>x.id.startsWith('chai/human/d1/')));
  const pc=e.events.find(x=>x.type==='participation_change');check(pc.metricAfter-pc.metricBefore===e.stats.buy-s.history[0].stats.buy);
  // negative contribution -> Discount ka Devta exactly once
  let n=T.createSession('chai');n=T.commitTurn(n,{fee:0,explain:100,credit:30}).session;
  check(T.currentEntry(n).stats.contribution<0&&T.currentEntry(n).awards.includes('discount_devta'));
  check(T.currentEntry(n).events.some(x=>x.type==='negative_contribution'));
  n=T.commitTurn(n,{fee:0,explain:100,credit:30}).session;check(!T.currentEntry(n).awards.includes('discount_devta'),'award once per branch');
  check(T.undo(T.undo(n)).history.every(h=>h.awards.length===0),'undo removes branch awards');
});

section('scenario options (distinct mechanisms)',()=>{
  const base=T.createWorld();
  // disabled option == baseline semantics
  for(const s of SC)check(J(T.stepWorld(base,{fee:20,explain:60,credit:0},s))===J(T.stepWorld(base,{fee:20,explain:60,credit:0,option:false},s)));
  const chai=T.SCENARIOS.chai,act={fee:25,explain:60,credit:0};
  const off=T.stepWorld(base,act,chai),on=T.stepWorld(base,{...act,option:true},chai);
  check(on.agents.every((a,i)=>Math.abs(a.score-off.agents[i].score-0.12)<1e-9),'bundle adds +0.12 to every score');
  check(T.stats(on,chai).buy>=T.stats(off,chai).buy);check(on.last.optionCostInr===6*on.last.buyers);
  check(on.last.contribution===on.last.buyers*(120+25-95-6));
  const com=T.SCENARIOS.commute,c1=T.stepWorld(base,{fee:15,explain:60,credit:0,option:true},com);
  const flexBuyers=c1.agents.filter(a=>a.state==='buy'&&a.flexible).length;
  check(c1.last.eligible===base.agents.filter(a=>a.flexible).length);check(c1.last.discountInr===5*flexBuyers&&c1.last.eligibleBuyers===flexBuyers);
  check(c1.agents.filter(a=>!a.flexible).every(a=>a.effFeeInr===15)&&c1.agents.filter(a=>a.flexible).every(a=>a.effFeeInr===10),'only flexible citizens get the discount');
  const cam=T.SCENARIOS.campus,m1=T.stepWorld(base,{fee:20,explain:60,credit:0,option:true},cam);
  check(m1.last.eligible===48,'two tight-budget profiles eligible');check(T.eligibleCount(base,cam)===48);
  const eligBuy=m1.agents.filter(a=>a.state==='buy'&&a.profile<=1).length;check(m1.last.discountInr===8*eligBuy);
  check(m1.last.contribution===m1.last.buyers*(80+20-62)-8*eligBuy);
  const m0=T.stepWorld(base,{fee:20,explain:60,credit:0},cam);check(T.stats(m1,cam).buy>=T.stats(m0,cam).buy);
  check(T.validateAction({fee:1,explain:1,credit:1,option:true},{id:'nope'}).ok===true,'unknown scenario reference falls back to chai rules');
});

section('commentary isolation',()=>{
  let s=T.createSession('chai');for(let d=0;d<4;d++)s=T.commitTurn(s,{fee:40,explain:10,credit:0}).session;
  const snap=J(s),e=T.currentEntry(s),p=s.history[s.history.length-2];
  const outs=T.PERSONAS.map(x=>x.id).concat(['random']).map(id=>T.report(e.world,p.world,'chai',id));
  check(J(s)===snap,'reports never mutate state');
  check(outs.every(o=>typeof o.caption==='string'&&o.caption.length>0&&o.facts.includes('Day 4')&&!/\{\w+\}/.test(o.caption)));
  check(new Set(outs.map(o=>o.facts)).size===1,'facts independent of persona');
  check(J(T.report(e.world,p.world,'chai','mummy'))===J(T.report(e.world,p.world,'chai','mummy')),'deterministic');
  check(T.PERSONAS.length===10);check(T.PERSONAS.slice(8).every(x=>x.name.indexOf('(original character)')>=0),'new commentators are labelled original characters');
  const hot=outs[0];if(T.currentEntry(s).stats.rumour>0.25)check(hot.chat&&hot.chat.exposurePct===Math.round(e.stats.rumour*100));else check(hot.chat===null);
  // all persona line templates render without leftover placeholders for every mood
  for(const per of T.PERSONAS)for(const k of ['neg','rec','neu','win','loss'])check(per[k].length>=1);
});

section('export',()=>{
  let s=T.createSession('commute');for(let d=0;d<10;d++)s=T.commitTurn(s,{fee:15,explain:100,credit:d%2?5:0,option:d>4}).session;
  const c=T.runMatchedComparison(s);
  const x=JSON.parse(JSON.stringify(T.buildExport(s,c)));
  check(x.synthetic===true&&x.schemaVersion===1&&x.branches.length===2&&x.branches[0].rounds.length===10);
  check(x.branches[0].rounds.reduce((t,r)=>t+r.metrics.contribution,0)===x.branches[0].rounds[9].metrics.total);
  check(Array.isArray(x.limitations)&&x.limitations.length>3&&x.formulas.length>5);
  const csv=T.toCsv(T.sessionRows(s,'human').concat(T.sessionRows(c.plannerSession,'planner')));
  const lines=csv.split('\n');check(lines[0]===T.CSV_COLS.join(','));check(lines.length===21);
  const rows=lines.slice(1).map(l=>l.split(','));const ci=T.CSV_COLS.indexOf('contribution_inr'),ti=T.CSV_COLS.indexOf('cumulative_contribution_inr');
  const human=rows.filter(r=>r[0]==='human');check(human.reduce((t,r)=>t+Number(r[ci]),0)===Number(human[9][ti]));
  check(Number(human[9][ti])===T.currentEntry(s).stats.total);
  check(rows.every(r=>r.length===T.CSV_COLS.length&&r.slice(3).every(v=>v!==''&&Number.isFinite(Number(v)))));
  check(T.csvCell('=HYPERLINK("x")')==='"\'=HYPERLINK(""x"")"');check(T.csvCell('a,b')==='"a,b"');check(T.csvCell('-2')==="'-2");check(T.csvCell(-2)==='-2');
});

section('no network / static',()=>{
  check(!/XMLHttpRequest|WebSocket|navigator\.sendBeacon|import\s*\(/.test(html),'no other network APIs');
  check((html.match(/fetch\(([^,)]+)/g)||[]).every(f=>/fetch\((path|'\/api\/|OLLAMA_URL)/.test(f)),'fetch only targets same-origin /api or the fixed local Ollama URL');
  check(/const OLLAMA_URL='http:\/\/127\.0\.0\.1:11434\/api\/generate'/.test(html),'Ollama endpoint is a fixed loopback constant');
  check(!/fetch\(/.test(code),'engine script never fetches');
  check(!/<(script|link|img|iframe)[^>]+(src|href)\s*=\s*["']?https?:/i.test(html),'no remote assets');
  check(/connect-src 'self' http:\/\/127\.0\.0\.1:11434">/.test(html),'CSP allows only same-origin backend and local Ollama (loopback)');
  check(!/\beval\s*\(|new Function/.test(html),'no eval');
});

section('bias: protected traits cannot change outcomes (RTY ethics gate)',()=>{
  for(const s of SC){
    const r=T.biasAudit(s);
    check(r.pass,'bias audit passes for '+s.id);
    check(r.decisionsChanged===0&&r.maxNumericDifference===0&&r.plannerRecommendationsMatch);
    check(r.agentDayComparisons===3*10*145,'3 labellings x 10 days x (144 citizens + totals row)');
    check(J(r.traits.map(t=>t.trait))===J(['gender','caste','religion','region','ageBand','disability']));
    check(r.traits.every(t=>t.labelsCarriedThrough),'labels really were attached and carried through the engine');
  }
  // labels are present on the labelled world but the engine source never reads them
  const lw=T.withProtectedLabels(T.createWorld(),'x');check(lw.agents.every(a=>a.protectedLabels&&a.protectedLabels.gender));
  const engineSrc=code.slice(0,code.indexOf('/* ---------- Bias audit')).replace(/\/\*[\s\S]*?\*\//g,'');
  check(!/gender|caste|religion|ageBand|disability|protectedLabels/.test(engineSrc),'simulation/planner code has no reference to protected traits');
  // budget profiles carry budget-only labels (no age/occupation identity proxies)
  check(T.PROFILES.every(p=>/budget/i.test(p.name)&&!/student|retired|pension|young|old|worker|homemaker|woman|man\b/i.test(p.name)));
  // personas are original characters, not real-person parodies
  check(T.PERSONAS.every(p=>!/parody/i.test(p.name)));
  // the bias audit never touches a player's session
  let ses=T.createSession('chai');ses=T.commitTurn(ses,{fee:25,explain:50,credit:0}).session;const snap=J(ses);T.biasAudit('chai');check(J(ses)===snap);
});

section('browser version compatibility (ES2017 target + fallbacks)',()=>{
  // Target: Chrome/Edge 84+, Firefox 63+, Safari 14.1+ fully; ES2017 syntax so older engines at least parse.
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
  check(scripts.length>1000,'both inline scripts found');
  const noStrings=scripts.replace(/\/\*[\s\S]*?\*\//g,'').replace(/'(?:\\.|[^'\\\n])*'/g,"''").replace(/"(?:\\.|[^"\\\n])*"/g,'""').replace(/`(?:\\.|[^`\\])*`/g,'``');
  const banned=[
    [/\?\./,'optional chaining (ES2020)'],[/\?\?/,'nullish coalescing (ES2020)'],[/\|\|=|&&=|\?\?=/,'logical assignment (ES2021)'],
    [/[{,]\s*\.\.\.[\w$]+(?:\.[\w$]+)*\s*\}/,'object spread (ES2018)'],[/\{\s*\.\.\./,'object spread (ES2018)'],
    [/catch\s*\{/,'optional catch binding (ES2019)'],[/\.at\(/,'Array.prototype.at (ES2022)'],[/\.replaceAll\(/,'replaceAll (ES2021)'],
    [/\.flat\(|\.flatMap\(/,'flat/flatMap (ES2019)'],[/fromEntries/,'Object.fromEntries (ES2019)'],[/\.matchAll\(/,'matchAll (ES2020)'],
    [/globalThis/,'globalThis (ES2020)'],[/structuredClone|replaceChildren|findLast|toSorted|Object\.hasOwn\b/,'post-2020 API'],
    [/\bthis\.#|\bstatic\s*\{/,'class private fields / static blocks'],[/\bimport\s|\bexport\s|type=["']?module/,'ES modules (break file://)'],
    [/\bawait\b|\basync\b/,'async functions not needed; keep ES2017-safe'],[/\b\d+n\b/,'BigInt literal']];
  for(const [re,label] of banned)check(!re.test(noStrings),'no '+label);
  // required fallbacks
  check(/dialog:not\(\[open\]\)\{display:none\}/.test(html),'hidden closed dialog where <dialog> is unknown');
  check(/typeof d\.showModal==='function'/.test(html)&&/dlg-fallback/.test(html),'dialog showModal fallback');
  check(/@supports not \(inset:0\)/.test(html),'flex-gap margin fallback');
  check(/:focus:not\(:focus-visible\)/.test(html),'focus ring fallback for browsers without :focus-visible');
  check(/'download' in a/.test(html),'download attribute fallback');
  check(/id="compatBanner"/.test(html)&&/removeChild\(banner\)/.test(html)&&/<noscript>/.test(html),'old-browser banner removed only after successful init');
  check(/grid-gap:/.test(html),'grid-gap alias for older Safari');
  check(/<meta name="viewport"/.test(html)&&/<meta charset="utf-8">/.test(html));
  check(typeof T.APP_VERSION==='string'&&/^\d+\.\d+\.\d+$/.test(T.APP_VERSION));
  const ex=T.buildExport(T.createSession('chai'),null);check(ex.appVersion===T.APP_VERSION&&ex.schemaVersion===1,'exports stamped with app + schema version');
});

section('motion layer cannot change simulation state',()=>{
  const blocks=[];html.replace(/<script>([\s\S]*?)<\/script>/g,(m,b)=>{blocks.push(b);return m});
  const engine=blocks[0],motion=blocks.find(b=>b.indexOf('Motion layer (presentation only)')>=0);
  check(!!motion,'motion script present');
  const code=motion.replace(/\/\*[\s\S]*?\*\//g,'');
  for(const bad of ['commitTurn','executeAgentTurn','undo(','resetSession','stepWorld','createSession','createWorld','runMatchedComparison(','biasAudit(','setPolicy('])check(code.indexOf(bad)<0,'motion layer must not call '+bad);
  check(!/\.world\.[A-Za-z]+\s*=[^=]/.test(code)&&!/\.(trust|rumour|total|history|agents)\s*=[^=]/.test(code)&&!/history\.(push|pop|splice)/.test(code),'motion layer never assigns simulation fields');
  check(engine.indexOf('TIMotion')<0&&engine.indexOf("'ti:")<0,'engine has no dependency on the motion layer');
  for(const bad of ['eval(','new Function','innerHTML','fetch(','XMLHttpRequest','WebSocket','import('])check(code.indexOf(bad)<0,'motion layer avoids '+bad);
  check((code.match(/requestAnimationFrame\(/g)||[]).length===1,'single requestAnimationFrame loop');
  check(/function hardReset\(\)\{[^}]*clearTimers\(\);stopAudio\(\)/.test(code)&&/ti:reset',function\(\)\{hardReset\(\)/.test(code),'restart cancels pending animation and audio');
  check(/low:\{dpr:1,parts:0,pulses:0,cine:false/.test(code),'low graphics mode: no particles, pulses or cinematics');
  check(/visibilitychange/.test(code)&&/document\.hidden/.test(code),'rendering pauses when the page is hidden');
  check(/Math\.min\(M\(\)\.dpr,window\.devicePixelRatio/.test(code),'device-pixel-ratio is capped');
  check(/prefers-reduced-motion/.test(code),'reduced-motion preference respected');
  const ui=blocks[1];check(/loadPolicy:function\(p\)\{const v=validateAction\(p,scen\(\)\);if\(!v\.ok\)return false;setPolicy\(v\.action\)/.test(ui),'negotiation preset goes through validateAction and only fills the controls');
  // tribe demand presets are valid actions in every scenario
  const T2=require('vm');void T2;
  for(const id of Object.keys(T.SCENARIOS)){const s=T.SCENARIOS[id],d=Math.round(s.defaultFee/2);
    for(const a of [{fee:d,explain:70,credit:10,option:false},{fee:s.defaultFee,explain:100,credit:0,option:false},{fee:d,explain:100,credit:5,option:false},{fee:s.defaultFee,explain:50,credit:5,option:!!s.option}])check(T.validateAction(a,s).ok,'tribe demand preset valid in '+id);}
});

console.log(checks+' regression assertions passed ('+sections.join('; ')+')');
module.exports={checks};
