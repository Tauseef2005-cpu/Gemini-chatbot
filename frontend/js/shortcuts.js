/* Keyboard Hotkeys Shortcuts Binder */
import { Toast } from '../components/Toast.js';

export function bindKeyboardShortcuts(app) {
  window.addEventListener('keydown', (e) => {
    // 1. Ctrl + N -> Trigger New Session
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      app.createNewSession();
      Toast.show('New session started', 'info');
    }

    // 2. Ctrl + \ -> Toggle Sidebar
    if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
      e.preventDefault();
      app.toggleSidebar();
    }

    // 3. Ctrl + , -> Toggle Settings Overlay
    if ((e.ctrlKey || e.metaKey) && e.key === ',') {
      e.preventDefault();
      app.toggleSettings();
    }

    // 4. Escape -> Close active modals or settings
    if (e.key === 'Escape') {
      const modal = document.getElementById('modal-container');
      const settings = document.getElementById('settings-overlay');
      
      if (modal && !modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
      } else if (settings && !settings.classList.contains('hidden')) {
        settings.classList.add('hidden');
      }
    }
  });

  console.log('Keyboard shortcuts initialized successfully.');
}
