/**
 * RiskTrack — Risk Matrix Page (5×5 grid)
 */

const MatrixPage = (() => {
  function _cellClass(lik, imp) {
    const score = lik * imp;
    if (score >= 16) return 'critical';
    if (score >= 9)  return 'high';
    if (score >= 4)  return 'medium';
    return 'low';
  }

  function render() {
    const el = document.getElementById('page-matrix');
    if (!el) return;

    const risks = RiskStore.getAll();

    // Group risks by (likelihood, impact)
    const grid = {};
    risks.forEach(r => {
      const k = `${r.likelihood},${r.impact}`;
      if (!grid[k]) grid[k] = [];
      grid[k].push(r);
    });

    // Build 5×5 grid HTML (impact on Y: 5 top, likelihood on X: 1 left)
    let gridHTML = `
      <div class="matrix-grid" style="grid-template-columns: 80px repeat(5, 1fr);">
        <!-- Y-axis label -->
        <div style="grid-column:1;grid-row:1/7;display:flex;align-items:center;justify-content:center;">
          <span style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:12px;color:var(--color-text-muted);font-weight:500">Impact →</span>
        </div>`;

    // Column headers (likelihood)
    gridHTML += `<div class="matrix-axis" style="font-size:11px;color:var(--color-text-muted);">Likelihood</div>`;
    for (let lik = 1; lik <= 5; lik++) {
      gridHTML += `<div class="matrix-axis">${lik}</div>`;
    }

    // Rows: impact descending (5 → 1)
    for (let imp = 5; imp >= 1; imp--) {
      gridHTML += `<div class="matrix-axis">${imp}</div>`;
      for (let lik = 1; lik <= 5; lik++) {
        const cls = _cellClass(lik, imp);
        const score = lik * imp;
        const cellRisks = grid[`${lik},${imp}`] || [];
        const tags = cellRisks.map(r =>
          `<div class="matrix-risk-tag ${cls}" title="${Helpers.esc(r.title)} — ${Helpers.esc(r.owner)}"
                data-id="${r.id}">${Helpers.esc(r.id)}</div>`
        ).join('');
        gridHTML += `
          <div class="matrix-cell ${cls}" title="Score: ${score}">
            ${tags}
          </div>`;
      }
    }

    // X-axis sub-label
    gridHTML += `<div></div>`;
    for (let lik = 1; lik <= 5; lik++) {
      gridHTML += `<div class="matrix-axis" style="font-size:10px;color:var(--color-text-muted)">L${lik}</div>`;
    }

    gridHTML += '</div>';

    // Legend + summary
    const sevCounts = { critical: 0, high: 0, medium: 0, low: 0 };
    risks.forEach(r => { sevCounts[_cellClass(r.likelihood, r.impact)]++; });

    el.innerHTML = `
      <div class="section-header">
        <div class="section-title">5 × 5 Risk matrix</div>
        <div style="display:flex;gap:14px;font-size:12px">
          <span style="color:var(--color-critical-text)">■ Critical (${sevCounts.critical})</span>
          <span style="color:var(--color-high-text)">■ High (${sevCounts.high})</span>
          <span style="color:var(--color-medium-text)">■ Medium (${sevCounts.medium})</span>
          <span style="color:var(--color-low-text)">■ Low (${sevCounts.low})</span>
        </div>
      </div>
      <div class="panel matrix-container" style="padding:20px">${gridHTML}</div>
      <div style="margin-top:16px;font-size:12px;color:var(--color-text-muted)">
        Each cell shows risk IDs positioned by Likelihood (X-axis) × Impact (Y-axis). Click an ID to edit the risk.
      </div>`;

    // Click on risk tag → open edit modal
    el.querySelectorAll('.matrix-risk-tag[data-id]').forEach(tag => {
      tag.addEventListener('click', () => {
        Modal.open(tag.dataset.id, () => render());
      });
    });
  }

  return { render };
})();
