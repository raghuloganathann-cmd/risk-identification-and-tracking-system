/**
 * RiskTrack — Add / Edit Risk Modal
 */

const Modal = (() => {
  let _editingId = null;
  let _onSave = null;

  function _getEl(id) { return document.getElementById(id); }

  function _buildHTML() {
    return `
      <div class="modal-overlay" id="risk-modal-overlay">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-header">
            <h2 class="modal-title" id="modal-title">Add new risk</h2>
            <button class="icon-btn" id="modal-close" aria-label="Close dialog">✕</button>
          </div>

          <div class="form-grid">
            <div class="form-group full">
              <label class="form-label" for="f-title">Risk title <span style="color:var(--color-accent)">*</span></label>
              <input class="form-input" id="f-title" type="text" placeholder="Brief description of the risk…" maxlength="120" />
            </div>

            <div class="form-group full">
              <label class="form-label" for="f-desc">Description</label>
              <textarea class="form-textarea" id="f-desc" placeholder="Detailed description and potential consequences…" rows="3"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-cat">Category</label>
              <select class="form-select" id="f-cat">
                ${Helpers.CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-status">Status</label>
              <select class="form-select" id="f-status">
                ${Helpers.STATUSES.map(s => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-likelihood">Likelihood (1–5)</label>
              <input class="form-input" id="f-likelihood" type="number" min="1" max="5" value="3" />
            </div>

            <div class="form-group">
              <label class="form-label" for="f-impact">Impact (1–5)</label>
              <input class="form-input" id="f-impact" type="number" min="1" max="5" value="3" />
            </div>

            <div class="form-group full">
              <div class="score-preview">
                <span class="score-preview-label">Risk score:</span>
                <span class="score-preview-val" id="score-preview-val" style="color:var(--color-accent)">9</span>
                <span style="font-size:12px;color:var(--color-text-muted)" id="score-preview-sev">— High</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-owner">Owner / Team</label>
              <input class="form-input" id="f-owner" type="text" placeholder="Name or team responsible" />
            </div>

            <div class="form-group">
              <label class="form-label" for="f-due">Due date</label>
              <input class="form-input" id="f-due" type="date" />
            </div>

            <div class="form-group full">
              <label class="form-label" for="f-mitigation">Mitigation plan</label>
              <textarea class="form-textarea" id="f-mitigation" placeholder="Steps taken or planned to reduce / eliminate this risk…" rows="3"></textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-ghost" id="modal-cancel">Cancel</button>
            <button class="btn-primary" id="modal-save">
              <span id="modal-save-label">Save risk</span>
            </button>
          </div>
        </div>
      </div>`;
  }

  function _updateScorePreview() {
    const l = parseInt(_getEl('f-likelihood')?.value) || 1;
    const i = parseInt(_getEl('f-impact')?.value) || 1;
    const score = Math.min(5, l) * Math.min(5, i);
    const sev = Helpers.getSeverity(Math.min(5, l), Math.min(5, i));
    const colors = Helpers.scoreColors(score);
    const valEl = _getEl('score-preview-val');
    const sevEl = _getEl('score-preview-sev');
    if (valEl) { valEl.textContent = score; valEl.style.color = colors.color; }
    if (sevEl) { sevEl.textContent = `— ${sev}`; }
  }

  function _bindEvents() {
    _getEl('modal-close')?.addEventListener('click', close);
    _getEl('modal-cancel')?.addEventListener('click', close);
    _getEl('modal-save')?.addEventListener('click', _save);
    _getEl('risk-modal-overlay')?.addEventListener('click', e => {
      if (e.target === _getEl('risk-modal-overlay')) close();
    });
    ['f-likelihood', 'f-impact'].forEach(id =>
      _getEl(id)?.addEventListener('input', _updateScorePreview)
    );
    document.addEventListener('keydown', _onKeydown);
  }

  function _onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  function _populate(risk) {
    _getEl('f-title').value       = risk.title || '';
    _getEl('f-desc').value        = risk.description || '';
    _getEl('f-cat').value         = risk.category || 'Technical';
    _getEl('f-status').value      = risk.status || 'Open';
    _getEl('f-likelihood').value  = risk.likelihood || 3;
    _getEl('f-impact').value      = risk.impact || 3;
    _getEl('f-owner').value       = risk.owner || '';
    _getEl('f-due').value         = risk.dueDate || '';
    _getEl('f-mitigation').value  = risk.mitigation || '';
    _updateScorePreview();
  }

  function _save() {
    const title = (_getEl('f-title')?.value || '').trim();
    if (!title) {
      _getEl('f-title')?.focus();
      _getEl('f-title')?.style.setProperty('border-color', 'var(--color-accent)');
      Helpers.showToast('Please enter a risk title.');
      return;
    }
    const l = Math.min(5, Math.max(1, parseInt(_getEl('f-likelihood')?.value) || 3));
    const i = Math.min(5, Math.max(1, parseInt(_getEl('f-impact')?.value) || 3));

    const data = {
      title,
      description: _getEl('f-desc')?.value || '',
      category:    _getEl('f-cat')?.value || 'Technical',
      status:      _getEl('f-status')?.value || 'Open',
      likelihood:  l,
      impact:      i,
      owner:       _getEl('f-owner')?.value || '',
      dueDate:     _getEl('f-due')?.value || '',
      mitigation:  _getEl('f-mitigation')?.value || '',
    };

    let result;
    if (_editingId) {
      result = RiskStore.update(_editingId, data);
      Helpers.showToast(`Risk ${_editingId} updated.`);
    } else {
      result = RiskStore.add(data);
      Helpers.showToast(`Risk ${result.id} added.`);
    }

    close();
    if (_onSave) _onSave(result);
  }

  function open(riskId = null, onSave = null) {
    _editingId = riskId;
    _onSave = onSave;

    let container = _getEl('modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-container';
      document.body.appendChild(container);
    }
    container.innerHTML = _buildHTML();
    _bindEvents();

    if (riskId) {
      const risk = RiskStore.getById(riskId);
      if (risk) {
        _getEl('modal-title').textContent = 'Edit risk';
        _getEl('modal-save-label').textContent = 'Update risk';
        _populate(risk);
      }
    } else {
      _updateScorePreview();
    }

    // Animate in
    requestAnimationFrame(() => {
      _getEl('risk-modal-overlay')?.classList.add('open');
    });

    _getEl('f-title')?.focus();
  }

  function close() {
    const overlay = _getEl('risk-modal-overlay');
    if (overlay) {
      overlay.classList.remove('open');
      setTimeout(() => {
        _getEl('modal-container')?.remove();
      }, 200);
    }
    document.removeEventListener('keydown', _onKeydown);
    _editingId = null;
  }

  // Confirm dialog
  function confirm(message, onConfirm) {
    const el = document.createElement('div');
    el.className = 'confirm-overlay';
    el.innerHTML = `
      <div class="confirm-box">
        <div class="confirm-title">Confirm action</div>
        <div class="confirm-msg">${Helpers.esc(message)}</div>
        <div class="confirm-actions">
          <button class="btn-ghost" id="confirm-cancel">Cancel</button>
          <button class="btn-danger" id="confirm-ok">Delete</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#confirm-cancel').addEventListener('click', () => el.remove());
    el.querySelector('#confirm-ok').addEventListener('click', () => { el.remove(); onConfirm(); });
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });
  }

  return { open, close, confirm };
})();
