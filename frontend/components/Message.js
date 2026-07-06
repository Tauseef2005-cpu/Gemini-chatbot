/* Message Component */
import { markdown } from '../js/markdown.js';

export class Message {
  constructor(messageData, callbacks) {
    this.data = messageData; // { id, role, content, timestamp, model, attachments, bookmarked }
    this.callbacks = callbacks; // onRegenerate, onDelete, onEdit, onBookmark
    this.element = null;
    this.init();
  }

  init() {
    const row = document.createElement('div');
    row.className = `message-row ${this.data.role}`;
    row.setAttribute('data-msg-id', this.data.id);

    const isUser = this.data.role === 'user';
    const timeStr = this.data.timestamp ? new Date(this.data.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';

    const renderedContent = isUser ? this.escapeHTML(this.data.content) : markdown.render(this.data.content);

    // Generate inner message contents
    row.innerHTML = `
      <div class="message-avatar">
        ${isUser ? 'U' : 'AI'}
      </div>
      <div class="message-bubble glass-panel">
        <!-- Message source attachments if any -->
        ${this.renderAttachments()}

        <!-- Render text contents -->
        <div class="message-text-body">${renderedContent}</div>

        <!-- Meta indicators and interactive actions -->
        <div class="message-footer">
          <span>${timeStr}</span>
          ${this.data.model ? `<span style="font-family: var(--font-mono); font-size: 10px; color: var(--accent-cyan);">[${this.data.model}]</span>` : ''}
          
          <!-- Reactions & Bookmarking bar -->
          <div class="message-actions">
            <button class="message-action-btn copy-btn" title="Copy text">📋</button>
            <button class="message-action-btn bookmark-btn" title="Bookmark message">${this.data.bookmarked ? '⭐' : '☆'}</button>
            ${!isUser ? `<button class="message-action-btn regen-btn" title="Regenerate response">🔄</button>` : ''}
            <button class="message-action-btn edit-btn" title="Edit message">✏️</button>
            <button class="message-action-btn delete-btn" title="Delete message">🗑️</button>
          </div>
        </div>
      </div>
    `;

    this.element = row;
    this.bindEvents();
  }

  renderAttachments() {
    if (!this.data.attachments || this.data.attachments.length === 0) return '';
    return `
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; border-bottom: 1px solid var(--glass-border); padding-bottom: 6px;">
        ${this.data.attachments.map(att => `
          <span style="font-size: 11px; padding: 2px 6px; background: rgba(255, 255, 255, 0.05); border-radius: var(--radius-sm); border: 1px solid var(--glass-border);">
            📁 ${att.name}
          </span>
        `).join('')}
      </div>
    `;
  }

  bindEvents() {
    const bubble = this.element.querySelector('.message-bubble');

    // Copy event click
    bubble.querySelector('.copy-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(this.data.content);
      // Change icon temporarily to indicate success
      const btn = bubble.querySelector('.copy-btn');
      btn.textContent = '✅';
      setTimeout(() => btn.textContent = '📋', 1500);
    });

    // Bookmark event click
    bubble.querySelector('.bookmark-btn').addEventListener('click', () => {
      this.data.bookmarked = !this.data.bookmarked;
      bubble.querySelector('.bookmark-btn').textContent = this.data.bookmarked ? '⭐' : '☆';
      if (this.callbacks.onBookmark) {
        this.callbacks.onBookmark(this.data.id, this.data.bookmarked);
      }
    });

    // Edit event click
    bubble.querySelector('.edit-btn').addEventListener('click', () => {
      const newPrompt = prompt("Edit message:", this.data.content);
      if (newPrompt && newPrompt.trim() !== "" && this.callbacks.onEdit) {
        this.callbacks.onEdit(this.data.id, newPrompt.trim());
      }
    });

    // Delete event click
    bubble.querySelector('.delete-btn').addEventListener('click', () => {
      if (confirm("Delete this message?") && this.callbacks.onDelete) {
        this.callbacks.onDelete(this.data.id);
      }
    });

    // Regenerate event click
    const regenBtn = bubble.querySelector('.regen-btn');
    if (regenBtn) {
      regenBtn.addEventListener('click', () => {
        if (this.callbacks.onRegenerate) {
          this.callbacks.onRegenerate(this.data.id);
        }
      });
    }

    // Dynamic copy/download handlers inside code blocks (delegated)
    bubble.addEventListener('click', (e) => {
      if (e.target.classList.contains('code-copy-btn')) {
        const pre = e.target.closest('pre');
        const code = pre.querySelector('code').textContent;
        navigator.clipboard.writeText(code);
        e.target.textContent = 'Copied!';
        setTimeout(() => e.target.textContent = 'Copy', 1500);
      }

      if (e.target.classList.contains('code-download-btn')) {
        const pre = e.target.closest('pre');
        const code = pre.querySelector('code').textContent;
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `snippet-${this.data.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    });
  }

  escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  getElement() {
    return this.element;
  }
}
