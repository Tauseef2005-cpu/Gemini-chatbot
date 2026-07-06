/* Sidebar Component */

export class Sidebar {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks; // onNewChat, onOpenSettings, onSelectHistory, onDeleteHistory, onSelectNav
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <!-- Logo Header -->
      <div class="sidebar-logo">
        <div class="logo-icon"></div>
        <div class="logo-text">ANTIGRAVITY</div>
      </div>

      <!-- Action Button -->
      <div class="new-chat-btn-wrapper">
        <button class="btn-new-chat" id="sidebar-new-chat-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          New Session
        </button>
      </div>

      <!-- Core Content -->
      <div class="sidebar-content">
        <!-- System Navigation Section -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Workspace</div>
          <div class="nav-list">
            <div class="nav-item" data-nav="prompts">
              <span>📋</span> Prompt Library
            </div>
            <div class="nav-item" data-nav="files">
              <span>📁</span> Shared Files
            </div>
            <div class="nav-item" data-nav="tools">
              <span>🔧</span> Built-in Tools
            </div>
            <div class="nav-item" data-nav="plugins">
              <span>🔌</span> Plugins Manager
            </div>
            <div class="nav-item" data-nav="models">
              <span>🤖</span> Models Center
            </div>
          </div>
        </div>

        <!-- History Sessions Section -->
        <div class="sidebar-section">
          <div class="sidebar-section-title">Recent Chats</div>
          <div class="history-list" id="sidebar-history-list">
            <!-- Injected dynamically by updateHistory() -->
            <div style="font-size: 12px; color: var(--text-muted); padding-left: 8px; font-style: italic;">No active conversations</div>
          </div>
        </div>
      </div>

      <!-- Diagnostic Diagnostics Footer -->
      <div class="sidebar-footer-stats">
        <div class="loaded-model-badge">
          <div class="model-dot"></div>
          <div class="model-name" id="sidebar-active-model">Detecting...</div>
        </div>
        <div class="sidebar-section-title">Diagnostics</div>
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-label">CPU</div>
            <div class="stat-value" id="cpu-stat">0%</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">GPU</div>
            <div class="stat-value purple" id="gpu-stat">0%</div>
          </div>
          <div class="stat-box" style="grid-column: span 2;">
            <div class="stat-label">RAM</div>
            <div class="stat-value" id="ram-stat">0 / 0 GB</div>
          </div>
        </div>
        
        <div class="nav-item" id="sidebar-settings-btn" style="margin-top: 12px; border: 1px solid var(--glass-border); justify-content: center; background: rgba(255,255,255,0.02)">
          ⚙️ Settings
        </div>
      </div>
    `;

    this.bindEvents();
    this.startSimulatedDiagnostics();
  }

  bindEvents() {
    this.container.querySelector('#sidebar-new-chat-btn').addEventListener('click', () => {
      if (this.callbacks.onNewChat) this.callbacks.onNewChat();
    });

    this.container.querySelector('#sidebar-settings-btn').addEventListener('click', () => {
      if (this.callbacks.onOpenSettings) this.callbacks.onOpenSettings();
    });

    // Navigation item hooks
    this.container.querySelectorAll('.nav-item[data-nav]').forEach(item => {
      item.addEventListener('click', () => {
        const dest = item.getAttribute('data-nav');
        if (this.callbacks.onSelectNav) this.callbacks.onSelectNav(dest);
      });
    });
  }

  updateHistory(conversations, activeId) {
    const list = this.container.querySelector('#sidebar-history-list');
    if (!list) return;

    if (!conversations || conversations.length === 0) {
      list.innerHTML = `<div style="font-size: 12px; color: var(--text-muted); padding-left: 8px; font-style: italic;">No active conversations</div>`;
      return;
    }

    list.innerHTML = conversations.map(c => `
      <div class="history-item ${c.id === activeId ? 'active' : ''}" data-id="${c.id}">
        <span class="history-item-title">${c.title || 'Untitled Session'}</span>
        <div class="history-item-actions">
          <button class="history-action-btn delete-btn" title="Delete conversation">🗑️</button>
        </div>
      </div>
    `).join('');

    // Bind item clicks
    list.querySelectorAll('.history-item').forEach(item => {
      const id = item.getAttribute('data-id');
      
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
          e.stopPropagation();
          if (this.callbacks.onDeleteHistory) this.callbacks.onDeleteHistory(id);
        } else {
          if (this.callbacks.onSelectHistory) this.callbacks.onSelectHistory(id);
        }
      });
    });
  }

  updateActiveModel(modelName) {
    const el = this.container.querySelector('#sidebar-active-model');
    if (el) el.textContent = modelName || 'No model loaded';
  }

  startSimulatedDiagnostics() {
    const cpuEl = this.container.querySelector('#cpu-stat');
    const gpuEl = this.container.querySelector('#gpu-stat');
    const ramEl = this.container.querySelector('#ram-stat');

    // Simulate system resources updating
    setInterval(() => {
      const cpu = Math.floor(Math.random() * 25) + 5; // 5-30%
      const gpu = Math.floor(Math.random() * 40) + 10; // 10-50%
      
      if (cpuEl) cpuEl.textContent = `${cpu}%`;
      if (gpuEl) gpuEl.textContent = `${gpu}%`;
      
      // Update RAM representation
      const usedRam = (8.2 + Math.random() * 1.5).toFixed(1);
      if (ramEl) ramEl.textContent = `${usedRam} / 16.0 GB`;
    }, 3000);
  }
}
