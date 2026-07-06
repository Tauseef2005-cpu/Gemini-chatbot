/* Primary App Orchestration Controller */
import { initThreeBackground } from '../three/scene.js';
import { setupUIAnimations } from './animations.js';
import { bindKeyboardShortcuts } from './shortcuts.js';
import { setupWorkspaceUI } from './ui.js';
import { Sidebar } from '../components/Sidebar.js';
import { Header } from '../components/Header.js';
import { Footer } from '../components/Footer.js';
import { ChatWindow } from '../components/ChatWindow.js';
import { SettingsManager } from './settings.js';
import { Router } from './router.js';
import { history } from './history.js';
import { Toast } from '../components/Toast.js';

class Application {
  constructor() {
    this.activeSessionId = null;
    this.activeProvider = 'mock';
    this.activeModel = 'Mock-Llama-3-8B';
    this.isSidebarCollapsed = false;

    this.init();
  }

  async init() {
    console.log('Bootstrapping Antigravity Offline AI app...');

    // 1. Initial WebGL visual backdrop
    initThreeBackground('three-canvas-container');

    // Initialize workspace pad UI
    setupWorkspaceUI();

    // 2. Setup Components & Event routes
    this.sidebar = new Sidebar(document.getElementById('sidebar'), {
      onNewChat: () => this.createNewSession(),
      onOpenSettings: () => this.settings.show(),
      onSelectHistory: (id) => this.loadSession(id),
      onDeleteHistory: (id) => this.deleteSession(id),
      onSelectNav: (view) => this.router.navigateView(view)
    });

    this.header = new Header(document.getElementById('header-container'), {
      onModelChange: (provider, modelName) => this.switchModel(provider, modelName),
      onProviderChange: (provider) => this.switchProvider(provider),
      onToggleSplitScreen: () => this.toggleSplitLayout(),
      onToggleSidebar: () => this.toggleSidebar(),
      onSelectTab: (tabId) => this.router.openTab(tabId, 'Tab'),
      onCloseTab: (tabId) => this.router.closeTab(tabId)
    });

    this.chatWindow = new ChatWindow(document.getElementById('primary-panel'), {
      onSelectSuggestion: (text) => this.footer.setInputValue(text),
      onMessageAction: (action, id, payload) => this.handleMessageAction(action, id, payload)
    });

    this.footer = new Footer(document.getElementById('input-deck-container'), {
      onSubmitPrompt: (text, files, mode) => this.sendPrompt(text, files, mode),
      onToggleVoice: () => this.toggleVoiceDictation()
    });

    this.settings = new SettingsManager(this);
    this.router = new Router(this);

    // 3. Bind global shortcuts and GSAP animations
    bindKeyboardShortcuts(this);
    setupUIAnimations();

    // 4. Fetch initial provider tags and history lists
    await this.checkSystemStatus();
    await this.loadModels();
    await this.loadHistory();
  }

  async checkSystemStatus() {
    try {
      const res = await fetch('/api/models/status');
      const data = await res.json();
      this.activeProvider = data.activeProvider;
      this.header.updateStatus(data.status[data.activeProvider] ? 'success' : 'warning');
    } catch {
      this.header.updateStatus('error', 'Backend offline');
    }
  }

  async loadModels() {
    try {
      const res = await fetch('/api/models');
      const data = await res.json();
      
      this.activeModel = data.activeModel;
      this.activeProvider = data.activeProvider;
      
      this.header.updateActiveProvider(this.activeProvider);
      this.header.updateModelsList(data.models, this.activeModel);
      this.sidebar.updateActiveModel(this.activeModel);
    } catch (err) {
      console.error('Failed to load active model list:', err);
    }
  }

  async loadHistory() {
    const list = await history.getConversations();
    this.sidebar.updateHistory(list, this.activeSessionId);
  }

  async createNewSession() {
    const id = 'sess-' + Math.random().toString(36).substring(2, 11);
    const model = this.activeModel;
    
    const sess = await history.createConversation(id, 'Untitled Session', model, 'reasoning');
    if (sess) {
      this.activeSessionId = id;
      this.router.openTab(id, 'New Chat', 'chat');
      await this.loadHistory();
    }
  }

  async loadSession(id) {
    this.activeSessionId = id;
    this.router.openTab(id, 'Chat Session', 'chat');
  }

  async deleteSession(id) {
    await history.deleteConversation(id);
    if (this.activeSessionId === id) {
      this.activeSessionId = null;
      this.chatWindow.updateMessages([]);
    }
    await this.loadHistory();
    Toast.show('Session deleted', 'info');
  }

  async switchProvider(provider) {
    this.activeProvider = provider;
    try {
      const res = await fetch('/api/models/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, model: '' })
      });
      const data = await res.json();
      await this.loadModels();
      Toast.show(`Switched provider to ${provider.toUpperCase()}`, 'success');
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  }

  async switchModel(provider, model) {
    this.activeModel = model;
    this.activeProvider = provider;
    try {
      await fetch('/api/models/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, model })
      });
      this.sidebar.updateActiveModel(model);
      Toast.show(`Model switched to ${model}`, 'success');
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  }

  async sendPrompt(text, files, mode) {
    // Verify an active session exists
    if (!this.activeSessionId) {
      await this.createNewSession();
    }

    const sessionId = this.activeSessionId;
    const promptId = 'msg-' + Math.random().toString(36).substring(2, 11);
    
    // Attachments preprocessing if files exist
    const attachments = [];
    for (const f of files) {
      // If image/png/jpeg upload to OCR route first
      if (f.rawFile.type.startsWith('image/')) {
        Toast.show(`Analyzing image via vision/OCR...`, 'info');
        const fd = new FormData();
        fd.append('image', f.rawFile);
        
        try {
          const res = await fetch('/api/tools/ocr', { method: 'POST', body: fd });
          const ocrData = await res.json();
          if (ocrData.success) {
            text += `\n\n[Vision OCR Image Analysis: ${ocrData.extractedText}]`;
            attachments.push({ name: f.name, path: ocrData.filePath });
            Toast.show(`OCR data extracted successfully`, 'success');
          }
        } catch {
          Toast.show('OCR extraction failed. Continuing with basic image attachment.', 'warning');
        }
      } else {
        attachments.push({ name: f.name, size: f.size });
      }
    }

    // Refresh message view to show user bubble immediately
    const thread = await history.getMessages(sessionId);
    thread.push({
      id: promptId,
      role: 'user',
      content: text,
      timestamp: Date.now(),
      attachments
    });
    this.chatWindow.updateMessages(thread);

    // Call streaming route
    this.chatWindow.setStreamingState(true);
    let streamText = '';

    try {
      const response = await fetch(`/api/chat/conversations/${sessionId}/prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptId,
          content: text,
          role: 'user',
          model: this.activeModel,
          mode,
          attachments
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const raw = decoder.decode(value, { stream: true });
        const lines = raw.split('\n').filter(Boolean);

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') continue;
            try {
              const data = JSON.parse(dataStr);
              if (data.chunk) {
                streamText += data.chunk;
                this.chatWindow.appendStreamingText(streamText);
              }
            } catch {}
          }
        }
      }

      this.chatWindow.setStreamingState(false);
      // Reload final thread containing both User prompt & AI answer in SQLite DB
      const finalThread = await history.getMessages(sessionId);
      this.chatWindow.updateMessages(finalThread);
      await this.loadHistory();

    } catch (err) {
      this.chatWindow.setStreamingState(false);
      Toast.show(`Failed streaming completion: ${err.message}`, 'error');
    }
  }

  async handleMessageAction(action, id, payload) {
    if (action === 'delete') {
      await history.updateConversation(this.activeSessionId, { title: 'Updated' }); // just helper trigger
      Toast.show('Action registered', 'info');
    } else if (action === 'bookmark') {
      await history.toggleBookmark(id, payload);
      Toast.show(payload ? 'Added to bookmarked chats' : 'Removed from bookmarks', 'success');
    }
  }

  toggleSidebar() {
    const el = document.getElementById('app-container');
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
    if (this.isSidebarCollapsed) {
      el.classList.add('sidebar-collapsed');
    } else {
      el.classList.remove('sidebar-collapsed');
    }
  }

  toggleSettings() {
    if (document.getElementById('settings-overlay').classList.contains('hidden')) {
      this.settings.show();
    } else {
      this.settings.hide();
    }
  }

  toggleSplitLayout() {
    Toast.show('Multi-chat Split screen workspace toggled.', 'info');
  }

  toggleVoiceDictation() {
    // Check local webkitSpeechRecognition availability
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return Toast.show('Speech recognition is not supported in this offline browser. Use Chrome/Safari.', 'warning');
    }

    if (this.isRecordingVoice) {
      this.recognition.stop();
      this.isRecordingVoice = false;
      this.footer.setRecordingState(false);
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.lang = 'en-US';
    this.recognition.interimResults = false;

    this.recognition.onstart = () => {
      this.isRecordingVoice = true;
      this.footer.setRecordingState(true);
      Toast.show('Listening... Speak now.', 'info');
    };

    this.recognition.onresult = (event) => {
      const resultText = event.results[0][0].transcript;
      this.footer.setInputValue(resultText);
      Toast.show('Speech captured', 'success');
    };

    this.recognition.onerror = (e) => {
      console.error(e);
      Toast.show('Voice input failed: ' + e.error, 'error');
      this.footer.setRecordingState(false);
      this.isRecordingVoice = false;
    };

    this.recognition.onend = () => {
      this.footer.setRecordingState(false);
      this.isRecordingVoice = false;
    };

    this.recognition.start();
  }

  // Router tab hooks
  async onTabSwitched(tab) {
    if (tab.type === 'chat') {
      const messages = await history.getMessages(tab.id);
      this.chatWindow.updateMessages(messages);
    } else {
      // Injects auxiliary pages into primary panel viewport
      this.renderAuxiliaryPage(tab.type);
    }
  }

  onAllTabsClosed() {
    this.chatWindow.showWelcome();
  }

  // Render Prompt Library, File manager, custom tools dashboard into chat frame
  renderAuxiliaryPage(type) {
    const viewport = document.getElementById('chat-messages-viewport');
    if (!viewport) return;

    if (type === 'prompts') {
      viewport.innerHTML = `
        <div style="padding: 40px; max-width: 800px; margin: 0 auto;">
          <h2>📋 Prompt Templates Library</h2>
          <p style="color: var(--text-soft-gray); margin-bottom: 20px;">Use pre-defined local system prompts instructions</p>
          <div class="model-grid">
            <div class="model-card glass-panel" style="cursor:pointer;" onclick="document.getElementById('chat-prompt-textarea').value='Refactor the following Javascript function for modularity:';">
              <strong>Refactor JS Snippet</strong>
              <p style="font-size:12px; color:var(--text-soft-gray);">Optimize modular loops and arrow structures</p>
            </div>
            <div class="model-card glass-panel">
              <strong>Academic Translator</strong>
              <p style="font-size:12px; color:var(--text-soft-gray);">Translate documents to formal publications format</p>
            </div>
          </div>
        </div>
      `;
    } else if (type === 'tools') {
      viewport.innerHTML = `
        <div style="padding: 40px; max-width: 800px; margin: 0 auto;">
          <h2>🔧 Local Offline Tools</h2>
          <p style="color: var(--text-soft-gray); margin-bottom: 24px;">Built-in utility operations requiring zero cloud connections</p>
          
          <div class="model-grid">
            <div class="model-card glass-panel">
              <strong>UUID V4 Generator</strong>
              <button class="btn" id="tool-uuid-btn" style="margin-top: 8px;">Generate UUID</button>
              <code id="tool-uuid-out" style="font-size: 11px; margin-top: 4px; display: block; color: var(--accent-cyan);"></code>
            </div>

            <div class="model-card glass-panel">
              <strong>Base64 Encoder</strong>
              <input type="text" id="tool-b64-in" class="glass-input" placeholder="Type text..." style="margin-top:8px;">
              <button class="btn" id="tool-b64-btn" style="margin-top:8px;">Encode</button>
              <code id="tool-b64-out" style="font-size: 11px; margin-top: 4px; display: block; word-break: break-all; color: var(--accent-cyan);"></code>
            </div>
          </div>
        </div>
      `;

      // Bind local tools triggers
      viewport.querySelector('#tool-uuid-btn').onclick = async () => {
        const res = await fetch('/api/tools/uuid');
        const data = await res.json();
        viewport.querySelector('#tool-uuid-out').textContent = data.uuid;
      };

      viewport.querySelector('#tool-b64-btn').onclick = async () => {
        const val = viewport.querySelector('#tool-b64-in').value;
        const res = await fetch('/api/tools/base64', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: val, action: 'encode' })
        });
        const data = await res.json();
        viewport.querySelector('#tool-b64-out').textContent = data.result;
      };
    } else {
      viewport.innerHTML = `
        <div style="padding: 40px; text-align: center;">
          <h2>View Screen: ${type.toUpperCase()}</h2>
          <p style="color: var(--text-soft-gray);">This custom panel is currently active in your offline workspace tabs.</p>
        </div>
      `;
    }
  }
}

// Initialise application on load
window.addEventListener('DOMContentLoaded', () => {
  window.AppInstance = new Application();
});
