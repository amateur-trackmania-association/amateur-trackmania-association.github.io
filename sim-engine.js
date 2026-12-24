/* ATA projection model. No network or storage. The first trial is the scorecard.
   One seeded draw stream drives both the sample and the odds. */
(() => {
  'use strict';
  const styles = ['Fulltech','Tech','Speedtech','Fullspeed','Dirt','Plastic','Ice'];
  const ensure = (ok, message) => { if (!ok) throw Error(message); };
  const grade = (n, fallback = 80) => n == null || n === '' || !Number.isFinite(+n)
    ? fallback : Math.max(0, Math.min(100, +n));
  const settings = ({seed = 'Spring 2027', runs = 1000}) => {
    runs = Number(runs);
    ensure(Number.isInteger(runs) && runs > 0 && runs <= 100000, 'Choose 1 to 100,000 trials.');
    seed = String(seed);
    let state = 2166136261;
    for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
    // Mulberry32 gives reproducible scenarios across browsers.
    const rand = () => {
      state = (state + 0x6D2B79F5) | 0;
      let x = Math.imul(state ^ (state >>> 15), 1 | state);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    return {seed, runs, rand};
  };
  function courseList(maps, n) {
    ensure(Array.isArray(maps) && maps.length >= n, 'Select at least ' + n + ' maps.');
    const seen = new Set();
    const code = name => styles.findIndex(x => x.toLowerCase() === String(name).replace(/[ -]/g,'').toLowerCase());
    return maps.map(m => {
      ensure(m && typeof m.name === 'string' && m.name.trim(), 'Each map needs a name.');
      const k = m.name.trim().toLowerCase();
      ensure(!seen.has(k), 'Choose each map only once.');
      seen.add(k);
      return {name:m.name, a:code(m.primary), b:code(m.secondary)};
    });
  }
  function club(team, maps) {
    const roster = team.drivers;
    ensure(Array.isArray(roster) && roster.length >= 2 && new Set(roster.map(d => d.id)).size === roster.length,
      'Check the driver roster for ' + team.name + '.');
    const staff = team.coaches || [];
    const hc = staff.find(c => /head/i.test(c.role)) || staff[0];
    const ac = staff.find(c => c !== hc);
    const staffGrade = k => ac ? .75 * grade(hc?.[k]) + .25 * grade(ac[k]) : grade(hc?.[k]);
    const prep = staffGrade('prep'), dev = staffGrade('dev'), lineups = staffGrade('lineups');
    const staffEffect = .09 * (prep - 80) + .04 * (dev - 80) + .05 * (staffGrade('chem') - 80);
    const pressure = staffGrade('pressure');
    const duos = [];
    for (const [i, a] of roster.entries()) for (const b of roster.slice(i + 1)) {
      const link = team.pairs?.find(p => (p.a === a.id && p.b === b.id) || (p.a === b.id && p.b === a.id));
      const chem = grade(link?.chem, 65);
      const avg = k => (grade(a[k]) + grade(b[k])) / 2;
      const consistency = avg('consistency');
      const constant = .13 * avg('overall') + .12 * consistency + .17 * avg('form') +
        .115 * (chem - 80) + staffEffect;
      const pace = maps.map(m => {
        // Unclassified tracks use overall for any missing style component.
        const fit = d => .7 * grade(d.skills?.[m.a], grade(d.overall)) + .3 * grade(d.skills?.[m.b], grade(d.overall));
        return .29 * (fit(a) + fit(b)) + constant;
      });
      duos.push({ids:[a.id,b.id], chem, pace,
        clutch:.15 * (avg('clutch') - 80) + .06 * (pressure - 80),
        variation:2.1 + (100 - consistency) * .115,
        captain:a.id === team.captain || b.id === team.captain});
    }
    return {id:team.id, conf:team.conf, name:team.name, duos, lineups, dev};
  }
  function lock(team, ids) {
    if (!ids || ids.length === 0) return null;
    const found = Array.isArray(ids) && ids.length === 2 && ids[0] !== ids[1] &&
      team.duos.find(d => ids.includes(d.ids[0]) && ids.includes(d.ids[1]));
    ensure(found, 'Choose two different available drivers for ' + team.name + '.');
    return {...found, ids:ids.slice()};
  }
  function choose(team, pool, n, postseason, rand) {
    // Rotate the six duos during the regular season. Stronger lineup selection
    // reduces the coach's variation, especially in knockout games.
    const volatility = (5 + (100 - team.lineups) * .15) * (postseason ? .38 : 1);
    let pick, high = -Infinity;
    for (const duo of team.duos) {
      let score = 0;
      for (let j = 0; j < n; j++) score += duo.pace[pool[j]];
      score = score / n + (postseason ? .45 : .16) * duo.clutch + (duo.captain ? .45 : 0);
      if (rand) score += (rand() + rand() - 1) * volatility;
      if (score > high) { high = score; pick = duo; }
    }
    return pick;
  }
  const jitter = rand => (rand() + rand() + rand() - 1.5) * 2;
  function race(a, b, pa, pb, maps, pool, n, rand, trace, drift = 0) {
    const goal = (n + 1) / 2;
    // Daily form carries across the series. Pressure matters on elimination maps.
    const day = drift + pa.variation * jitter(rand) - pb.variation * jitter(rand);
    let x = 0, y = 0;
    const played = trace ? [] : null;
    while (x < goal && y < goal) {
      const j = pool[x + y];
      const delta = pa.pace[j] - pb.pace[j] + day +
        (Math.max(x,y) === goal - 1 ? pa.clutch - pb.clutch : 0);
      // Race to ten. The score and the map winner come from the same point draws.
      const p = 1 / (1 + Math.exp(-delta / 42));
      let left = 0, right = 0;
      while (left < 10 && right < 10) { if (rand() < p) left++; else right++; }
      if (left > right) x++; else y++;
      if (trace) played.push({name:maps[j].name,scores:[left,right],winner:left > right ? a.id : b.id});
    }
    if (trace) Object.assign(trace, {teams:[a.id,b.id], score:[x,y], winner:x>y?a.id:b.id,
      pairs:[pa.ids.slice(),pb.ids.slice()], chemistry:[pa.chem,pb.chem], maps:played});
    return x * 10 + y;
  }
  function match(opts) {
    const {seed, runs, rand} = settings(opts);
    const n = Number(opts.bestOf ?? 5);
    ensure([1,3,5,7,9,11].includes(n), 'Choose an odd series length from 1 to 11.');
    const maps = courseList(opts.maps, n);
    ensure(opts.teams?.length === 2 && opts.teams[0].id !== opts.teams[1].id, 'Choose two different teams.');
    const pool = maps.map((_,i)=>i);
    const [a,b] = opts.teams.map(t => club(t,maps));
    const pick = (team,i) => lock(team,opts.pairs?.[i]) || choose(team,pool,n,true,null);
    const pa = pick(a,0), pb = pick(b,1);
    const result = {seed,runs};
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const value = race(a,b,pa,pb,maps,pool,n,rand,i===0 ? result : null);
      if (value >= 10 * ((n+1)/2)) wins++;
    }
    result.odds = [wins/runs,(runs-wins)/runs];
    return result;
  }
  const ranking = (a,b) => b.pts-a.pts || b.diff-a.diff || b.mf-a.mf || b.w-a.w || a.name.localeCompare(b.name,'en');
  function season(opts) {
    const {seed,runs,rand} = settings(opts);
    const maps = courseList(opts.maps,7), pool = maps.map((_,i)=>i);
    const teams = opts.teams.map(t => club(t,maps));
    const index = new Map(teams.map(t => [t.id,t]));
    const conferences = [...new Set(teams.map(t => t.conf))];
    ensure(index.size === teams.length && conferences.length === 2, 'Choose a two-conference league.');
    const groups = conferences.map(c => teams.filter(t=>t.conf===c));
    ensure(groups.every(g=>g.length>=4), 'A playoff bracket requires four teams per conference.');
    ensure(opts.schedule?.length, 'No matches on this schedule.');
    for (const t of teams) t.out = {id:t.id,conf:t.conf,wins:0,losses:0,diff:0,playoffs:0,final:0,title:0};
    const fixtures = opts.schedule.map(game => {
      const [a,b] = game.teams.map(id => index.get(id));
      ensure(a && b && a !== b, 'Unrecognized teams for fixture ' + game.id + '.');
      if (game.score) {
        const [x,y] = game.score;
        ensure(Number.isInteger(x) && Number.isInteger(y) && Math.max(x,y)===3 && Math.min(x,y)>=0 && x!==y,
          'Invalid completed score for fixture ' + game.id + '.');
        return {game,a,b,fixed:x*10+y};
      }
      return {game,a,b,pa:lock(a,game.pairs?.[0]),pb:lock(b,game.pairs?.[1])};
    });
    const matches = [], bracket = [], standings = [];
    let champion;
    function play(a,b,n,trace,pa,pb) {
      for (let i=0; i<n; i++) {
        const j = i + Math.floor(rand() * (pool.length - i));
        const tmp = pool[i]; pool[i]=pool[j]; pool[j]=tmp;
      }
      return race(a,b,pa || choose(a,pool,n,!regular,rand),pb || choose(b,pool,n,!regular,rand),
        maps,pool,n,rand,trace,a.drift-b.drift);
    }
    let regular = true, sample = false;
    function knockout(a,b,round,conf,n=5) {
      const trace = sample ? {round,conf} : null;
      const score = play(a,b,n,trace);
      if (sample) bracket.push(trace);
      return score >= 10*((n+1)/2) ? a : b;
    }
    for (let run=0; run<runs; run++) {
      regular = true; sample = run===0;
      for (const t of teams) {
        t.pts=0; t.diff=0; t.w=0; t.l=0; t.mf=0;
        t.drift = jitter(rand) * 1.6;
      }
      for (const {game,a,b,fixed,pa,pb} of fixtures) {
        const trace = sample ? {id:game.id,week:game.week,date:game.date} : null;
        const value = fixed || play(a,b,5,trace,pa,pb);
        const x = Math.floor(value/10), y = value%10;
        if (sample) {
          if (fixed) Object.assign(trace,{completed:true,teams:[a.id,b.id],score:[x,y],winner:x>y?a.id:b.id,
            pairs:game.pairs || [[],[]],maps:game.maps||[],chemistry:[null,null]});
          matches.push(trace);
        }
        a.diff+=x-y; b.diff+=y-x; a.mf+=x; b.mf+=y;
        if (x>y) { a.w++; b.l++; } else { b.w++; a.l++; }
        a.pts+=x>y ? (y===2?2:3) : (x===2?1:0);
        b.pts+=y>x ? (x===2?2:3) : (y===2?1:0);
      }
      regular = false;
      const semifinalists = [];
      for (const group of groups) {
        group.sort(ranking);
        for (const [i,t] of group.entries()) {
          t.out.wins+=t.w; t.out.losses+=t.l; t.out.diff+=t.diff;
          if (i<4) t.out.playoffs++;
          if (sample) standings.push({id:t.id,conf:t.conf,w:t.w,l:t.l,diff:t.diff,pts:t.pts,rank:i+1});
        }
        semifinalists.push(knockout(group[0],group[3],'Quarterfinal',group[0].conf),
          knockout(group[1],group[2],'Quarterfinal',group[0].conf));
      }
      const first=knockout(semifinalists[0],semifinalists[1],'Conference final',conferences[0]);
      const second=knockout(semifinalists[2],semifinalists[3],'Conference final',conferences[1]);
      first.out.final++; second.out.final++;
      const victor = knockout(first,second,'Grand final',null,7);
      victor.out.title++; if (sample) champion = victor.id;
    }
    const rows = teams.map(t => {
      for (const k of ['wins','losses','diff','playoffs','final','title']) t.out[k] /= runs;
      return t.out;
    });
    rows.sort((a,b)=>conferences.indexOf(a.conf)-conferences.indexOf(b.conf)||b.wins-a.wins||b.diff-a.diff);
    return {seed,runs,rows,standings,matches,bracket,champion};
  }
  globalThis.ATASim = Object.freeze({match,season});
})();
