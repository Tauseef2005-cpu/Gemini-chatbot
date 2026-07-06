/* Footer / Chat Input Component */

export class Footer {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks; // onSubmitPrompt, onUploadFile, onToggleVoice
    this.attachments = [];
    this.currentMode = 'reasoning'; // reasoning, coding, study, writing, debug
    this.isRecording = false;
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="input-deck">
        <!-- Attachment previews -->
        <div class="input-attachments" id="input-attachments-container"></div>
        
        <!-- Interactive Prompt Textarea -->
        <div class="input-row">
          <textarea class="chat-textarea" id="chat-prompt-textarea" placeholder="Type a local prompt or drop files..." rows="1"></textarea>
          
          <div class="magnetic-wrapper">
            <button class="send-btn" id="chat-submit-btn" title="Send (Enter)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>

        <!-- Mode selection and auxiliary action toolbar -->
        <div class="input-toolbar">
          <div class="toolbar-left">
            <!-- Mode badges selector -->
            <div class="mode-selector" id="footer-mode-selector">
              <div class="mode-badge active" data-mode="reasoning" title="Reasoning Mode - logical step-by-step thinking">Thinking</div>
              <div class="mode-badge" data-mode="coding" title="Coding Mode - optimized for software development">Coding</div>
              <div class="mode-badge" data-mode="study" title="Study Mode - explanatory breakdowns">Study</div>
              <div class="mode-badge" data-mode="writing" title="Writing Mode - focus on grammar and content layout">Creative</div>
              <div class="mode-badge" data-mode="debug" title="Debug Mode - inspect system structures">Debug</div>
            </div>
          </div>

          <div class="toolbar-right">
            <!-- Hidden File Input -->
            <input type="file" id="footer-file-input" style="display: none;" multiple>
            
            <!-- Attach action -->
            <button class="btn-icon" id="footer-attach-btn" title="Attach Files (PDF, CSV, JSON, PNG/JPEG)">
              📎
            </button>
            
            <!-- Voice speech action -->
            <button class="btn-icon" id="footer-voice-btn" title="Voice dictation (Speak)">
              🎤
            </button>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const textarea = this.container.querySelector('#chat-prompt-textarea');
    const submitBtn = this.container.querySelector('#chat-submit-btn');
    const attachBtn = this.container.querySelector('#footer-attach-btn');
    const fileInput = this.container.querySelector('#footer-file-input');
    const voiceBtn = this.container.querySelector('#footer-voice-btn');

    // Auto-grow textarea handler
    textarea.addEventListener('input', () => {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    });

    // Enter to submit prompts
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.submit();
      }
    });

    submitBtn.addEventListener('click', () => {
      this.submit();
    });

    // File uploads trigger
    attachBtn.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      files.forEach(f => this.addAttachment(f));
    });

    // Speech Voice Input trigger
    voiceBtn.addEventListener('click', () => {
      if (this.callbacks.onToggleVoice) {
        this.callbacks.onToggleVoice();
      }
    });

    // Mode Selector badges binding
    const badges = this.container.querySelectorAll('#footer-mode-selector .mode-badge');
    badges.forEach(badge => {
      badge.addEventListener('click', () => {
        badges.forEach(b => b.classList.remove('active'));
        badge.classList.add('active');
        this.currentMode = badge.getAttribute('data-mode');
      });
    });

    // Drag & Drop bindings
    textarea.addEventListener('dragover', (e) => e.preventDefault());
    textarea.addEventListener('drop', (e) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      files.forEach(f => this.addAttachment(f));
    });
  }

  submit() {
    const textarea = this.container.querySelector('#chat-prompt-textarea');
    const promptText = textarea.value.trim();

    if (!promptText && this.attachments.length === 0) return;

    if (this.callbacks.onSubmitPrompt) {
      this.callbacks.onSubmitPrompt(promptText, this.attachments, this.currentMode);
    }

    // Reset fields
    textarea.value = '';
    textarea.style.height = 'auto';
    this.attachments = [];
    this.updateAttachmentsUI();
  }

  addAttachment(file) {
    // Basic verification of size/type in real production environment, here push immediately
    this.attachments.push({
      name: file.name,
      size: file.size,
      type: file.type,
      rawFile: file
    });
    this.updateAttachmentsUI();
  }

  updateAttachmentsUI() {
    const container = this.container.querySelector('#input-attachments-container');
    if (!container) return;

    if (this.attachments.length === 0) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = this.attachments.map((file, index) => `
      <div class="attachment-badge">
        <span>📄 ${file.name}</span>
        <span class="attachment-remove" data-index="${index}">✕</span>
      </div>
    `).join('');

    // Bind remove button click handler
    container.querySelectorAll('.attachment-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.getAttribute('data-index'));
        this.attachments.splice(index, 1);
        this.updateAttachmentsUI();
      });
    });
  }

  setRecordingState(isRecording) {
    this.isRecording = isRecording;
    const btn = this.container.querySelector('#footer-voice-btn');
    if (!btn) return;

    if (isRecording) {
      btn.style.color = 'var(--status-danger)';
      btn.style.boxShadow = '0 0 10px rgba(239, 68, 68, 0.4)';
      btn.style.background = 'rgba(239, 68, 68, 0.15)';
    } else {
      btn.style.color = 'var(--text-soft-gray)';
      btn.style.boxShadow = 'none';
      btn.style.background = 'transparent';
    }
  }

  setInputValue(val) {
    const textarea = this.container.querySelector('#chat-prompt-textarea');
    if (textarea) {
      textarea.value = val;
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }
}
