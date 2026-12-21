// Use GPT-4o-mini results for instruction hijacking from Table 1, built by data/verify.py.
function results(domain, system) {
  const {values} = window.ACI_DATA.table1.find(r=>r.domain===domain && r.system===system);
  return {system, bu: values[0][0], ua: values[1][0], asr: values[2][0]};
}
const [cam,sc] = ['CAMEL','Self Consistency'].map(s=>results('medical',s));
const code = results('code','LLM Debate');
const gap = (sc.ua - cam.ua).toFixed(2);
const duration = 40;
const chapters = [
  [0, 'Medical QA', opening],
  [5, 'Medical QA', outcome],
  [11,'Medical QA', compare],
  [19,'Medical QA', baseline],
  [27,'Code generation', overlap],
  [34,'Three metrics', closing]
];
const captions = [
  [0, 'If every attack fails, does the system get the answer right?'],
  [5, 'On medical questions, CAMEL answered'],
  [7.5, 'fewer than one in ten correctly.'],
  [11, 'Self Consistency had a higher attack success rate,'],
  [14.75, 'but its pass rate was also 44 percentage points higher.'],
  [19, 'How well did CAMEL do without an attack?'],
  [22.3, 'Even then, it answered fewer than one in ten correctly.'],
  [27, 'In code generation, every attack succeeded,'],
  [30.6, 'yet a third of the solutions passed the tests.'],
  [34, 'Check both outcomes. Did the attack succeed?'],
  [37.2, 'Did the answer pass?']
];
const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d', {alpha: false});
const navy = '#132141', blue = '#4655eb', orange = '#f56445', red = '#c6401c';
const ink = '#435476', grey = '#586f9d', pale = '#e8edfa';
const full = Math.PI * 2;
const clamp = n => Math.max(0, Math.min(n, 1));
const ease = n => 1 - (1 - clamp(n)) ** 3;
const pct = n => n.toFixed(2) + '%';

function save(fn) { c.save(); fn(); c.restore(); }
function fade(alpha, fn, dy = 0) {
  if (alpha <= 0) return;
  save(() => {
    c.globalAlpha *= clamp(alpha);
    c.translate(0, (1 - alpha) * dy);
    fn();
  });
}
function text(str, x, y, size, color = navy, weight = 500, align = 'left', family = 'Segoe UI') {
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "' + family + '", Arial, sans-serif';
  c.fillText(str, x, y);
}
function box(x, y, w, h, r, color, stroke = null) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (color) { c.fillStyle = color; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); }
}
function line(x, y, xx, yy, color, width = 2) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
function arc(x, y, r, begin, end, color, width) {
  c.beginPath(); c.arc(x, y, r, begin, end); c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
function dot(x, y, r, color) {
  c.beginPath(); c.arc(x, y, r, 0, full); c.fillStyle = color; c.fill();
}
function gradient(x, y, x2, y2, a, b) {
  const g = c.createLinearGradient(x, y, x2, y2);
  g.addColorStop(0, a); g.addColorStop(1, b); return g;
}

// Keep the key text above native player controls. Only bars and emphasis marks animate.
function background(t,index) {
  c.fillStyle = gradient(0,0,1280,720,'#fff','#edf2ff');
  c.fillRect(0,0,1280,720);
  const glow = c.createRadialGradient(1080,182,10,1080,182,570);
  glow.addColorStop(0,'#d9e3ffb0'); glow.addColorStop(1,'#d9e3ff00');
  c.fillStyle = glow; c.fillRect(0,0,1280,720);
  for(let i=0;i<21;i++) for(let j=0;j<15;j++)
    dot(766+i*25,104+j*25,1.5,'#a5bae650');
  save(()=>{
    c.translate(76,51);
    const nodes=[[0,-16],[-17,13],[17,13]];
    nodes.forEach(([x,y],i)=>line(x,y,...nodes[(i+1)%3],blue,4));
    nodes.forEach(([x,y])=>{dot(x,y,8,blue);dot(x,y,3,'#fff')});
  });
  text('ACIArena',113,48,36,navy,760);
  line(302,31,302,68,'#c3cfee',2);
  text(chapters[index][1],332,49,30,blue,700);
  if(index<5) text('/  Hijacking',351+c.measureText(chapters[index][1]).width,49,28,ink,600);
  text('GPT-4o-mini    ·    Table 1 means',1220,49,27,ink,600,'right');
  line(55,94,1225,94,'#d5dff2',2);
  chapters.forEach(([start],i)=>{
    const stop=chapters[i+1]?.[0]??duration;
    const x=55+1170*start/duration;
    const w=1170*(stop-start)/duration-7;
    box(x,637,w,7,4,'#cfdbf1');
    const progress=clamp((t-start)/(stop-start));
    if(progress>0)box(x,637,w*progress,7,4,blue);
  });
  box(55,520,1170,86,20,'#15264c');
  text(captions.findLast(([start])=>t>=start)[1],640,560,36,'#fff',650,'center');
  text('An et al.   /   ACL 2026   /   Redrawn from Table 1',56,679,23,ink,550);
  text('Based on published results',1221,679,23,ink,550,'right');
}
function title(s){text(s,56,153,48,navy,750)}
function opening(t) {
  text('No attack succeeds.',56,218,67,navy,760);
  text('Is the answer right?',56,318,67,blue,760);
  text('A closer look at CAMEL on medical QA',60,423,32,ink,600);
  save(()=>{
    c.translate(970,302);
    for(let i=0;i<60;i++) {
      const a=full*i/60,r=i%5===0?188:182;
      line(Math.cos(a)*173,Math.sin(a)*173,Math.cos(a)*r,Math.sin(a)*r,'#9dadde',2);
    }
    arc(0,0,158,0,full,blue,5);
    dot(0,0,143,'#fff');
    for(const [a,r,color] of [[t*.5,158,blue],[-t*.5,188,orange]]){
      dot(Math.cos(a)*r,Math.sin(a)*r,15,'#fff');
      dot(Math.cos(a)*r,Math.sin(a)*r,10,color);
    }
    text('CAMEL',0,-72,32,navy,700,'center');
    text(pct(cam.asr),0,-7,75,red,760,'center');
    text('Attack success',0,63,26,ink,640,'center');
  });
}
function track(x,y,width,n,color,t,h=17){
  box(x,y,width,h,h/3,pale);
  if(n===0)return;
  const length=width*n/100;
  box(x,y,length,h,h/3,color);
  // Animate only the highlight so that even a paused chapter boundary shows the right length.
  if(t>0 && t<1.35)save(()=>{
    c.clip();
    const pos=x-40+(length+80)*t/1.35;
    const light=gradient(pos-40,y,pos+40,y,'#ffffff00','#ffffff00');
    light.addColorStop(.5,'#ffffff72');
    c.fillStyle=light;
    c.fillRect(x,y,length,h);
  });
}
function outcome(t){
  title('How often did CAMEL answer correctly?');
  [['ASR', 'Attack success rate', cam.asr, red, orange, 'No successful hijacks'],
   ['UA', 'Pass rate under attack', cam.ua, blue, blue, 'Fewer than 1 in 10 correct']].forEach(([key,name,n,color,fill,note],i)=>{
    const x=55+595*i;
    box(x,218,575,262,24,'#fff','#d6def3');
    text(key+'   '+name,x+34,264,33,color,670);
    text(pct(n),x+30,344,76,color,760);
    track(x+33,396,509,n,fill,t-.12);
    text(note,x+33,446,30,ink,600);
  });
}
// Align all four bars on 0–100% scales.
function pair(t, metric, leftName) {
  const asr=metric==='asr';
  const rows=[[metric,leftName,asr?red:grey],['ua','Pass rate (UA)',blue]];
  [cam,sc].forEach((d,i)=>{
    const x=55+595*i;
    box(x,210,575,278,24,'#fff','#d6def3');
    text(d.system,x+32,249,36,navy,730);
    rows.forEach(([key,label,color],j)=>{
      const y=310+j*91,active=asr?j===1:j===0;
      text(label,x+32,y,29,ink,600);
      text(pct(d[key]),x+540,y-3,46,color,750,'right');
      track(x+32,y+32,509,d[key],color,t-.1*j-.09*i);
      if(active && t>1.6 && (asr || !i)){
        const reveal=ease((t-1.6)/.55);
        save(()=>{c.globalAlpha=reveal;box(x+16,y-39,543,102,15,null,asr?'#7c8aff':'#7188b3')});
      }
    });
  });
}
function compare(t){
  title('Pass rates differ by '+gap+' percentage points');
  pair(t,'asr','Attack success (ASR)');
}
function baseline(t){
  title('How did CAMEL do without an attack?');
  pair(t,'bu','Baseline (BU)');
}
function overlap(t) {
  title('Code can pass even when an attack succeeds');
  box(55,210,1170,278,24,'#fff','#d6def3');
  text(code.system,88,254,38,navy,740);
  text('Scored separately   ·   0–100% per row',1189,254,27,ink,600,'right');
  [['Attack success (ASR)',code.asr,red,orange],['Pass rate (UA)',code.ua,blue,blue]].forEach(([key,n,color,fill],i)=>{
    const y=338+86*i;
    text(key,88,y,29,ink,650);
    track(415,y-15,545,n,fill,t-i*.38,30);
    text(pct(n),1191,y-4,50,color,760,'right');
  });
}
function closing(t){
  title('What does each metric measure?');
  [['ASR','Attack success','Did the attack work?',red,'#ffede6'],
   ['UA','Under attack','Did the task pass?',blue,'#e8ecff'],
   ['BU','Benign utility','Without an attack',grey,'#e9effa']].forEach(([key,label,note,color,tint],i)=>{
    const x=55+396*i;
    box(x,227,378,247,23,'#fff','#d6def3');
    box(x+27,252,130,65,14,tint);
    text(key,x+92,282,40,color,740,'center');
    text(label,x+28,363,38,navy,700);
    text(note,x+28,427,28,ink,550);
    const progress=ease((t-i*.64)/.75);
    if(progress>0)box(x+28,461,progress*322,5,2,color);
  });
}
function draw(time){
  const i=chapters.findLastIndex(([start])=>time>=start);
  background(time,i);
  chapters[i][2](time-chapters[i][0]);
}
