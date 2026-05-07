/**
 * RiskTrack — Risk Register Page
 */

const RegisterPage = (() => {
  let _sortField = 'score';
  let _sortDir   = 'desc';
  let _search    = '';
  let _filterStatus   = '';
  let _filterSeverity = '';
  let _filterCategory = '';

  function _getFilters() {
    return {
      status:   document.getElementById('reg-filter-status')?.value   || _filterStatus,
      severity: document.getElementById('reg-filter-sev')?.value      || _filterSeverity,
      category: document.getElementById('reg-filter-cat')?.value      || _filterCategory,
    };
  }

  function _getFilteredSorted() {
    const search = (document.getElementById('reg-search')?.value || _search).trim();
    const filters = _getFilters();
    const filtered = Helpers.filterRisks(RiskStore.getAll(), filters, search);
    return Helpers.sortRisks(filtered, _sortField, _sortDir);
  }

  function _onEdit(id) {
    Modal.open(id, () => { render(); });
  }

  function _onDelete(id) {
    const r = RiskStore.getById(id);
    Modal.confirm(
      `Delete risk "${r?.title || id}"? This action cannot be undone.`,
      () => {
        RiskStore.delete(id);
        Helpers.showToast(`Risk ${id} deleted.`);
        render();
      }
    );
  }

  function _onSort(field, dir) {
    _sortField = field;
    _sortDir   = dir;
    _renderTable();
  }

  function _renderTable() {
    const risks = _getFilteredSorted();
    const count = risks.length;
    const total = RiskStore.getAll().length;
    const countEl = document.getElementById('reg-count');
    if (countEl) countEl.textContent = count === total ? `${total} risks` : `${count} of ${total} risks`;

    RiskTable.render('register-table-container', risks, {
      compact: false,
      onEdit: _onEdit,
      onDelete: _onDelete,
      onSort: _onSort,
      sortField: _sortField,
      sortDir: _sortDir,
    });
  }

  function render(sidebarFilter = null) {
    // Apply sidebar filter if provided
    if (sidebarFilter) {
      _filterStatus   = '';
      _filterSeverity = '';
      _filterCategory = '';
      if (sidebarFilter.type === 'status'   && sidebarFilter.value !== 'all') _filterStatus   = sidebarFilter.value;
      if (sidebarFilter.type === 'severity') _filterSeverity = sidebarFilter.value;
      if (sidebarFilter.type === 'category') _filterCategory = sidebarFilter.value;
    }

    const el = document.getElementById('page-risks');
    if (!el) return;

    el.innerHTML = `
      <div class="section-header">
        <div class="section-title">Risk register <span id="reg-count" style="font-weight:400;color:var(--color-text-muted);font-size:13px"></span></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input class="filter-input" id="reg-search" type="text" placeholder="Search risks…" value="${Helpers.esc(_search)}" />
          <select class="filter-select" id="reg-filter-status">
            <option value="">All status</option>
            ${Helpers.STATUSES.map(s => `<option value="${s}" ${_filterStatus===s?'selected':''}>${s}</option>`).join('')}
          </select>
          <select class="filter-select" id="reg-filter-sev">
            <option value="">All severity</option>
            ${['Critical','High','Medium','Low'].map(s => `<option value="${s}" ${_filterSeverity===s?'selected':''}>${s}</option>`).join('')}
          </select>
          <select class="filter-select" id="reg-filter-cat">
            <option value="">All categories</option>
            ${Helpers.CATEGORIES.map(c => `<option value="${c}" ${_filterCategory===c?'selected':''}>${c}</option>`).join('')}
          </select>
          <button class="btn-ghost" id="reg-clear">Clear</button>
        </div>
      </div>
      <div id="register-table-container"></div>`;

    _renderTable();

    // Bind filter events
    const debouncedRender = Helpers.debounce(() => { _search = document.getElementById('reg-search')?.value || ''; _renderTable(); }, 200);
    document.getElementById('reg-search')?.addEventListener('input', debouncedRender);
    document.getElementById('reg-filter-status')?.addEventListener('change', _renderTable);
    document.getElementById('reg-filter-sev')?.addEventListener('change', _renderTable);
    document.getElementById('reg-filter-cat')?.addEventListener('change', _renderTable);
    document.getElementById('reg-clear')?.addEventListener('click', () => {
      _search = '';
      _filterStatus = '';
      _filterSeverity = '';
      _filterCategory = '';
      render();
    });
  }

  function applyFilter(sidebarFilter) {
    render(sidebarFilter);
  }

  return { render, applyFilter };
})();
