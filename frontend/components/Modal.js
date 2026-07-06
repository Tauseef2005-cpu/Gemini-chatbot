/* Modal Dialogs Component */
export class Modal {
  static open(title, contentHTML, onSave = null) {
    const container = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    if (!container || !modalContent) return;

    // Render inner content
    modalContent.innerHTML = `
      <h3 style="font-size: 18px; font-weight: 700; border-bottom: 1px solid var(--glass-border); padding-bottom: 12px; margin-bottom: 16px;">${title}</h3>
      <div id="modal-body-content" style="max-height: 70vh; overflow-y: auto; margin-bottom: 20px;">
        ${contentHTML}
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px;">
        <button class="btn" id="modal-cancel-btn">Cancel</button>
        ${onSave ? `<button class="btn btn-primary" id="modal-save-btn">Save</button>` : ''}
      </div>
      <div id="modal-close-trigger" style="position: absolute; top: 16px; right: 16px; cursor: pointer; color: var(--text-soft-gray); font-size: 14px;">✕</div>
    `;

    // Bind triggers
    container.classList.remove('hidden');

    const closeModal = () => {
      container.classList.add('hidden');
    };

    modalContent.querySelector('#modal-cancel-btn').addEventListener('click', closeModal);
    modalContent.querySelector('#modal-close-trigger').addEventListener('click', closeModal);
    
    if (onSave) {
      modalContent.querySelector('#modal-save-btn').addEventListener('click', () => {
        const bodyContent = modalContent.querySelector('#modal-body-content');
        onSave(bodyContent, closeModal);
      });
    }

    // Close when clicking wrapper backdrop
    container.onclick = (e) => {
      if (e.target === container) {
        closeModal();
      }
    };
  }
}
