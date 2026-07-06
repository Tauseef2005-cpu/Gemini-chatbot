/* Chat Window Component */
import { Message } from './Message.js';
import { LoadingOrb } from './LoadingOrb.js';
import { markdown } from '../js/markdown.js';

export class ChatWindow {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks; // onSendMessage, onSelectSuggestion, onMessageAction
    this.messages = [];
    this.isStreaming = false;
    this.init();
  }

  init() {
    this.container.innerHTML = `
      <div class="chat-panel">
        
        <!-- Messages list viewport -->
        <div class="messages-viewport" id="chat-messages-viewport">
          <!-- Injected welcome screen or bubbles list dynamically -->
        </div>

      </div>
    `;

    this.showWelcome();
  }

  showWelcome() {
    const viewport = this.container.querySelector('#chat-messages-viewport');
    if (!viewport) return;

    viewport.innerHTML = `
      <div class="chat-welcome">
        <!-- Interactive Orb Container -->
        <div id="welcome-orb-target"></div>
        
        <h1 class="welcome-title">Antigravity AI</h1>
        <p class="welcome-subtitle">A high-performance local assistant running 100% offline.</p>
        
        <!-- Suggestion Cards grid -->
        <div class="suggestions-grid">
          <div class="suggestion-card" data-prompt="Write a local Node.js Express server boilerplate.">
            <div class="suggestion-icon">💻</div>
            <div class="suggestion-title">Code Boilerplate</div>
            <div class="suggestion-desc">Create modular endpoints using Node.js</div>
          </div>
          <div class="suggestion-card" data-prompt="Explain the difference between SQLite, JSON and Vector DBs.">
            <div class="suggestion-icon">📊</div>
            <div class="suggestion-title">Compare Storage</div>
            <div class="suggestion-desc">Analyze databases for offline architectures</div>
          </div>
          <div class="suggestion-card" data-prompt="Generate a cyberpunk character background description.">
            <div class="suggestion-icon">🎨</div>
            <div class="suggestion-title">Creative Storytelling</div>
            <div class="suggestion-desc">Write an immersive character profile</div>
          </div>
        </div>
      </div>
    `;

    // Initialize LoadingOrb inside the welcome target
    const target = viewport.querySelector('#welcome-orb-target');
    this.orb = new LoadingOrb(target);

    // Bind suggestion clicks
    viewport.querySelectorAll('.suggestion-card').forEach(card => {
      card.addEventListener('click', () => {
        const prompt = card.getAttribute('data-prompt');
        if (this.callbacks.onSelectSuggestion) {
          this.callbacks.onSelectSuggestion(prompt);
        }
      });
    });
  }

  updateMessages(messages) {
    this.messages = messages;
    const viewport = this.container.querySelector('#chat-messages-viewport');
    if (!viewport) return;

    if (!messages || messages.length === 0) {
      this.showWelcome();
      return;
    }

    // Clear and build message bubbles
    viewport.innerHTML = '';
    
    messages.forEach(msg => {
      const messageComp = new Message(msg, {
        onRegenerate: (id) => this.callbacks.onMessageAction('regenerate', id),
        onDelete: (id) => this.callbacks.onMessageAction('delete', id),
        onBookmark: (id, bookmarked) => this.callbacks.onMessageAction('bookmark', id, bookmarked),
        onEdit: (id, newContent) => this.callbacks.onMessageAction('edit', id, newContent)
      });
      viewport.appendChild(messageComp.getElement());
    });

    this.scrollToBottom();
  }

  setStreamingState(isStreaming, currentStreamContent = '') {
    this.isStreaming = isStreaming;
    const viewport = this.container.querySelector('#chat-messages-viewport');
    if (!viewport) return;

    // Remove old stream placeholder if any
    const existingStream = viewport.querySelector('.message-row.assistant.streaming');
    if (existingStream) existingStream.remove();

    if (this.orb) {
      this.orb.setState(isStreaming ? 'thinking' : 'idle');
    }

    if (isStreaming) {
      // Append streaming bubble
      const streamRow = document.createElement('div');
      streamRow.className = 'message-row assistant streaming';
      streamRow.innerHTML = `
        <div class="message-avatar">AI</div>
        <div class="message-bubble glass-panel">
          <div class="message-text-body">
            <div class="stream-content" style="display:inline-block;">${markdown.render(currentStreamContent)}</div>
            <span class="streaming-cursor"></span>
          </div>
        </div>
      `;
      viewport.appendChild(streamRow);
      this.scrollToBottom();
    }
  }

  appendStreamingText(text) {
    const viewport = this.container.querySelector('#chat-messages-viewport');
    if (!viewport) return;

    const streamRow = viewport.querySelector('.message-row.assistant.streaming');
    if (streamRow) {
      const body = streamRow.querySelector('.stream-content');
      if (body) {
        body.innerHTML = markdown.render(text);
      }
      this.scrollToBottom();
    }
  }

  scrollToBottom() {
    const viewport = this.container.querySelector('#chat-messages-viewport');
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }
}
