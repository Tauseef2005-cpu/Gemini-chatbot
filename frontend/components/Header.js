/* Header Component */

export class Header {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks; // onModelChange, onToggleSplitScreen, onToggleSidebar, onSelectTab, onCloseTab
    this.models = [];
    this.currentModel = null;
    this.currentProvider = 'ollama'; // ollama, lmstudio, llamacpp, mock
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="flex align-center" style="gap: 12px; flex-grow: 1;">
        <!-- Toggle Sidebar Icon -->
        <button class="btn-icon" id="header-sidebar-toggle" title="Toggle Sidebar">
          📁
        </button>

        <!-- Workspace Tabs bar -->
        <div class="tabs-container" id="header-tabs-bar">
          <!-- Rendered dynamically by updateTabs() -->
        </div>
      </div>

      <!-- Action Panel right -->
      <div class="flex align-center gap-4">
        <!-- Split Panel Action -->
        <button class="btn" id="header-split-btn" style="padding: 6px 12px; font-size: 13px;" title="Split Chat Workspace">
          🥞 Split View
        </button>

        <!-- Dynamic Provider dropdown -->
        <div class="mode-selector" id="provider-selector" style="margin-right: 4px;">
          <div class="mode-badge active" data-prov="gemini">Gemini</div>
          <div class="mode-badge" data-prov="ollama">Ollama</div>
          <div class="mode-badge" data-prov="lmstudio">LM Studio</div>
          <div class="mode-badge" data-prov="llamacpp">llama.cpp</div>
          <div class="mode-badge" data-prov="mock">Mock</div>
        </div>

        <!-- Model dropdown list -->
        <div style="position: relative;">
          <select id="header-model-dropdown" class="glass-input" style="padding: 6px 12px; font-size: 13px; border-radius: var(--radius-sm); border-color: var(--glass-border); width: 180px; appearance: none; -webkit-appearance: none;">
            <option value="">Loading Models...</option>
          </select>
          <div style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; font-size: 8px;">▼</div>
        </div>

        <!-- Status Dot indicators -->
        <div id="connection-status-dot" style="width: 10px; height: 10px; border-radius: 50%; background: var(--status-warning); box-shadow: 0 0 8px var(--status-warning);" title="Checking status..."></div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    this.container.querySelector('#header-sidebar-toggle').addEventListener('click', () => {
      if (this.callbacks.onToggleSidebar) this.callbacks.onToggleSidebar();
    });

    this.container.querySelector('#header-split-btn').addEventListener('click', () => {
      if (this.callbacks.onToggleSplitScreen) this.callbacks.onToggleSplitScreen();
    });

    const modelSelect = this.container.querySelector('#header-model-dropdown');
    modelSelect.addEventListener('change', (e) => {
      const selected = e.target.value;
      if (selected && this.callbacks.onModelChange) {
        this.callbacks.onModelChange(this.currentProvider, selected);
      }
    });

    // Provider select hooks
    const badges = this.container.querySelectorAll('#provider-selector .mode-badge');
    badges.forEach(badge => {
      badge.addEventListener('click', () => {
        badges.forEach(b => b.classList.remove('active'));
        badge.classList.add('active');
        const prov = badge.getAttribute('data-prov');
        this.currentProvider = prov;
        if (this.callbacks.onProviderChange) {
          this.callbacks.onProviderChange(prov);
        }
      });
    });
  }

  updateTabs(tabs, activeTabId) {
    const bar = this.container.querySelector('#header-tabs-bar');
    if (!bar) return;

    if (!tabs || tabs.length === 0) {
      bar.innerHTML = '';
      return;
    }

    bar.innerHTML = tabs.map(t => `
      <div class="tab ${t.id === activeTabId ? 'active' : ''}" data-tab-id="${t.id}">
        <span>💬 ${t.title || 'Workspace tab'}</span>
        <span class="tab-close" data-close-id="${t.id}">✕</span>
      </div>
    `).join('');

    // Bind tab clicks
    bar.querySelectorAll('.tab').forEach(tab => {
      const id = tab.getAttribute('data-tab-id');
      tab.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-close')) {
          e.stopPropagation();
          if (this.callbacks.onCloseTab) this.callbacks.onCloseTab(id);
        } else {
          if (this.callbacks.onSelectTab) this.callbacks.onSelectTab(id);
        }
      });
    });
  }

  updateModelsList(models, activeModel) {
    this.models = models;
    this.currentModel = activeModel;
    const select = this.container.querySelector('#header-model-dropdown');
    if (!select) return;

    // Filter models to match the selected provider
    const filteredModels = models.filter(m => m.provider === this.currentProvider);

    if (filteredModels.length === 0) {
      select.innerHTML = '<option value="">No models available</option>';
      this.updateStatus('error', 'Disconnected');
      return;
    }

    // Synchronize active model with provider filter
    let selectedModel = activeModel;
    if (!filteredModels.find(m => m.name === activeModel)) {
      selectedModel = filteredModels[0].name;
      if (this.callbacks.onModelChange) {
        setTimeout(() => this.callbacks.onModelChange(this.currentProvider, selectedModel), 50);
      }
    }

    select.innerHTML = filteredModels.map(m => `
      <option value="${m.name}" ${m.name === selectedModel ? 'selected' : ''}>
        ${m.name} (${m.size || 'GGUF'})
      </option>
    `).join('');

    this.updateStatus('success', 'Connected');
  }

  updateActiveProvider(provider) {
    this.currentProvider = provider;
    const badges = this.container.querySelectorAll('#provider-selector .mode-badge');
    badges.forEach(badge => {
      if (badge.getAttribute('data-prov') === provider) {
        badge.classList.add('active');
      } else {
        badge.classList.remove('active');
      }
    });
  }

  updateStatus(status, tooltip = '') {
    const dot = this.container.querySelector('#connection-status-dot');
    if (!dot) return;

    dot.title = tooltip;

    if (status === 'success') {
      dot.style.background = 'var(--status-success)';
      dot.style.boxShadow = '0 0 8px var(--status-success)';
    } else if (status === 'warning') {
      dot.style.background = 'var(--status-warning)';
      dot.style.boxShadow = '0 0 8px var(--status-warning)';
    } else {
      dot.style.background = 'var(--status-danger)';
      dot.style.boxShadow = '0 0 8px var(--status-danger)';
    }
  }
}
