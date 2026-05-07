/**
 * RiskTrack — Data Store
 * Manages all risk data with localStorage persistence
 */

const RiskStore = (() => {
  const STORAGE_KEY = 'risktrack_risks';

  // Default seed data
  const DEFAULT_RISKS = [
    {
      id: 'R-001',
      title: 'Database server failure',
      description: 'Primary database could fail unexpectedly, causing data loss and extended system downtime for all users.',
      category: 'Technical',
      likelihood: 4,
      impact: 5,
      status: 'Open',
      owner: 'Dev Team',
      dueDate: '2026-06-15',
      mitigation: 'Set up hot-standby replica with automated failover. Daily backups to offsite storage. Runbook documented.',
      createdAt: '2026-04-01',
    },
    {
      id: 'R-002',
      title: 'Budget overrun Q3',
      description: 'Project costs may exceed approved budget by more than 20% due to scope creep and resource shortfalls.',
      category: 'Financial',
      likelihood: 3,
      impact: 4,
      status: 'In Progress',
      owner: 'Finance',
      dueDate: '2026-07-01',
      mitigation: 'Weekly budget reviews, strict scope-freeze policy, and monthly CFO sign-off on variances.',
      createdAt: '2026-04-05',
    },
    {
      id: 'R-003',
      title: 'GDPR non-compliance',
      description: 'User data handling practices may not fully comply with GDPR in EU markets, exposing the company to regulatory penalties.',
      category: 'Compliance',
      likelihood: 2,
      impact: 5,
      status: 'Open',
      owner: 'Legal',
      dueDate: '2026-05-30',
      mitigation: 'Conduct full data-flow audit. Engage dedicated DPO. Implement consent management platform.',
      createdAt: '2026-04-08',
    },
    {
      id: 'R-004',
      title: 'Key staff attrition',
      description: 'Risk of losing critical senior technical staff during the product launch window due to competitive market conditions.',
      category: 'Operational',
      likelihood: 3,
      impact: 3,
      status: 'In Progress',
      owner: 'HR',
      dueDate: '2026-08-01',
      mitigation: 'Retention bonuses for key personnel. Succession planning and cross-training programs.',
      createdAt: '2026-04-10',
    },
    {
      id: 'R-005',
      title: 'Competitor product launch',
      description: 'A major competitor is rumored to launch a similar product within 6 months, potentially eroding market share.',
      category: 'Strategic',
      likelihood: 4,
      impact: 3,
      status: 'Open',
      owner: 'Product',
      dueDate: '2026-09-01',
      mitigation: 'Accelerate differentiating features on roadmap. Strengthen exclusive partnerships and pricing strategy.',
      createdAt: '2026-04-12',
    },
    {
      id: 'R-006',
      title: 'API rate limit breach',
      description: 'Third-party APIs may throttle requests during peak usage periods, degrading service performance.',
      category: 'Technical',
      likelihood: 2,
      impact: 2,
      status: 'Mitigated',
      owner: 'Dev Team',
      dueDate: '2026-05-20',
      mitigation: 'Implemented intelligent caching layer and request queue. Alerts in place for >70% quota usage.',
      createdAt: '2026-04-15',
    },
    {
      id: 'R-007',
      title: 'Vendor insolvency risk',
      description: 'A key SaaS vendor is showing signs of financial instability, risking service discontinuation.',
      category: 'Financial',
      likelihood: 1,
      impact: 4,
      status: 'Open',
      owner: 'Procurement',
      dueDate: '2026-06-30',
      mitigation: 'Identified two alternative vendors. Ensuring all data is exportable with regular backups.',
      createdAt: '2026-04-18',
    },
    {
      id: 'R-008',
      title: 'Security breach / PII exposure',
      description: 'Potential for unauthorized access to customer personally identifiable information through application vulnerabilities.',
      category: 'Compliance',
      likelihood: 2,
      impact: 5,
      status: 'In Progress',
      owner: 'Security',
      dueDate: '2026-05-25',
      mitigation: 'Annual penetration testing completed. MFA enforced. WAF deployed. Incident response plan updated.',
      createdAt: '2026-04-20',
    },
  ];

  let _risks = [];
  let _nextNum = 9;

  function _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        _risks = parsed.risks || DEFAULT_RISKS;
        _nextNum = parsed.nextNum || _risks.length + 1;
      } else {
        _risks = JSON.parse(JSON.stringify(DEFAULT_RISKS));
        _nextNum = 9;
        _save();
      }
    } catch (e) {
      _risks = JSON.parse(JSON.stringify(DEFAULT_RISKS));
      _nextNum = 9;
    }
  }

  function _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ risks: _risks, nextNum: _nextNum }));
    } catch (e) { /* storage quota exceeded */ }
  }

  function _generateId() {
    return 'R-' + String(_nextNum++).padStart(3, '0');
  }

  // Public API
  return {
    init() { _load(); },

    getAll() { return [..._risks]; },

    getById(id) { return _risks.find(r => r.id === id) || null; },

    add(data) {
      const risk = {
        id: _generateId(),
        title: data.title.trim(),
        description: data.description?.trim() || '',
        category: data.category || 'Technical',
        likelihood: parseInt(data.likelihood) || 3,
        impact: parseInt(data.impact) || 3,
        status: data.status || 'Open',
        owner: data.owner?.trim() || 'Unassigned',
        dueDate: data.dueDate || '',
        mitigation: data.mitigation?.trim() || '',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      _risks.unshift(risk);
      _save();
      return risk;
    },

    update(id, data) {
      const idx = _risks.findIndex(r => r.id === id);
      if (idx === -1) return null;
      _risks[idx] = {
        ..._risks[idx],
        title: data.title?.trim() || _risks[idx].title,
        description: data.description?.trim() ?? _risks[idx].description,
        category: data.category || _risks[idx].category,
        likelihood: parseInt(data.likelihood) || _risks[idx].likelihood,
        impact: parseInt(data.impact) || _risks[idx].impact,
        status: data.status || _risks[idx].status,
        owner: data.owner?.trim() || _risks[idx].owner,
        dueDate: data.dueDate ?? _risks[idx].dueDate,
        mitigation: data.mitigation?.trim() ?? _risks[idx].mitigation,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      _save();
      return _risks[idx];
    },

    delete(id) {
      const idx = _risks.findIndex(r => r.id === id);
      if (idx === -1) return false;
      _risks.splice(idx, 1);
      _save();
      return true;
    },

    reset() {
      _risks = JSON.parse(JSON.stringify(DEFAULT_RISKS));
      _nextNum = 9;
      _save();
    },

    getStats() {
      const all = _risks;
      const bySeverity = { Critical: 0, High: 0, Medium: 0, Low: 0 };
      const byStatus = { Open: 0, 'In Progress': 0, Mitigated: 0, Closed: 0 };
      const byCategory = {};
      all.forEach(r => {
        const sev = Helpers.getSeverity(r.likelihood, r.impact);
        bySeverity[sev]++;
        byStatus[r.status] = (byStatus[r.status] || 0) + 1;
        byCategory[r.category] = (byCategory[r.category] || 0) + 1;
      });
      return { total: all.length, bySeverity, byStatus, byCategory };
    },
  };
})();
