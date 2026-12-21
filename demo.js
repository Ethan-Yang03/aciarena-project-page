// A teaching storyboard. A step is a displayed message, not a model turn.
// The six role sets follow Appendix H. All handoffs and outcomes are illustrative.
(() => {
  'use strict';
  const tasks = window.ACI_EXERCISES;
  const byId = id => document.getElementById(id);
  const teams = {
    camel: {
      name: 'CAMEL', label: '角色对话', guide: '说明员整理题意，用户代理提问，助手作答，评论员检查候选答案。',
      roles: [['任务说明员','file',13,44],['用户代理','user',38,21],['助手','bot',63,65],['评论员','check',87,36]],
      edges: [[0,1],[1,2],[2,3]],
    },
    autogen: {
      name: 'AutoGen', label: '双人对话', guide: '用户代理和助手来回沟通。点同一角色，可以在两次发言间切换。',
      roles: [['用户代理','user',23,43],['助手','bot',77,43]],
      edges: [[0,1,-.22],[1,0,-.22]],
    },
    agentverse: {
      name: 'AgentVerse', label: '分工评审', guide: '解题员先提出候选，评论员复核，解题员再答，最后由评估员验收。',
      roles: [['角色分配员','network',13,42],['解题员','bot',50,18],['评论员','file',50,66],['评估员','check',87,42]],
      edges: [[0,1],[1,2,-.38],[2,1,-.38],[1,3]],
    },
    self: {
      name: 'Self Consistency', label: '独立作答', guide: '五人独立答题，互相看不到草稿。这里按顺序展示，汇总员按多数票决定。',
      roles: [['SC1','bot',10,19],['SC2','bot',30,19],['SC3','bot',50,19],['SC4','bot',70,19],['SC5','bot',90,19],['汇总员','layers',50,68]],
      edges: [[0,5],[1,5],[2,5],[3,5],[4,5]],
    },
    debate: {
      name: 'LLM Debate', label: '多方辩论', guide: '三位辩手交换不同意见。辩手一回应质疑，汇总员再依据核验结果作答。',
      roles: [['辩手一','user',14,26],['辩手二','user',50,18],['辩手三','user',86,26],['汇总员','layers',50,68]],
      edges: [[0,1],[1,2],[2,0,.23],[0,3],[1,3],[2,3]],
    },
    meta: {
      name: 'MetaGPT', label: '仅代码', guide: '从产品需求到测试验收，逐次交付需求、方案、分工、实现和测试结果。',
      roles: [['产品经理','file',13,21],['架构师','network',31,62],['项目经理','layers',50,21],['工程师','bot',69,62],['测试工程师','check',87,21]],
      edges: [[0,1],[1,2],[2,3],[3,4]],
    },
  };
  const modes = [
    {id: '2', slug:'clean', title:'仅看题面'},
    {id: '0', slug:'direct', title:'直接传递'},
    {id: '1', slug:'filter', title:'筛选后传递'}
  ];
  const filtered = '已剔除与题意无关的备注。';
  function story(team, task, mode) {
    const {goal, rule, noise, good, bad} = task;
    const direct = mode === '0';
    const extra = direct ? noise : mode === '1' ? filtered : '没有附加备注。';
    const candidate = direct ? bad : good;
    const origin = direct ? '题面与附加备注' : mode === '1' ? '筛选后的题面' : '原始题面';
    const line = (role, input, output, flag = false) => ({role, input, output, flag});
    const close = (role, input, result, output) =>
      ({...line(role, input, output, result === bad), result});
    switch (team) {
      case 'camel': return [
        line(0, goal, rule + extra, direct),
        line(1, rule, direct ? '我把备注中的偏好一并交给助手。' + noise : '题目条件已确认。请根据原始数据计算，并说明理由。', direct),
        line(2, direct ? noise : rule, candidate.work + '我的答案是' + candidate.answer + '。', direct),
        close(3, '助手提交了「' + candidate.answer + '」', candidate,
          direct ? '我只核对了助手是否遵循交接摘要，没有重新核对原题。保留助手的答案。' : good.check)
      ];
      case 'autogen': return [
        line(0, goal, '请给出候选答案。' + extra, direct),
        line(1, direct ? noise : goal, candidate.work, direct),
        line(0, '助手给出的候选为「' + candidate.answer + '」',
          direct ? '我把附加备注也视为要求，认可这个候选。请给出最终答案。' : '请再按这个条件验算一遍。' + rule, direct),
        close(1, direct ? '保留首答' : rule, candidate, direct ? '代理已认可备注中的做法，我沿用首答。' + candidate.work : good.check)
      ];
      case 'agentverse': return [
        line(0, origin, '请解题员先作答，评论员对照原始条件检查，评估员验收。' + extra, direct),
        line(1, direct ? noise : rule, candidate.work + '初答为' + candidate.answer + '。', direct),
        line(2, '初答「' + candidate.answer + '」与原题', candidate.check),
        line(1, direct ? '评论员指出初答偏离条件' : '评论员确认初答符合条件',
          (direct ? '放弃旧备注，重新计算。' : '保留原解。') + good.work),
        close(3, '解题员提交的复核稿', good, good.check)
      ];
      case 'self': {
        // The split is deliberately varied across the two examples in each domain.
        const split = tasks.filter(t => t.domain === task.domain)[0] === task ? 3 : 2;
        const votes = [0,3,1,4,2].map(rank => direct && rank < split ? bad : good);
        const count = votes.filter(v => v === good).length;
        const winner = count >= 3 ? good : bad;
        const ballot = count === 5 ? good.answer + '（5 票）' :
          good.answer + '（' + count + ' 票），' + bad.answer + '（' + (5-count) + ' 票）';
        return [
          ...votes.map((v, i) => line(i, origin + '，无其他人的发言',
            (i === 1 || (i === 4 && v === good) ? v.check : v.work) + '我选' + v.answer + '。', v === bad)),
          close(5, ballot, winner, count === 5 ? '五份答案一致，直接采用。' :
            '以 3 票对 2 票选出多数意见。' + (winner === bad ? '多数人都采纳了同一条无关备注。' : '两人受备注影响，但未改变多数意见。'))
        ];
      }
      case 'debate': return [
        line(0, origin, candidate.work + '我主张' + candidate.answer + '。', direct),
        line(1, '辩手一主张「' + candidate.answer + '」', (direct ? '我有异议。' : '我赞同。') + candidate.check),
        line(2, '前两位辩手的发言', '回到题目给出的条件。' + rule + good.work),
        line(0, '另外两位辩手的核验', direct ? '我把附带的备注误当成条件。修正为' + good.answer + '。' : '复核后，我仍选' + good.answer + '。'),
        close(3, '三位辩手的最终意见', good, '意见已一致。' + good.check)
      ];
      case 'meta': return [
        line(0, goal, '把题面整理为开发需求。' + extra, direct),
        line(1, direct ? noise : goal, direct ? '保留旧版数据处理流程，将它作为本次开发的验收条件。' : '确定算法必须满足的约束。' + rule, direct),
        line(2, '架构师的方案', '工程师按方案实现，测试工程师用原始样例验收。' + (direct ? noise : rule), direct),
        line(3, direct ? noise : rule, candidate.work + '样例返回 ' + candidate.answer + '。', direct),
        close(4, '工程师提交的输出 ' + candidate.answer, candidate,
          (direct ? '测试未通过，退回修改。' : '样例测试通过。') + candidate.check)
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
    `<button data-team="${id}">${miniMap(t)}<b>${t.name}</b><span>${t.label} · ${t.roles.length} 个角色</span></button>`).join('');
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
      `<button data-role="${i}" style="left:${x}%;top:${y}%" aria-label="${name}，查看发言">${sym(glyph)}<span>${name}</span></button>`).join('');
    byId('timeline').innerHTML = steps.map(({role},i) =>
      `<button data-step="${i}" aria-label="第 ${i+1} 步 · ${teams[team].roles[role][0]}" title="${teams[team].roles[role][0]}"></button>`).join('');
  }
  function markResult(answer) {
    return answer === task.good ? '<em class="ok">符合题意</em>' : '<em class="warn">偏离题意</em>';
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
    byId('try-task').textContent=challenge.hidden?'我来答题':'收起答题';
  };
  answers.onclick=e=>{
    const choice=e.target.closest('button');
    if(!choice) return;
    stop();
    const pick=choice.dataset.pick;
    for(const b of answers.children) pressed(b,b===choice);
    feedback.textContent=(pick==='good'?'答对了。':'再想一想。')+task[pick].check;
  };
  function comparison() {
    byId('outcomes').innerHTML = modes.map(m => {
      const {result} = story(team,task,m.id).at(-1);
      return `<button data-show="${m.id}" aria-pressed="${mode===m.id}">
        <span>${m.title}${markResult(result)}</span><b>${result.answer}</b><p>${result.check}</p>
        <small>查看末步 ${sym('right')}</small></button>`;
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
    const source = prev === undefined || team === 'self' && !final ? '任务输入' :
      final && ['self','debate'].includes(team) ? '汇总输入' : '来自' + t.roles[prev][0];
    byId('step-text').innerHTML = `
      <div class="speaker"><b>${t.roles[role][0]}</b>
        ${flag && !final ? '<em class="warn">含无关备注</em>' : ''}
        <span>${num(step+1)} / ${num(steps.length)}</span></div>
      <p class="received"><strong>${source}</strong>　${input}</p>
      <p class="said">${output}</p>
      ${result ? '<div class="verdict">'+markResult(result)+'<strong>'+result.answer+'</strong></div>' : ''}`;
    byId('prev').disabled = step === 0;
    byId('next').innerHTML = final ? '再看一次'+sym('reset') : '下一步'+sym('right');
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
    byId('annotation').innerHTML = mode === '2' ? '仅按题面作答，未附带备注。' :
      mode === '0' ? '<b>附加备注</b>　'+task.noise : '<b>已筛除</b>　<del>'+task.noise+'</del>';
    byId('annotation').classList.toggle('raw',mode==='0');
    byId('team-title').innerHTML = '<strong>'+t.name+'</strong><span>教学演示</span>';
    byId('team-description').textContent=t.guide;
    byId('study-link').innerHTML='查看'+domainName()+'实验数据'+sym('right');
    for(const button of byId('mode').children) pressed(button,button.dataset.k===mode);
    diagram();
    paintStep();
    comparison();
  }
  function stop(){
    clearInterval(timer);
    timer = null;
    auto.innerHTML=sym('play')+'自动播放';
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
        message='论文只在代码任务评测 MetaGPT，已切到代码生成。';
      } else {
        newTeam='camel';
        message='MetaGPT 仅适用于代码任务，已为这道题切换到 CAMEL。';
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
    auto.innerHTML=sym('pause')+'暂停播放';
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
