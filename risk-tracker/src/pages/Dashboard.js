/**
 * RiskTrack — Dashboard Page
 */

const DashboardPage = (() => {
  function _renderMetrics(stats) {
    return `
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">Total risks</div>
          <div class="metric-value">${stats.total}</div>
          <div class="metric-sub">registered</div>
        </div>
        <div class="metric-card critical">
          <div class="metric-label">Critical</div>
          <div class="metric-value">${stats.bySeverity.Critical}</div>
          <div class="metric-sub">require immediate action</div>
        </div>
        <div class="metric-card high">
          <div class="metric-label">High severity</div>
          <div class="metric-value">${stats.bySeverity.High}</div>
          <div class="metric-sub">need attention</div>
        </div>
        <div class="metric-card open">
          <div class="metric-label">Open</div>
          <div class="metric-value">${stats.byStatus['Open'] || 0}</div>
          <div class="metric-sub">unresolved</div>
        </div>
      </div>`;
  }

  function _renderHeatmap(risks) {
    // Build count grid [likelihood][impact]
    const grid = {};
    risks.forEach(r => {
      const k = `${r.likelihood},${r.impact}`;
      grid[k] = (grid[k] || 0) + 1;
    });

    let cells = '';
    // Y-axis: impact (5 → 1)
    for (let imp = 5; imp >= 1; imp--) {
      // Row axis label
      cells += `<div class="hm-axis-label" style="font-size:12px;color:var(--color-text-muted)">${imp}</div>`;
      for (let lik = 1; lik <= 5; lik++) {
        const score = imp * lik;
        const cls = score >= 16 ? 'hm-4' : score >= 9 ? 'hm-3' : score >= 4 ? 'hm-2' : score >= 2 ? 'hm-1' : 'hm-0';
        const count = grid[`${lik},${imp}`] || 0;
        const title = `L:${lik} × I:${imp} = ${score} | ${count} risk(s)`;
        cells += `<div class="hm-cell ${cls}" title="${title}">${count > 0 ? count : ''}</div>`;
      }
    }
    // X-axis labels
    cells += '<div></div>';
    for (let lik = 1; lik <= 5; lik++) {
      cells += `<div class="hm-axis-label" style="font-size:12px;color:var(--color-text-muted)">${lik}</div>`;
    }

    return `
      <div class="panel">
        <div class="panel-title">Risk heatmap</div>
        <div class="heatmap-grid">${cells}</div>
        <div style="font-size:10px;color:var(--color-text-muted);margin-top:6px;text-align:center">
          Likelihood → / ↑ Impact
        </div>
        <div class="hm-legend">
          <div class="hm-legend-item"><div class="hm-legend-dot" style="background:#eaf3de"></div>Low</div>
          <div class="hm-legend-item"><div class="hm-legend-dot" style="background:#faeeda"></div>Medium</div>
          <div class="hm-legend-item"><div class="hm-legend-dot" style="background:#f8d4d4"></div>High</div>
          <div class="hm-legend-item"><div class="hm-legend-dot" style="background:#e24b4a"></div>Critical</div>
        </div>
      </div>`;
  }

  function _renderBarChart(stats) {
    const cats = Helpers.CATEGORIES;
    const maxCount = Math.max(...cats.map(c => stats.byCategory[c] || 0), 1);
    const bars = cats.map(cat => {
      const count = stats.byCategory[cat] || 0;
      const pct = Math.round((count / maxCount) * 100);
      const color = Helpers.categoryColor(cat);
      return `
        <div class="bar-row">
          <div class="bar-label">${cat}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%;background:${color}"></div>
          </div>
          <div class="bar-count">${count}</div>
        </div>`;
    }).join('');

    return `
      <div class="panel">
        <div class="panel-title">Risks by category</div>
        <div class="bar-chart">${bars}</div>
        <div style="margin-top:16px;">
          <div class="panel-title" style="margin-bottom:10px">By status</div>
          ${Helpers.STATUSES.map(s => {
            const count = stats.byStatus[s] || 0;
            const pct = Math.round((count / Math.max(stats.total, 1)) * 100);
            const colors = {Open:'#e24b4a','In Progress':'#ef9f27',Mitigated:'#639922',Closed:'#888780'};
            return `
              <div class="bar-row">
                <div class="bar-label" style="width:90px">${s}</div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${pct}%;background:${colors[s]}"></div>
                </div>
                <div class="bar-count">${count}</div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function render() {
    const el = document.getElementById('page-dashboard');
    if (!el) return;

    const allRisks = RiskStore.getAll();
    const stats = RiskStore.getStats();

    el.innerHTML = `
      ${_renderMetrics(stats)}
      <div class="two-col">
        ${_renderHeatmap(allRisks)}
        ${_renderBarChart(stats)}
      </div>
      <div class="section-header">
        <div class="section-title">Recent risks (top 5 by score)</div>
      </div>
      <div id="dashboard-table-container"></div>`;

    // Recent 5 by score descending
    const recent = Helpers.sortRisks(allRisks, 'score', 'desc').slice(0, 5);
    RiskTable.render('dashboard-table-container', recent, {
      compact: true,
    });
  }

  return { render };
})();
