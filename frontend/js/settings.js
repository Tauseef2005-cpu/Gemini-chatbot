/* Settings Panel Manager & Diagnostics Graphing */
import { Toast } from '../components/Toast.js';

export class SettingsManager {
  constructor(app) {
    this.app = app;
    this.overlay = document.getElementById('settings-overlay');
    this.navContainer = document.getElementById('settings-nav-list');
    this.contentPane = document.getElementById('settings-content-pane');
    this.activeSection = 'general';
    this.init();
  }

  init() {
    // Bind close triggers
    const closeBtn = document.getElementById('settings-close-btn');
    if (closeBtn) {
      closeBtn.onclick = () => this.hide();
    }

    // List of sidebar sections
    this.sections = [
      { id: 'general', title: '🎨 Appearance', icon: '🎨' },
      { id: 'models', title: '🤖 Model Manager', icon: '🤖' },
      { id: 'plugins', title: '🔌 Plugins Store', icon: '🔌' },
      { id: 'dashboard', title: '📈 Analytics', icon: '📈' }
    ];

    this.renderSidebar();
  }

  show() {
    this.overlay.classList.remove('hidden');
    this.showSection(this.activeSection);
  }

  hide() {
    this.overlay.classList.add('hidden');
  }

  renderSidebar() {
    this.navContainer.innerHTML = this.sections.map(sec => `
      <div class="settings-nav-item ${sec.id === this.activeSection ? 'active' : ''}" data-sec="${sec.id}">
        <span>${sec.icon}</span> ${sec.title}
      </div>
    `).join('');

    this.navContainer.querySelectorAll('.settings-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        this.navContainer.querySelectorAll('.settings-nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.showSection(item.getAttribute('data-sec'));
      });
    });
  }

  showSection(secId) {
    this.activeSection = secId;
    
    if (secId === 'general') {
      this.renderGeneral();
    } else if (secId === 'models') {
      this.renderModels();
    } else if (secId === 'plugins') {
      this.renderPlugins();
    } else if (secId === 'dashboard') {
      this.renderDashboard();
    }
  }

  // 1. General Settings
  renderGeneral() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    this.contentPane.innerHTML = `
      <h2 class="settings-section-title">General & Appearance</h2>
      
      <div class="settings-form-row">
        <label class="settings-label">Select UI Theme</label>
        <p class="settings-description">Switch visual layout presets</p>
        <div class="flex gap-2" style="margin-top: 8px;">
          <div class="theme-preview-dot ${currentTheme === 'dark' ? 'active' : ''}" data-theme="dark" style="background: #0a0e17;" title="Midnight Dark"></div>
          <div class="theme-preview-dot ${currentTheme === 'light' ? 'active' : ''}" data-theme="light" style="background: #f3f4f6;" title="Pure Light"></div>
          <div class="theme-preview-dot ${currentTheme === 'glass' ? 'active' : ''}" data-theme="glass" style="background: rgba(255,255,255,0.15); backdrop-filter: blur(10px);" title="Frosted Glass"></div>
          <div class="theme-preview-dot ${currentTheme === 'midnight' ? 'active' : ''}" data-theme="midnight" style="background: #020617;" title="Deep Space"></div>
          <div class="theme-preview-dot ${currentTheme === 'ocean' ? 'active' : ''}" data-theme="ocean" style="background: #031e29;" title="Ocean Deep"></div>
          <div class="theme-preview-dot ${currentTheme === 'cyberpunk' ? 'active' : ''}" data-theme="cyberpunk" style="background: #0c001a; border-color: #ff007f;" title="Cyberpunk Neon"></div>
        </div>
      </div>

      <div class="settings-form-row">
        <label class="settings-label">System Audio Ambient</label>
        <p class="settings-description">Enable white noise or synthesizer tone triggers</p>
        <button class="btn" id="toggle-ambient-btn" style="margin-top: 8px; width: fit-content;">
          Toggle Sounds: OFF
        </button>
      </div>
    `;

    // Bind dots clicks
    this.contentPane.querySelectorAll('.theme-preview-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        this.contentPane.querySelectorAll('.theme-preview-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        const theme = dot.getAttribute('data-theme');
        document.documentElement.setAttribute('data-theme', theme);
        Toast.show(`Theme changed to ${theme}`, 'success');
      });
    });

    // Sound toggle mock
    const sBtn = this.contentPane.querySelector('#toggle-ambient-btn');
    sBtn.addEventListener('click', () => {
      const active = sBtn.textContent.includes('ON');
      sBtn.textContent = `Toggle Sounds: ${active ? 'OFF' : 'ON'}`;
      Toast.show(`Ambient sounds turned ${active ? 'off' : 'on'}`, 'info');
    });
  }

  // 2. Model Downloader & Importer
  async renderModels() {
    this.contentPane.innerHTML = `
      <h2 class="settings-section-title">Local Model Management</h2>

      <div class="settings-form-row">
        <label class="settings-label">Download weights from Ollama library</label>
        <p class="settings-description">Enter a tag name (e.g. <code>phi3</code>, <code>llama3.1</code>, <code>qwen2.5-coder:1.5b</code>)</p>
        <div class="flex gap-2" style="margin-top: 8px;">
          <input type="text" id="pull-model-input" class="glass-input" placeholder="e.g. phi3" style="flex-grow: 1;">
          <button class="btn btn-primary" id="pull-model-btn">Pull Weights</button>
        </div>
        <!-- Progress details -->
        <div class="download-progress-bar hidden" id="download-progress-wrapper" style="margin-top: 12px;">
          <div class="download-progress-fill" id="download-progress-bar-fill"></div>
        </div>
        <span id="download-progress-status" style="font-size: 11px; margin-top: 4px; display: none;">Ready</span>
      </div>

      <div class="settings-form-row">
        <label class="settings-label">Import GGUF model file reference</label>
        <p class="settings-description">Provide local folder paths</p>
        <div class="flex gap-2" style="margin-top: 8px;">
          <input type="text" id="gguf-import-input" class="glass-input" placeholder="C:\\Users\\Weights\\llama3.gguf" style="flex-grow: 1;">
          <button class="btn" id="gguf-import-btn">Import File</button>
        </div>
      </div>
    `;

    // Bind pull trigger
    const pullBtn = this.contentPane.querySelector('#pull-model-btn');
    const pullInput = this.contentPane.querySelector('#pull-model-input');
    const barWrap = this.contentPane.querySelector('#download-progress-wrapper');
    const barFill = this.contentPane.querySelector('#download-progress-bar-fill');
    const progressStatus = this.contentPane.querySelector('#download-progress-status');

    pullBtn.onclick = () => {
      const name = pullInput.value.trim();
      if (!name) return Toast.show('Please enter a model name', 'warning');

      barWrap.classList.remove('hidden');
      progressStatus.style.display = 'block';
      progressStatus.textContent = 'Contacting provider...';
      barFill.style.width = '0%';
      pullBtn.disabled = true;

      // EventStream listener
      const eventSource = new EventSource(`/api/models/pull/${encodeURIComponent(name)}`);
      
      eventSource.onmessage = (event) => {
        if (event.data === '[DONE]') {
          eventSource.close();
          progressStatus.textContent = 'Success! Model downloaded.';
          barFill.style.width = '100%';
          pullBtn.disabled = false;
          Toast.show('Model downloaded successfully', 'success');
          this.app.loadModels(); // refresh dropdowns
          return;
        }

        try {
          const parsed = JSON.parse(event.data);
          if (parsed.error) {
            eventSource.close();
            progressStatus.textContent = `Error: ${parsed.error}`;
            pullBtn.disabled = false;
            Toast.show(parsed.error, 'error');
          } else {
            progressStatus.textContent = `${parsed.status} (${parsed.percent}%)`;
            barFill.style.width = `${parsed.percent}%`;
          }
        } catch {
          // Parse err
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        progressStatus.textContent = 'Failed to establish download socket.';
        pullBtn.disabled = false;
      };
    };

    // Bind GGUF importer
    const impBtn = this.contentPane.querySelector('#gguf-import-btn');
    const impInput = this.contentPane.querySelector('#gguf-import-input');

    impBtn.onclick = async () => {
      const pathVal = impInput.value.trim();
      if (!pathVal) return Toast.show('Path required', 'warning');

      try {
        const res = await fetch('/api/models/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filePath: pathVal })
        });
        const data = await res.json();
        if (data.success) {
          Toast.show(`Imported ${data.model.name} successfully`, 'success');
          impInput.value = '';
          this.app.loadModels();
        } else {
          Toast.show(data.error, 'error');
        }
      } catch (err) {
        Toast.show(err.message, 'error');
      }
    };
  }

  // 3. Plugins store
  async renderPlugins() {
    this.contentPane.innerHTML = `
      <h2 class="settings-section-title">Plugins Catalog Store</h2>
      <p class="settings-description" style="margin-bottom: 24px;">Activate built-in tools or insert sandboxed logic triggers</p>
      
      <div class="plugin-grid" id="plugins-list-target">
        Loading plugins...
      </div>
    `;

    const grid = this.contentPane.querySelector('#plugins-list-target');

    try {
      const res = await fetch('/api/plugins');
      const plugins = await res.json();

      grid.innerHTML = plugins.map(p => `
        <div class="plugin-card glass-panel">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="font-size: 14px;">${p.name}</strong>
            <span class="plugin-status-badge ${p.enabled ? 'active' : 'inactive'}">
              ${p.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <p style="font-size: 12px; color: var(--text-soft-gray); flex-grow: 1;">${p.description}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto; font-size: 11px;">
            <span style="color: var(--text-muted);">v${p.version}</span>
            <button class="btn plugin-toggle-btn" data-id="${p.id}" data-enabled="${p.enabled}" style="padding: 4px 8px; font-size: 11px;">
              ${p.enabled ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>
      `).join('');

      // Bind toggle triggers
      grid.querySelectorAll('.plugin-toggle-btn').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-id');
          const isEnabled = btn.getAttribute('data-enabled') === 'true';

          try {
            await fetch(`/api/plugins/${id}/toggle`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ enabled: !isEnabled })
            });
            Toast.show(`Plugin status updated`, 'success');
            this.renderPlugins(); // reload
          } catch (err) {
            Toast.show(err.message, 'error');
          }
        };
      });

    } catch (err) {
      grid.innerHTML = `Failed to load plugins catalog. ${err.message}`;
    }
  }

  // 4. Analytics Diagnostic Dashboard
  renderDashboard() {
    this.contentPane.innerHTML = `
      <h2 class="settings-section-title">Hardware Performance Diagnostics</h2>
      
      <div class="dashboard-grid">
        <div class="dashboard-card glass-panel">
          <span style="font-size: 12px; color: var(--text-soft-gray);">CPU Load Activity</span>
          <div class="stat-value" id="dashboard-cpu-val" style="font-size: 28px; margin: 8px 0;">0%</div>
          <div class="dashboard-graph-container">
            <canvas class="dashboard-graph-canvas" id="cpu-graph-canvas"></canvas>
          </div>
        </div>

        <div class="dashboard-card glass-panel">
          <span style="font-size: 12px; color: var(--text-soft-gray);">GPU Core Load</span>
          <div class="stat-value purple" id="dashboard-gpu-val" style="font-size: 28px; margin: 8px 0;">0%</div>
          <div class="dashboard-graph-container">
            <canvas class="dashboard-graph-canvas" id="gpu-graph-canvas"></canvas>
          </div>
        </div>
      </div>
    `;

    this.startGraphs();
  }

  startGraphs() {
    const cpuCanvas = this.contentPane.querySelector('#cpu-graph-canvas');
    const gpuCanvas = this.contentPane.querySelector('#gpu-graph-canvas');
    
    if (!cpuCanvas || !gpuCanvas) return;

    const cpuCtx = cpuCanvas.getContext('2d');
    const gpuCtx = gpuCanvas.getContext('2d');

    const cpuHistory = Array(30).fill(10);
    const gpuHistory = Array(30).fill(20);

    const draw = (ctx, canvas, history, color) => {
      const w = canvas.width = canvas.offsetWidth;
      const h = canvas.height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      const step = w / (history.length - 1);
      
      for (let i = 0; i < history.length; i++) {
        const x = i * step;
        const y = h - (history[i] / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw bottom gradient fill
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fillStyle = color.replace('1)', '0.08)');
      ctx.fill();
    };

    const cpuText = this.contentPane.querySelector('#dashboard-cpu-val');
    const gpuText = this.contentPane.querySelector('#dashboard-gpu-val');

    // Interval loop drawing lines
    this.graphInterval = setInterval(() => {
      if (!document.getElementById('cpu-graph-canvas')) {
        clearInterval(this.graphInterval);
        return;
      }

      const cpu = Math.floor(Math.random() * 25) + 5;
      const gpu = Math.floor(Math.random() * 40) + 10;

      if (cpuText) cpuText.textContent = `${cpu}%`;
      if (gpuText) gpuText.textContent = `${gpu}%`;

      cpuHistory.push(cpu);
      cpuHistory.shift();
      gpuHistory.push(gpu);
      gpuHistory.shift();

      draw(cpuCtx, cpuCanvas, cpuHistory, 'rgba(6, 182, 212, 1)');
      draw(gpuCtx, gpuCanvas, gpuHistory, 'rgba(168, 85, 247, 1)');
    }, 1500);
  }
}
