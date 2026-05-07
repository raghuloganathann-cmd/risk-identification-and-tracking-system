/**
 * RiskTrack — Main Application Controller
 * Risk Identification & Tracking System
 */

const App = (() => {
  let _currentPage = 'dashboard';

  const PAGES = {
    dashboard: { label: 'Dashboard',     render: () => DashboardPage.render() },
    risks:     { label: 'Risk Register', render: () => RegisterPage.render() },
    matrix:    { label: 'Risk Matrix',   render: () => MatrixPage.render() },
  };

  function _buildTopbar() {
    const tabs = Object.entries(PAGES).map(([key, p]) =>
      `<button class="tab-btn ${key === _currentPage ? 'active' : ''}"
               data-page="${key}">${p.label}</button>`
    ).join('');

    return `
      <nav class="topbar" role="navigation" aria-label="Main navigation">
        <div class="topbar-left">
          <div class="logo">
            <div class="logo-icon">⚠</div>
            RiskTrack
          </div>
          <div class="tab-nav">${tabs}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn-ghost" id="btn-export" title="Export risks as JSON">⬇ Export</button>
          <button class="btn-primary" id="btn-add-risk">+ Add risk</button>
        </div>
      </nav>`;
  }

  function _buildLayout() {
    return `
      ${_buildTopbar()}
      <div class="main-layout">
        <aside class="sidebar" id="sidebar" aria-label="Filters"></aside>
        <main class="content-area" id="content-area">
          <div id="page-dashboard" class="page ${_currentPage === 'dashboard' ? 'active' : ''}"></div>
          <div id="page-risks"     class="page ${_currentPage === 'risks'     ? 'active' : ''}"></div>
          <div id="page-matrix"    class="page ${_currentPage === 'matrix'    ? 'active' : ''}"></div>
        </main>
      </div>`;
  }

  function _renderCurrentPage() {
    PAGES[_currentPage]?.render();
  }

  function _switchPage(page) {
    if (!PAGES[page] || page === _currentPage) return;
    _currentPage = page;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    // Show/hide pages
    document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
    document.getElementById(`page-${page}`)?.classList.add('active');

    _renderCurrentPage();
  }

  function _onSidebarFilter(filter) {
    // When filtering, jump to risk register page
    _switchPage('risks');
    RegisterPage.applyFilter(filter);
  }

  function _bindTopbar() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => _switchPage(btn.dataset.page));
    });

    document.getElementById('btn-add-risk')?.addEventListener('click', () => {
      Modal.open(null, () => {
        _renderCurrentPage();
        Sidebar.render();
      });
    });

    document.getElementById('btn-export')?.addEventListener('click', _exportJSON);
  }

  function _exportJSON() {
    const risks = RiskStore.getAll();
    const blob = new Blob([JSON.stringify(risks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risktrack-export-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Helpers.showToast('Risks exported as JSON.');
  }

  function init() {
    // Initialize data store
    RiskStore.init();

    // Build shell
    const root = document.getElementById('app');
    if (!root) return;
    root.innerHTML = _buildLayout();

    // Initialize sidebar
    Sidebar.init(_onSidebarFilter);

    // Bind topbar events
    _bindTopbar();

    // Render initial page
    _renderCurrentPage();
  }

  return { init };
})();

// Boot when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());
