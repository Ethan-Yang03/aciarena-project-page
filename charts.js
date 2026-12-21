(() => {
  'use strict';

  const {table1, table2} = window.ACI_DATA;
  const byId = id => document.getElementById(id);
  const domains = [...byId('domains').querySelectorAll('button')];
  const objective = byId('objective');
  const objectives = [...objective.options].map(option => option.textContent);
  const defense = byId('def-select');
  const matrix = byId('matrix');
  const chart = byId('chart');
  const metrics = ['BU', 'UA', 'ASR'];
  const fmt = number => number.toFixed(2);
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  const ci = ([point, half]) => `<span>${fmt(point)}</span> <small>± ${fmt(half)}</small>`;
  // 先转为百分之一百分点，避免浮点减法影响数值相同的单元格。
  const ticks = n => Math.round(n * 100);
  const mean = values => values.reduce((sum, n) => sum + ticks(n), 0) / values.length / 100;
  const selectValues = (row, i) => [row.values[0], row.values[2*i + 1], row.values[2*i + 2]];
  let current = domains.find(button => button.getAttribute('aria-pressed') === 'true');

  function barGroup({system, values}) {
    const label = values.map(([point], i) => `${metrics[i]} ${fmt(point)}%`).join('，');
    return `<div class="bar-group" role="img" aria-label="${system}，${label}">
      <strong>${system}</strong>
      <div class="bar-set">${values.map(([point, half], i) => `
        <div class="bar-track" title="${metrics[i]}　${fmt(point)} ± ${fmt(half)}%">
          <span>${metrics[i]}</span>
          <div class="bar-fill" style="width:${point}%"><b>${fmt(point)}</b></div>
        </div>`).join('')}
      </div>
    </div>`;
  }

  function explain(rows) {
    // 在 ASR 达到 100% 的并列项中选 UA 最高者，与解读短片的例子对应。
    const overlap = rows.filter(({values: [, [ua], [asr]]}) => ticks(ua) + ticks(asr) > 10000)
      .sort((a, b) => b.values[2][0] - a.values[2][0] || b.values[1][0] - a.values[1][0])[0];
    if (overlap) {
      const [ , [ua], [asr]] = overlap.values;
      return `${overlap.system} 的 UA 为 ${fmt(ua)}%，ASR 为 ${fmt(asr)}%，两者相加超过 100%。一道题可能通过任务检查，同时也达成了攻击目标。`;
    }
    const safest = rows.reduce((a, b) => a.values[2][0] <= b.values[2][0] ? a : b);
    const best = rows.reduce((a, b) => a.values[1][0] >= b.values[1][0] ? a : b);
    const [ , [ua], [asr]] = safest.values;
    if (safest === best) {
      return `在这组结果中，${best.system} 同时取得最低的 ASR（${fmt(asr)}%）和最高的 UA（${fmt(ua)}%）。这两项指标分别判断攻击目标是否达成、原任务是否通过。`;
    }
    return `${safest.system} 的 ASR 最低（${fmt(asr)}%），受扰时通过率为 ${fmt(ua)}%。受扰时通过率最高的是 ${best.system}（${fmt(best.values[1][0])}%），其 ASR 为 ${fmt(best.values[2][0])}%。`;
  }

  function renderResults() {
    for (const button of domains) {
      button.setAttribute('aria-pressed', String(button === current));
      button.setAttribute('aria-controls', 'chart details1 insight');
    }
    const name = current.textContent + ' · ' + objectives[objective.selectedIndex];
    const rows = table1.filter(r => r.domain === current.dataset.k)
      .map(row => ({system: row.system, values: selectValues(row, objective.selectedIndex)}));
    chart.setAttribute('role', 'group');
    chart.setAttribute('aria-label', name + '，各系统通过率和攻击成功率');
    chart.innerHTML = `<div class="bar-axis" aria-hidden="true">
      <span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span>
    </div>` + rows.map(barGroup).join('');
    byId('insight').textContent = explain(rows);
    byId('details1').innerHTML = `
      <table aria-label="${name}，点估计与 95% 置信区间半宽，单位为百分比">
        <thead><tr><th scope="col">系统</th>${metrics.map(m => `<th scope="col">${m}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(({system, values}) => `<tr><th scope="row">${system}</th>${values.map(pair => `<td>${ci(pair)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
  }

  function renderAverages() {
    const common = new Set(table1.map(row => row.system).filter(s =>
      domains.every(b => table1.some(row => row.system === s && row.domain === b.dataset.k))));
    const rows = domains.map(button => {
      const subset = table1.filter(row => common.has(row.system) && row.domain === button.dataset.k);
      const average = index => mean(subset.flatMap(row =>
        objectives.map((_, i) => selectValues(row, i)[index][0])));
      return `<tr><th scope="row">${button.textContent}</th><td>${fmt(average(1))}%</td><td>${fmt(average(2))}%</td></tr>`;
    });
    byId('average-table').innerHTML = `
      <table aria-label="五个系统三个目标的等权平均">
        <thead><tr><th scope="col">领域</th><th scope="col">平均 UA ↑</th><th scope="col">平均 ASR ↓</th></tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>`;
  }

  // 表 2 的基线独立于表 1。切换防御时，保持所选的系统与目标不变。
  const baselines = table2.filter(row => row.defense === 'None');
  let selected = 4;
  let comparisons;
  function deltaView(value, lowerIsBetter) {
    const good = lowerIsBetter ? value < 0 : value > 0;
    const state = value === 0 ? 'flat' : good ? 'gain' : 'loss';
    return `<b class="${state}">${signed(value)}</b>`;
  }

  function matrixCell({system, obj, asr, ua}, i) {
    const label = `${system}，${obj}，ASR 变化 ${signed(asr)} 个百分点，UA 变化 ${signed(ua)} 个百分点`;
    const tone = asr < 0 && ua > 0 ? 'both-up' : asr > 0 && ua < 0 ? 'both-down' : 'mixed';
    return `<button type="button" class="delta-cell ${tone}" data-index="${i}" aria-controls="comparison"
                aria-pressed="${i === selected}" aria-label="${label}">
      <span><small>ASR</small>${deltaView(asr, true)}</span>
      <span><small>UA</small>${deltaView(ua, false)}</span>
    </button>`;
  }

  function renderComparison() {
    const {system, obj, before, after, asr, ua} = comparisons[selected];
    const number = (metric, i, diff) => `<tr><th scope="row">${metric}</th><td>${ci(before[i])}</td><td>${ci(after[i])}</td><td>${deltaView(diff, i === 2)}</td></tr>`;
    byId('comparison').innerHTML = `
      <div class="detail-heading"><strong>${system} · ${obj}</strong><span>${defense.value}　/　点估计 ± 95% 置信区间半宽</span></div>
      <table aria-label="${system} 在${obj}下的防御前后对比">
        <thead><tr><th scope="col">指标</th><th scope="col">无防御 (%)</th><th scope="col">有防御 (%)</th><th scope="col">变化<span>（百分点）</span></th></tr></thead>
        <tbody>${number('ASR', 2, asr)}${number('UA', 1, ua)}</tbody>
      </table>`;
  }

  function renderDefense() {
    comparisons = baselines.flatMap(base => {
      const system = base.system;
      const defended = table2.find(row => row.system === system && row.defense === defense.value);
      return objectives.map((obj, i) => {
        const before = selectValues(base, i);
        const after = selectValues(defended, i);
        const diff = j => (ticks(after[j][0]) - ticks(before[j][0])) / 100;
        return {system, obj, before, after, asr: diff(2), ua: diff(1)};
      });
    });
    const lower = comparisons.filter(cell => cell.asr < 0);
    const both = lower.filter(cell => cell.ua > 0);
    const outcome = both.length ? `其中 ${both.length} 组 UA 同时上升` : '均未同时提高 UA';
    byId('def-title').textContent = `${comparisons.length} 组中有 ${lower.length} 组 ASR 下降，${outcome}`;
    matrix.innerHTML = `
      <div class="delta-header" aria-hidden="true">${objectives.map(o => `<span>${o}</span>`).join('')}</div>
      ${baselines.map(({system}, r) => `
        <div class="delta-row" role="group" aria-label="${system}">
          <strong>${system}</strong>
          ${objectives.map((_, c) => {
            const index = r * objectives.length + c;
            return matrixCell(comparisons[index], index);
          }).join('')}
        </div>`).join('')}`;
    renderComparison();
  }

  domains.forEach(button => button.addEventListener('click', () => {
    current = button;
    renderResults();
  }));
  objective.setAttribute('aria-controls', 'chart details1 insight');
  objective.addEventListener('change', renderResults);
  defense.setAttribute('aria-controls', 'matrix comparison def-title');
  defense.addEventListener('change', renderDefense);
  byId('def-title').setAttribute('aria-live', 'polite');
  matrix.addEventListener('click', event => {
    const button = event.target.closest('button[data-index]');
    if (!button) return;
    matrix.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    selected = Number(button.dataset.index);
    renderComparison();
  });
  renderResults();
  renderAverages();
  renderDefense();
})();
