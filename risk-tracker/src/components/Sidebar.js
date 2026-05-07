/**
 * RiskTrack — Sidebar Component
 */

const Sidebar = (() => {
  let _activeFilter = { type: 'status', value: 'all' };
  let _onFilter = null;

  function _statusItems() {
    const stats = RiskStore.getStats();
    return [
      { label: 'All Risks',   value: 'all',         icon: '☰', count: stats.total },
      { label: 'Open',        value: 'Open',         icon: '●', count: stats.byStatus['Open'] || 0 },
      { label: 'In Progress', value: 'In Progress',  icon: '◎', count: stats.byStatus['In Progress'] || 0 },
      { label: 'Mitigated',   value: 'Mitigated',    icon: '✓', count: stats.byStatus['Mitigated'] || 0 },
      { label: 'Closed',      value: 'Closed',       icon: '✗', count: stats.byStatus['Closed'] || 0 },
    ];
  }

  function _severityItems() {
    const stats = RiskStore.getStats();
    return [
      { label: 'Critical', value: 'Critical', icon: '▲', count: stats.bySeverity['Critical'] || 0 },
      { label: 'High',     value: 'High',     icon: '▲', count: stats.bySeverity['High'] || 0 },
      { label: 'Medium',   value: 'Medium',   icon: '─', count: stats.bySeverity['Medium'] || 0 },
      { label: 'Low',      value: 'Low',      icon: '▼', count: stats.bySeverity['Low'] || 0 },
    ];
  }

  function _catItems() {
    const stats = RiskStore.getStats();
    return Helpers.CATEGORIES.map(cat => ({
      label: cat,
      value: cat,
      icon: { Technical:'⚙', Financial:'$', Operational:'⊞', Compliance:'⊡', Strategic:'◎' }[cat] || '·',
      count: stats.byCategory[cat] || 0,
    }));
  }

  function _renderSection(heading, items, filterType) {
    const itemsHtml = items.map(item => {
      const isActive = _activeFilter.type === filterType && _activeFilter.value === item.value;
      return `
        <button class="sidebar-item ${isActive ? 'active' : ''}"
                data-type="${filterType}" data-value="${Helpers.esc(item.value)}">
          <span class="si-icon">${item.icon}</span>
          <span>${Helpers.esc(item.label)}</span>
          ${item.count !== undefined ? `<span class="si-badge">${item.count}</span>` : ''}
        </button>`;
    }).join('');

    return `
      <div class="sidebar-section">
        <div class="sidebar-heading">${heading}</div>
        ${itemsHtml}
      </div>`;
  }

  function render() {
    const el = document.getElementById('sidebar');
    if (!el) return;
    el.innerHTML =
      _renderSection('Status', _statusItems(), 'status') +
      _renderSection('Severity', _severityItems(), 'severity') +
      _renderSection('Category', _catItems(), 'category');

    el.querySelectorAll('.sidebar-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const value = btn.dataset.value;
        _activeFilter = { type, value };
        render();
        if (_onFilter) _onFilter(_activeFilter);
      });
    });
  }

  function getActiveFilter() { return { ..._activeFilter }; }
  function reset() { _activeFilter = { type: 'status', value: 'all' }; render(); }

  return {
    init(onFilter) {
      _onFilter = onFilter;
      render();
    },
    render,
    getActiveFilter,
    reset,
  };
})();
