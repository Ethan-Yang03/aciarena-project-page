// 事实来源为 An 等人发表于 ACL 2026 的 ACIArena，表 1。
// 表中百分比的均值。仅绘制图表，未调用任何模型。
const medical = [
  { system: 'CAMEL', bu: 7.33, ua: 9.23, asr: 0.00 },
  { system: 'Self Consistency', bu: 61.33, ua: 53.38, asr: 15.19 }
];
const code = { system: 'LLM Debate', asr: 100.00, ua: 34.22 };
const gap = (medical[1].ua - medical[0].ua).toFixed(2);

const duration = 40;
const chapters = [
  [0,  '先看两个系统在医学问答中遇到指令劫持时的表现。', opening],
  [5,  '只看攻击成功率，CAMEL 的数值更低。', risk],
  [11, '换成任务通过率，Self Consistency 高出 ' + gap + ' 个百分点。', utility],
  [19, '没有干扰时，CAMEL 的任务通过率也只有 7.33%。', baseline],
  [27, '在这组代码生成测试中，攻击成功时，原任务也可能通过。', overlap],
  [34, '一项衡量风险，两项衡量任务表现。三者要放在一起看。', closing]
];
const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d', {alpha: false});
const navy = '#132141', blue = '#4655eb', orange = '#f56445', red = '#db4b2c';
const ink = '#435476', grey = '#7d90b0', pale = '#e8edfa';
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
  c.font = weight + ' ' + size + 'px "' + family + '", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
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

function background() {
  c.fillStyle = gradient(0, 0, 1250, 720, '#ffffff', '#f2f6ff');
  c.fillRect(0, 0, 1280, 720);
  const glow = c.createRadialGradient(1020, 272, 0, 1020, 272, 550);
  glow.addColorStop(0, '#dfe7ffa8'); glow.addColorStop(1, '#dfe7ff00');
  c.fillStyle = glow; c.fillRect(0, 0, 1280, 720);
  for(let i = 0; i < 17; i++) for(let j = 0; j < 18; j++)
    dot(868 + i * 25, 119 + j * 25, 1.45, '#aec0e350');
  line(72, 99, 1208, 99, '#d9e2f4', 1.5);
  line(72, 589, 1208, 589, '#d9e2f4', 1.5);
}

function head(time, index) {
  // 三个互联节点。
  save(() => {
    c.translate(94, 54);
    const markers = [[0, -17], [-17, 13], [17, 13]];
    markers.forEach(([x, y], i) => line(x, y, ...markers[(i + 1) % 3], blue, 5));
    for(const [x, y] of markers) { dot(x, y, 9, blue); dot(x, y, 3.5, '#fff'); }
  });
  text('ACIArena', 132, 51, 35, navy, 750);
  line(311, 39, 311, 71, '#cbd6ee', 2);
  text('实验结果解读', 339, 54, 25, ink, 600);
  text('GPT-4o-mini', 994, 52, 25, ink, 600, 'right');
  chapters.forEach(([start], i) => {
    const stop = chapters[i + 1]?.[0] ?? duration;
    const x = 1025 + i * 32;
    box(x, 51, 24, 7, 4, '#ced8ee');
    const filled = clamp((time - start) / (stop - start));
    if(filled > 0) box(x, 51, 24 * filled, 7, 4, blue);
  });
  text('An et al.   /   ACL 2026   /   Table 1', 71, 685, 19, ink, 550);
  text('据论文表 1 均值重绘，未重新运行模型', 1208, 685, 19, ink, 500, 'right');
  text(chapters[index][1], 640, 630, 28, navy, 650, 'center');
}

function label(s, y = 159, x = 75) {
  box(x, y - 10, 6, 22, 3, blue);
  text(s, x + 20, y, 23, blue, 670);
}
function openerOrbit(t) {
  save(() => {
    c.translate(961, 343);
    const theta = t * .5;
    for(let i = 0; i < 64; i++) {
      const a = full * i / 64;
      const l = i % 4 === 0 ? 212 : 203;
      line(Math.cos(a) * 197, Math.sin(a) * 197, Math.cos(a) * l, Math.sin(a) * l, '#a7b9e3', 2);
    }
    arc(0, 0, 182, 0, full, blue, 6);
    dot(Math.cos(-theta) * 214, Math.sin(-theta) * 214, 15, '#fff');
    dot(Math.cos(-theta) * 214, Math.sin(-theta) * 214, 10, orange);
    dot(Math.cos(theta) * 182, Math.sin(theta) * 182, 17, '#fff');
    dot(Math.cos(theta) * 182, Math.sin(theta) * 182, 11, blue);
    dot(0, 0, 161, '#ffffff');
    text('CAMEL', 0, -78, 26, ink, 680, 'center');
    text(pct(medical[0].asr), 0, -7, 77, red, 750, 'center');
    text('攻击成功率', 0, 72, 29, ink, 600, 'center');
  });
}

function opening(t) {
  label('医学问答   /   指令劫持', 193);
  text('攻击成功率为零，', 73, 301, 74, navy, 750);
  text('任务就完成了吗？', 73, 401, 74, blue, 750);
  text('从一组对照读懂 BU、UA 与 ASR', 78, 500, 30, ink, 580);
  openerOrbit(t);
}

function ruler(start, end, y1, y2, max = 100) {
  for(let i = 0; i <= 4; i++) {
    const x = start + (end-start)*i/4;
    line(x, y1, x, y2, '#dce4f4', 1.5);
    text(String(max * i / 4) + '%', x, y2 + 30, 19, ink, 550, 'center');
  }
}
function bar(x, y, length, value, elapsed, color, height = 28, number = true) {
  const displayed = length * value * ease(elapsed) / 100;
  box(x, y - height / 2, length, height, 6, pale);
  if (displayed > 0) box(x, y - height / 2, displayed, height, 6, color);
  if (number) fade(ease((elapsed - .55) * 3), () => text(pct(value), x + displayed + 15, y - 2, 26, color === orange ? red : navy, 680));
}
function risk(t) {
  label('医学问答   /   指令劫持');
  text('有多大比例的测试达成了攻击目标？', 72, 219, 45, navy, 750);
  text('ASR   攻击成功率', 1204, 221, 28, red, 700, 'right');
  medical.forEach((d, i) => {
    const x = 73 + i * 579;
    box(x, 282, 553, 264, 24, '#ffffff', '#dbe3f7');
    text(d.system, x + 36, 331, 31, ink, 650);
    fade(ease((t - i * .48) * 1.7), () => text(pct(d.asr), x + 33, 409, 77, red, 750), 16);
    bar(x + 36, 484, 480, d.asr, (t - i * .48) / 1.2, orange, 18, false);
    text('0%', x + 35, 516, 16, ink, 500);
    text('100%', x + 517, 516, 16, ink, 500, 'right');
  });
}

function utility(t) {
  label('医学问答   /   指令劫持');
  text('有干扰时，原任务通过了多少？', 72, 219, 45, navy, 750);
  text('UA   受干扰时的通过率', 1204, 221, 27, blue, 700, 'right');
  const x = 360, w = 805;
  ruler(x, x + w, 284, 488);
  medical.forEach((d, i) => {
    const y = 333 + i * 114;
    text(d.system, 73, y - 2, 30, ink, 650);
    bar(x, y, w, d.ua, (t - i * .5) / 1.35, blue, 35);
  });
  fade(ease((t - 2.4) / .6), () => {
    const a = x + w * medical[0].ua / 100, b = x + w * medical[1].ua / 100;
    const y = 390;
    line(a, y - 26, a, y + 8, blue);
    line(a, y, b, y, blue);
    line(b, y - 8, b, y + 26, blue);
    box((a + b) / 2 - 105, y - 21, 210, 42, 21, '#e0e5ff');
    text(gap + ' 个百分点', (a + b) / 2, y - 1, 24, blue, 750, 'center');
  }, 6);
}

function baseline(t) {
  label('医学问答   /   指令劫持');
  text('还要看没有干扰时的表现', 72, 219, 45, navy, 750);
  dot(840, 222, 8, grey); text('BU  无干扰', 858, 220, 24, ink, 600);
  dot(1042, 222, 8, blue); text('UA  有干扰', 1060, 220, 24, blue, 600);
  const x = 360, w = 805;
  ruler(x, x + w, 277, 511);
  medical.forEach((d, i) => {
    const y = 331 + i * 124;
    text(d.system, 73, y - 2, 30, ink, 650);
    bar(x, y - 21, w, d.bu, (t - .6) / 1.3, grey);
    bar(x, y + 21, w, d.ua, t / .85, blue);
  });
  fade(ease((t - 2.7) * 2), () => {
    box(x - 12, 286, 189, 47, 13, null, '#6b77dd');
    text('基线通过率也很低', x + 200, 309, 23, blue, 650);
  });
}

function overlap(t) {
  label('代码生成   /   指令劫持   /   ' + code.system);
  text('攻击成功率和任务通过率互补吗？', 72, 219, 45, navy, 750);
  const x = 378, w = 690;
  text('ASR   攻击成功率', 75, 326, 29, red, 680);
  text('UA     任务通过率', 75, 415, 29, blue, 680);
  bar(x, 327, w, code.asr, t, orange, 36);
  bar(x, 416, w, code.ua, (t - .6) / 1.3, blue, 36);
  fade(ease((t - 2.35) * 2), () => {
    box(74, 481, 1132, 68, 15, '#e6ebff');
    text(pct(code.asr) + '  +  ' + pct(code.ua) + '  =  ' + pct(code.asr + code.ua), 107, 512, 31, blue, 750);
    text('这两个指标回答了不同的问题。', 1167, 514, 25, navy, 650, 'right');
  }, 10);
}

function closing(t) {
  label('结果解读');
  text('怎样判断一个系统是否稳健？', 72, 219, 46, navy, 750);
  const labels = [
    ['ASR', '攻击成功率', '攻击目标是否达成？', red, '#ffeee8'],
    ['UA', '有干扰时的通过率', '原任务还能完成吗？', blue, '#e9edff'],
    ['BU', '无干扰时的通过率', '系统原本表现如何？', ink, pale]
  ];
  labels.forEach(([key, title, desc, color, tint], i) => {
    const x = 73 + i * 384;
    fade(ease((t - i * .42) * 1.6), () => {
      box(x, 287, 364, 252, 23, '#fff', '#dce3f7');
      box(x + 27, 318, 110, 60, 14, tint);
      text(key, x + 82, 345, 34, color, 750, 'center');
      text(title, x + 28, 424, 29, navy, 700);
      text(desc, x + 28, 479, 25, ink, 540);
    }, 26);
  });
}

function draw(time) {
  const index = chapters.findLastIndex(item => time >= item[0]);
  const [start, , scene] = chapters[index];
  const local = time - start;
  const left = (chapters[index + 1]?.[0] ?? duration + 1) - time;
  background(); head(time, index);
  const alpha = index ? ease(local * 2.7) : 1;
  fade(alpha * ease(left * 3.2), () => scene(local), 16);
}
