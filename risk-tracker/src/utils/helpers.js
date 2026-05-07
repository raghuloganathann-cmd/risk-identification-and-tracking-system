/**
 * RiskTrack — Helper Utilities
 */

const Helpers = {
  /**
   * Calculate severity label from likelihood × impact score
   */
  getSeverity(likelihood, impact) {
    const score = likelihood * impact;
    if (score >= 16) return 'Critical';
    if (score >= 9)  return 'High';
    if (score >= 4)  return 'Medium';
    return 'Low';
  },

  /**
   * Get risk score (likelihood × impact)
   */
  getScore(risk) {
    return risk.likelihood * risk.impact;
  },

  /**
   * Get severity CSS class name
   */
  severityClass(severity) {
    return severity.toLowerCase();
  },

  /**
   * Get status CSS class for dot
   */
  statusClass(status) {
    const map = {
      'Open': 'open',
      'In Progress': 'progress',
      'Mitigated': 'mitigated',
      'Closed': 'closed',
    };
    return map[status] || 'open';
  },

  /**
   * Get score background and text color
   */
  scoreColors(score) {
    if (score >= 16) return { bg: '#fcebeb', color: '#791f1f' };
    if (score >= 9)  return { bg: '#faeeda', color: '#633806' };
    if (score >= 4)  return { bg: '#e6f1fb', color: '#0c447c' };
    return { bg: '#eaf3de', color: '#27500a' };
  },

  /**
   * Generate avatar initials from name
   */
  initials(name) {
    return (name || '?')
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  },

  /**
   * Generate consistent avatar color from name string
   */
  avatarColor(name) {
    const colors = [
      '#185fa5', '#0f6e56', '#993556',
      '#534ab7', '#993c1d', '#3b6d11', '#854f0b',
    ];
    let hash = 0;
    for (const c of (name || '')) hash += c.charCodeAt(0);
    return colors[hash % colors.length];
  },

  /**
   * Format a date string for display
   */
  formatDate(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  },

  /**
   * Check if a due date is overdue or approaching
   */
  dueDateStatus(dateStr) {
    if (!dateStr) return 'normal';
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(dateStr + 'T00:00:00');
    const diff = (due - now) / (1000 * 60 * 60 * 24);
    if (diff < 0) return 'overdue';
    if (diff <= 7) return 'soon';
    return 'normal';
  },

  /**
   * Escape HTML to prevent XSS
   */
  esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  /**
   * Show toast notification
   */
  showToast(message, duration = 2200) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), duration);
  },

  /**
   * Debounce a function
   */
  debounce(fn, delay = 250) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  },

  /**
   * Sort an array of risks by a given field
   */
  sortRisks(risks, field, dir = 'asc') {
    const mult = dir === 'asc' ? 1 : -1;
    return [...risks].sort((a, b) => {
      let av = a[field], bv = b[field];
      if (field === 'score') { av = a.likelihood * a.impact; bv = b.likelihood * b.impact; }
      if (field === 'severity') { av = a.likelihood * a.impact; bv = b.likelihood * b.impact; }
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      if (av < bv) return -1 * mult;
      if (av > bv) return 1 * mult;
      return 0;
    });
  },

  /**
   * Filter risks based on filter state
   */
  filterRisks(risks, filters, search = '') {
    return risks.filter(r => {
      if (filters.status && r.status !== filters.status) return false;
      if (filters.severity && Helpers.getSeverity(r.likelihood, r.impact) !== filters.severity) return false;
      if (filters.category && r.category !== filters.category) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  },

  /**
   * Category color map
   */
  categoryColor(cat) {
    const map = {
      Technical:   '#185fa5',
      Financial:   '#ef9f27',
      Operational: '#1d9e75',
      Compliance:  '#d4537e',
      Strategic:   '#7f77dd',
    };
    return map[cat] || '#888780';
  },

  /**
   * All defined categories
   */
  CATEGORIES: ['Technical', 'Financial', 'Operational', 'Compliance', 'Strategic'],

  /**
   * All defined statuses
   */
  STATUSES: ['Open', 'In Progress', 'Mitigated', 'Closed'],
};
