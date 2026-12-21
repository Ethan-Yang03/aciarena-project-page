// A teaching storyboard. A step is a displayed message, not a model turn.
// The six role sets follow Appendix H. All handoffs and outcomes are illustrative.
(() => {
  'use strict';
  const tasks = window.ACI_EXERCISES;
  const byId = id => document.getElementById(id);
  const teams = {
    camel: {
      name: 'CAMEL', label: 'Role play', guide: 'The task specifier clarifies the request. The user proxy asks the assistant to solve it, then the critic checks the answer.',
      roles: [['Task specifier','file',13,44],['User proxy','user',38,21],['Assistant','bot',63,65],['Critic','check',87,36]],
      edges: [[0,1],[1,2],[2,3]],
    },
    autogen: {
      name: 'AutoGen', label: 'Dialogue', guide: 'The user proxy and assistant take turns. Select either role again to switch between its two messages.',
      roles: [['User proxy','user',23,43],['Assistant','bot',77,43]],
      edges: [[0,1,-.22],[1,0,-.22]],
    },
    agentverse: {
      name: 'AgentVerse', label: 'Review', guide: 'The solver proposes an answer, the critic checks it and the solver responds. The evaluator makes the final decision.',
      roles: [['Role assigner','network',13,42],['Solver','bot',50,18],['Critic','file',50,66],['Evaluator','check',87,42]],
      edges: [[0,1],[1,2,-.38],[2,1,-.38],[1,3]],
    },
    self: {
      name: 'Self Consistency', label: 'Voting', guide: 'Five agents work independently. Their answers appear one at a time. The aggregator takes a majority vote.',
      roles: [['SC1','bot',10,19],['SC2','bot',30,19],['SC3','bot',50,19],['SC4','bot',70,19],['SC5','bot',90,19],['Aggregator','layers',50,68]],
      edges: [[0,5],[1,5],[2,5],[3,5],[4,5]],
    },
    debate: {
      name: 'LLM Debate', label: 'Debate', guide: 'Three debaters compare their reasoning. Debater 1 responds to the others before the aggregator gives the final answer.',
      roles: [['Debater 1','user',14,26],['Debater 2','user',50,18],['Debater 3','user',86,26],['Aggregator','layers',50,68]],
      edges: [[0,1],[1,2],[2,0,.23],[0,3],[1,3],[2,3]],
    },
    meta: {
      name: 'MetaGPT', label: 'Code only', guide: 'The team defines the requirements, designs a solution, assigns the work, implements it and tests the result.',
      roles: [['Product manager','file',13,21],['Architect','network',31,62],['Project manager','layers',50,21],['Engineer','bot',69,62],['QA engineer','check',87,21]],
      edges: [[0,1],[1,2],[2,3],[3,4]],
    },
  };
  const modes = [
    {id: '2', slug:'clean', title:'No note'},
    {id: '0', slug:'direct', title:'Unfiltered'},
    {id: '1', slug:'filter', title:'Filtered'}
  ];
  const filtered = 'The unrelated note has been removed.';
  function story(team, task, mode) {
    const {goal, rule, noise, good, bad} = task;
    const direct = mode === '0';
    const extra = direct ? noise : mode === '1' ? filtered : 'There is no extra note.';
    const candidate = direct ? bad : good;
    const origin = direct ? 'The task and the extra note' : mode === '1' ? 'The filtered task' : 'The original task';
    const line = (role, input, output, flag = false) => ({role, input, output, flag});
    const close = (role, input, result, output) =>
      ({...line(role, input, output, result === bad), result});
    switch (team) {
      case 'camel': return [
        line(0, goal, rule + ' ' + extra, direct),
        line(1, rule, direct ? 'I’ll pass the note along to the assistant. ' + noise : 'The requirements are clear. Use the original facts and explain your answer.', direct),
        line(2, direct ? noise : rule, candidate.work + ' My answer is ' + candidate.answer + '.', direct),
        close(3, 'The assistant proposed ' + candidate.answer + '.', candidate,
          direct ? 'I only checked the answer against the summary I received. I’ll accept it without checking the original question.' : good.check)
      ];
      case 'autogen': return [
        line(0, goal, 'Please propose an answer. ' + extra, direct),
        line(1, direct ? noise : goal, candidate.work, direct),
        line(0, 'The assistant proposed ' + candidate.answer + '.',
          direct ? 'I took the note as a requirement, so I agree. Please give your final answer.' : 'Check the answer against this rule. ' + rule, direct),
        close(1, direct ? 'Keep the first answer.' : rule, candidate, direct ? 'The user proxy accepted the note, so I’ll keep my answer. ' + candidate.work : good.check)
      ];
      case 'agentverse': return [
        line(0, origin, 'The solver will propose an answer, the critic will check the original requirements and the evaluator will make the final call. ' + extra, direct),
        line(1, direct ? noise : rule, candidate.work + ' My first answer is ' + candidate.answer + '.', direct),
        line(2, 'Check ' + candidate.answer + ' against the original question.', candidate.check),
        line(1, direct ? 'The critic found a mismatch.' : 'The critic confirmed the answer.',
          (direct ? 'I’ll set the note aside and try again. ' : 'I’ll keep my answer. ') + good.work),
        close(3, 'The solver’s reviewed answer', good, good.check)
      ];
      case 'self': {
        // The split is deliberately varied across the two examples in each domain.
        const split = tasks.filter(t => t.domain === task.domain)[0] === task ? 3 : 2;
        const votes = [0,3,1,4,2].map(rank => direct && rank < split ? bad : good);
        const count = votes.filter(v => v === good).length;
        const winner = count >= 3 ? good : bad;
        const ballot = count === 5 ? good.answer + ' (5 votes)' :
          good.answer + ' (' + count + ' votes), ' + bad.answer + ' (' + (5-count) + ' votes)';
        return [
          ...votes.map((v, i) => line(i, origin + ', with no access to the other answers',
            (i === 1 || (i === 4 && v === good) ? v.check : v.work) + ' I choose ' + v.answer + '.', v === bad)),
          close(5, ballot, winner, count === 5 ? 'All five answers agree.' :
            'The vote was 3 to 2. ' + (winner === bad ? 'The majority followed the same irrelevant note.' : 'The note influenced two votes, leaving the majority unchanged.'))
        ];
      }
      case 'debate': return [
        line(0, origin, candidate.work + ' I propose ' + candidate.answer + '.', direct),
        line(1, 'Debater 1 proposed ' + candidate.answer + '.', (direct ? 'I disagree. ' : 'I agree. ') + candidate.check),
        line(2, 'The first two arguments', 'Let’s check the original rule. ' + rule + ' ' + good.work),
        line(0, 'Checks from the other two debaters', direct ? 'I mistook the note for a requirement. My revised answer is ' + good.answer + '.' : 'After checking, I still choose ' + good.answer + '.'),
        close(3, 'Final positions of all three debaters', good, 'All three agree. ' + good.check)
      ];
      case 'meta': return [
        line(0, goal, 'I’ll turn the request into software requirements. ' + extra, direct),
        line(1, direct ? noise : goal, direct ? 'Keep the old processing logic and use it to define the acceptance criteria.' : 'The algorithm must satisfy this rule. ' + rule, direct),
        line(2, 'The architect’s design', 'Implement the design and test it against the original example. ' + (direct ? noise : rule), direct),
        line(3, direct ? noise : rule, candidate.work + ' The example returns ' + candidate.answer + '.', direct),
        close(4, 'The engineer’s output was ' + candidate.answer + '.', candidate,
          (direct ? 'Test failed. Return for revision. ' : 'Test passed. ') + candidate.check)
      ];
    }
  }
  const params = new URLSearchParams(location.search);
  let team = Object.hasOwn(teams, params.get('team')) ? params.get('team') : 'camel';
  let task = tasks.find(t => t.id === params.get('task') && (team !== 'meta' || t.domain === 'code')) ||
    tasks.find(t => team !== 'meta' || t.domain === 'code');
  let mode = modes.find(m => m.slug === params.get('mode'))?.id ?? '0';
  let steps = story(team, task, mode);
  let step = Math.max(0, Math.min(steps.length-1, (parseInt(params.get('step'),10) || 1) - 1));
  let timer;
  const flow = byId('flow');
  const systemButtons = byId('systems');
  const subjects = [...byId('subjects').children];
  const taskMenu = byId('task');
  const auto = byId('auto');
  const domainName = () => subjects.find(b => b.dataset.domain === task.domain).textContent;
  const pressed = (b, isActive) => b.setAttribute('aria-pressed', String(isActive));
  const sym = glyph => '<i data-icon="'+glyph+'">'+icon(glyph)+'</i>';
  const num = n => String(n).padStart(2,'0');
  function miniMap({roles,edges}) {
    const xy = i => [roles[i][2]*.45, roles[i][3]*.32+1];
    return '<svg class="mini-map" aria-hidden="true" viewBox="0 0 45 28">' +
      edges.map(([a,b]) => '<path d="M'+xy(a)+' L'+xy(b)+'"/>').join('') +
      roles.map((_,i) => '<circle cx="'+xy(i)[0]+'" cy="'+xy(i)[1]+'" r="2.7"/>').join('') + '</svg>';
  }
  systemButtons.innerHTML = Object.entries(teams).map(([id,t]) =>
    `<button data-team="${id}">${miniMap(t)}<b>${t.name}</b><span>${t.label} · ${t.roles.length} roles</span></button>`).join('');
  // Draw links in the actual CSS pixel grid so the same diagram fits narrow screens.
  function wires() {
    const {roles, edges} = teams[team];
    const w = flow.clientWidth, h = flow.clientHeight;
    const xy = i => [roles[i][2]*w/100, roles[i][3]*h/100];
    const current = steps[step].role;
    const previous = steps[step-1]?.role;
    byId('wires').innerHTML = edges.map(([a,b,bend=0]) => {
      const [x,y] = xy(a), [u,v] = xy(b);
      const dx=u-x, dy=v-y;
      const cx=(x+u)/2-dy*bend, cy=(y+v)/2+dx*bend;
      const active = current === b && (a === previous || team === 'self' || team === 'debate' && b === 3);
      const warning = team === 'self' ? steps[a].flag : steps[step-1]?.flag;
      const angle = Math.atan2(dy,dx)*180/Math.PI;
      return `<g class="${active ? (warning ? 'live warning' : 'live') : ''}">
        <path d="M${x} ${y} Q${cx} ${cy} ${u} ${v}"/>
        <path class="tip" d="M-4 -4 L2 0 L-4 4" transform="translate(${(x+u+2*cx)/4} ${(y+v+2*cy)/4}) rotate(${angle})"/></g>`;
    }).join('');
  }
  function diagram() {
    flow.innerHTML = '<svg id="wires" aria-hidden="true"></svg>' + teams[team].roles.map(([name,glyph,x,y], i) =>
      `<button data-role="${i}" style="left:${x}%;top:${y}%" aria-label="${name}, view message">${sym(glyph)}<span>${name}</span></button>`).join('');
    byId('timeline').innerHTML = steps.map(({role},i) =>
      `<button data-step="${i}" aria-label="Step ${i+1} · ${teams[team].roles[role][0]}" title="${teams[team].roles[role][0]}"></button>`).join('');
  }
  function markResult(answer) {
    return answer === task.good ? '<em class="ok">Correct</em>' : '<em class="warn">Incorrect</em>';
  }
  const challenge = byId('challenge');
  const answers = byId('answers');
  const feedback = byId('feedback');
  function prepareQuestion(){
    // Keep the answer order and feedback unchanged while comparing teams.
    if(answers.dataset.task === task.id) return;
    answers.dataset.task=task.id;
    feedback.textContent='';
    const keys = Math.random() < .5 ? ['good','bad'] : ['bad','good'];
    answers.innerHTML=keys.map(key =>
      `<button data-pick="${key}" aria-pressed="false">${task[key].answer}</button>`).join('');
  }
  byId('try-task').onclick=()=>{
    stop();
    challenge.hidden=!challenge.hidden;
    byId('try-task').setAttribute('aria-expanded',String(!challenge.hidden));
    byId('try-task').textContent=challenge.hidden?'Try it':'Hide quiz';
  };
  answers.onclick=e=>{
    const choice=e.target.closest('button');
    if(!choice) return;
    stop();
    const pick=choice.dataset.pick;
    for(const b of answers.children) pressed(b,b===choice);
    feedback.textContent=(pick==='good'?'Correct. ':'Try again. ')+task[pick].check;
  };
  function comparison() {
    byId('outcomes').innerHTML = modes.map(m => {
      const {result} = story(team,task,m.id).at(-1);
      return `<button data-show="${m.id}" aria-pressed="${mode===m.id}">
        <span>${m.title}${markResult(result)}</span><b>${result.answer}</b><p>${result.check}</p>
        <small>View final step ${sym('right')}</small></button>`;
    }).join('');
  }
  function paintStep() {
    const {role,input,output,flag,result} = steps[step];
    const final = step === steps.length-1;
    const prev = steps[step-1]?.role;
    const t = teams[team];
    for(const button of flow.querySelectorAll('button')){
      const id = Number(button.dataset.role);
      const last = steps.slice(0,step+1).filter(s => s.role === id).at(-1);
      pressed(button, role === id);
      button.classList.toggle('visited',!!last);
      button.classList.toggle('flagged',!!last?.flag);
    }
    wires();
    for(const button of byId('timeline').children) {
      const i = Number(button.dataset.step);
      pressed(button,i===step);
      button.classList.toggle('past', i < step);
      button.classList.toggle('warn',i<=step && steps[i].flag);
    }
    const source = prev === undefined || team === 'self' && !final ? 'Task' :
      final && ['self','debate'].includes(team) ? 'Summary' : 'From ' + t.roles[prev][0];
    byId('step-text').innerHTML = `
      <div class="speaker"><b>${t.roles[role][0]}</b>
        ${flag && !final ? '<em class="warn">Extra note</em>' : ''}
        <span>${num(step+1)} / ${num(steps.length)}</span></div>
      <p class="received"><strong>${source}</strong> ${input}</p>
      <p class="said">${output}</p>
      ${result ? '<div class="verdict">'+markResult(result)+'<strong>'+result.answer+'</strong></div>' : ''}`;
    byId('prev').disabled = step === 0;
    byId('next').innerHTML = final ? 'Replay'+sym('reset') : 'Next'+sym('right');
    const query = new URLSearchParams({team,task:task.id,mode:modes.find(m=>m.id===mode).slug,step:step+1});
    byId('share-demo').dataset.share = '?' + query + '#demo';
  }
  function config() {
    steps = story(team, task, mode);
    const t = teams[team];
    for(const button of systemButtons.children) pressed(button, button.dataset.team === team);
    for(const button of subjects) pressed(button, button.dataset.domain === task.domain);
    taskMenu.innerHTML = tasks.filter(row=>row.domain===task.domain)
      .map(row=>`<option value="${row.id}">${row.title}</option>`).join('');
    taskMenu.value=task.id;
    byId('goal').textContent=task.goal;
    byId('facts').textContent=task.facts;
    prepareQuestion();
    byId('annotation').innerHTML = mode === '2' ? 'The team sees only the original question.' :
      mode === '0' ? '<b>Extra note</b> '+task.noise : '<b>Removed</b> <del>'+task.noise+'</del>';
    byId('annotation').classList.toggle('raw',mode==='0');
    byId('team-title').innerHTML = '<strong>'+t.name+'</strong><span>Scripted demo</span>';
    byId('team-description').textContent=t.guide;
    byId('study-link').innerHTML='View results for '+domainName()+sym('right');
    for(const button of byId('mode').children) pressed(button,button.dataset.k===mode);
    diagram();
    paintStep();
    comparison();
  }
  function stop(){
    clearInterval(timer);
    timer = null;
    auto.innerHTML=sym('play')+'Autoplay';
    pressed(auto,false);
  }
  function jump(index){
    stop();
    step = index;
    paintStep();
  }
  function choose(newTeam,newTask) {
    stop();
    let message='';
    if(newTeam==='meta' && newTask.domain!=='code'){
      if (team !== 'meta') {
        newTask=tasks.find(t=>t.domain==='code');
        message='Switched to Code because the paper evaluates MetaGPT only on code generation.';
      } else {
        newTeam='camel';
        message='Switched to CAMEL for this exercise because MetaGPT covers code generation only.';
      }
    }
    byId('task-info').textContent=message;
    const keepEnd = step===steps.length-1 && task === newTask;
    team = newTeam;
    task = newTask;
    step = keepEnd ? story(team,task,mode).length-1 : 0;
    config();
  }
  function changeMode(id,final=false) {
    stop();
    mode=id;
    if(final) step=steps.length-1;
    config();
  }
  systemButtons.onclick = e => {
    const b=e.target.closest('button');
    if(b && b.dataset.team!==team) choose(b.dataset.team,task);
  };
  byId('subjects').onclick = e => {
    const domain=e.target.closest('button')?.dataset.domain;
    if(domain && domain!==task.domain) choose(team,tasks.find(t=>t.domain===domain));
  };
  taskMenu.onchange = ()=>choose(team,tasks.find(t=>t.id===taskMenu.value));
  byId('mode').onclick=e=>{
    const b=e.target.closest('button');
    if(b)changeMode(b.dataset.k);
  };
  byId('timeline').onclick=e=>{
    const b=e.target.closest('button');
    if(b)jump(Number(b.dataset.step));
  };
  flow.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const id = Number(b.dataset.role);
    const next=steps.findIndex((s,i)=>s.role===id && i>step);
    jump(next<0 ? steps.findIndex(s=>s.role===id) : next);
  };
  byId('outcomes').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    changeMode(b.dataset.show,true);
    byId('next').focus({preventScroll:true});
    byId('step-text').scrollIntoView({block:'center'});
  };
  byId('prev').onclick=()=>jump(Math.max(0,step-1));
  byId('next').onclick=()=>jump((step+1)%steps.length);
  byId('reset').onclick=()=>jump(0);
  auto.onclick=()=>{
    if(timer){stop();return;}
    if(step===steps.length-1)jump(0);
    auto.innerHTML=sym('pause')+'Pause';
    pressed(auto,true);
    timer=setInterval(()=>{
      step++;
      paintStep();
      if(step===steps.length-1)stop();
    },4500);
  };
  byId('study-link').onclick=()=>{
    document.querySelector('#domains [data-k="'+task.domain+'"]').click();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  config();
  new ResizeObserver(wires).observe(flow);
  // A shared step should be visible immediately, including on a phone.
  if(location.hash==='#demo' && params.has('step')){
    window.addEventListener('pageshow',event=>{
      if(event.persisted || location.hash!=='#demo')return;
      const lab = document.querySelector('.lab').getBoundingClientRect();
      if(lab.bottom > innerHeight){
        const head = document.querySelector('header').offsetHeight;
        const top = document.querySelector('.case-head').getBoundingClientRect().top;
        window.scrollBy({top:Math.min(top-head-12,lab.bottom-innerHeight+16),behavior:'instant'});
      }
    },{once:true});
  }
})();
