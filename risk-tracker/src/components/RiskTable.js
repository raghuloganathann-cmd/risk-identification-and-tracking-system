/**
 * RiskTrack — Risk Table Component
 * Reusable sortable/filterable risk table
 */

const RiskTable = (() => {
  function _rowAvatar(owner) {
    const color = Helpers.avatarColor(owner);
    const inits = Helpers.initials(owner);
    return `<div class="avatar" style="background:${color}">${Helpers.esc(inits)}</div>`;
  }

  function _dueDateCell(dateStr, status) {
    if (!dateStr) return '<td class="due-date">—</td>';
    const ds = Helpers.dueDateStatus(dateStr);
    const cls = (status === 'Closed' || status === 'Mitigated') ? '' : ds;
    const label = Helpers.formatDate(dateStr);
    const extra = cls === 'overdue' ? ' ⚠' : '';
    return `<td><span class="due-date ${cls}">${label}${extra}</span></td>`;
  }

  function render(containerId, risks, opts = {}) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const {
      compact = false,
      onEdit = null,
      onDelete = null,
      onSort = null,
      sortField = '',
      sortDir = 'asc',
    } = opts;

    if (!risks.length) {
      el.innerHTML = `
        <div class="table-wrap">
          <div class="empty-state">
            <div class="empty-state-icon">📋</div>
            No risks match the current filters.
          </div>
        </div>`;
      return;
    }

    function sortHeader(label, field) {
      if (!onSort) return `<th>${label}</th>`;
      const cls = sortField === field ? `sortable sort-${sortDir}` : 'sortable';
      return `<th class="${cls}" data-field="${field}">${label}</th>`;
    }

    const headerFull = `
      <tr>
        ${sortHeader('ID', 'id')}
        ${sortHeader('Risk', 'title')}
        ${sortHeader('Category', 'category')}
        ${sortHeader('Severity', 'severity')}
        <th>L</th><th>I</th>
        ${sortHeader('Score', 'score')}
        ${sortHeader('Status', 'status')}
        ${sortHeader('Owner', 'owner')}
        ${sortHeader('Due date', 'dueDate')}
        <th>Actions</th>
      </tr>`;

    const headerCompact = `
      <tr>
        ${sortHeader('Risk', 'title')}
        ${sortHeader('Severity', 'severity')}
        ${sortHeader('Status', 'status')}
        ${sortHeader('Owner', 'owner')}
        ${sortHeader('Due date', 'dueDate')}
      </tr>`;

    const rows = risks.map(r => {
      const sev = Helpers.getSeverity(r.likelihood, r.impact);
      const score = Helpers.getScore(r);
      const sc = Helpers.scoreColors(score);
      const statCls = Helpers.statusClass(r.status);
      const avatarHtml = _rowAvatar(r.owner);

      if (compact) {
        return `
          <tr>
            <td>
              <div class="risk-title">${Helpers.esc(r.title)}</div>
              <div class="risk-meta">${Helpers.esc(r.id)} · ${Helpers.esc(r.category)}</div>
            </td>
            <td><span class="badge ${Helpers.severityClass(sev)}">${sev}</span></td>
            <td>
              <div class="status-cell">
                <span class="status-dot ${statCls}"></span>
                ${Helpers.esc(r.status)}
              </div>
            </td>
            <td>
              <div class="owner-cell">
                ${avatarHtml}
                <span style="font-size:12px">${Helpers.esc(r.owner)}</span>
              </div>
            </td>
            ${_dueDateCell(r.dueDate, r.status)}
          </tr>`;
      }

      const actions = (onEdit || onDelete) ? `
        <td>
          <div class="action-cell">
            ${onEdit   ? `<button class="icon-btn" data-action="edit"   data-id="${r.id}" title="Edit risk">✎</button>` : ''}
            ${onDelete ? `<button class="icon-btn danger" data-action="delete" data-id="${r.id}" title="Delete risk">✕</button>` : ''}
          </div>
        </td>` : '<td></td>';

      return `
        <tr>
          <td class="risk-id">${Helpers.esc(r.id)}</td>
          <td>
            <div class="risk-title">${Helpers.esc(r.title)}</div>
            <div class="risk-meta">${Helpers.esc(r.description.slice(0, 55))}${r.description.length > 55 ? '…' : ''}</div>
          </td>
          <td><span class="cat-tag">${Helpers.esc(r.category)}</span></td>
          <td><span class="badge ${Helpers.severityClass(sev)}">${sev}</span></td>
          <td style="text-align:center">${r.likelihood}</td>
          <td style="text-align:center">${r.impact}</td>
          <td>
            <span class="score-badge" style="background:${sc.bg};color:${sc.color}">${score}</span>
          </td>
          <td>
            <div class="status-cell">
              <span class="status-dot ${statCls}"></span>
              ${Helpers.esc(r.status)}
            </div>
          </td>
          <td>
            <div class="owner-cell">
              ${avatarHtml}
              <span style="font-size:12px">${Helpers.esc(r.owner)}</span>
            </div>
          </td>
          ${_dueDateCell(r.dueDate, r.status)}
          ${actions}
        </tr>`;
    }).join('');

    el.innerHTML = `
      <div class="table-wrap">
        <table class="risk-table">
          <thead>${compact ? headerCompact : headerFull}</thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    // Bind sort headers
    if (onSort) {
      el.querySelectorAll('th[data-field]').forEach(th => {
        th.addEventListener('click', () => {
          const field = th.dataset.field;
          const dir = (sortField === field && sortDir === 'asc') ? 'desc' : 'asc';
          onSort(field, dir);
        });
      });
    }

    // Bind action buttons
    el.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const { action, id } = btn.dataset;
        if (action === 'edit' && onEdit)     onEdit(id);
        if (action === 'delete' && onDelete) onDelete(id);
      });
    });
  }

  return { render };
})();
