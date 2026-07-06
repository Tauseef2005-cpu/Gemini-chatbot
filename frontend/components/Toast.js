/* Toast Notifications Component */
export class Toast {
  static show(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Toast bubble
    const toast = document.createElement('div');
    toast.className = 'glass-panel fade-in';
    toast.style.pointerEvents = 'auto';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = 'var(--radius-sm)';
    toast.style.minWidth = '250px';
    toast.style.fontSize = '13px';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.justifyContent = 'space-between';
    toast.style.gap = '12px';
    toast.style.boxShadow = 'var(--glass-shadow)';

    // Color code depending on type
    let color = 'var(--accent-cyan)';
    let border = 'var(--accent-cyan-glow)';
    if (type === 'success') {
      color = 'var(--status-success)';
      border = 'rgba(16, 185, 129, 0.3)';
    } else if (type === 'warning') {
      color = 'var(--status-warning)';
      border = 'rgba(245, 158, 11, 0.3)';
    } else if (type === 'error') {
      color = 'var(--status-danger)';
      border = 'rgba(239, 68, 68, 0.3)';
    }

    toast.style.borderLeft = `3px solid ${color}`;
    toast.style.borderColor = border;

    // Content template
    toast.innerHTML = `
      <span style="flex-grow: 1; font-weight: 500;">${message}</span>
      <span class="toast-close" style="cursor: pointer; opacity: 0.6; font-size: 11px;">✕</span>
    `;

    // Close button click
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.remove();
    });

    container.appendChild(toast);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = 'fadeIn 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }
}
