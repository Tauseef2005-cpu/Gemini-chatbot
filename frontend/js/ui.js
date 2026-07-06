/* Workspace Layout Resizer & Sticky Note Scratchpads */
import { Toast } from '../components/Toast.js';

export function setupWorkspaceUI() {
  initScratchpad();
  initBuiltInUtilities();
}

// Floating draggable Scratchpad notepad
function initScratchpad() {
  const container = document.body;
  if (!container) return;

  const pad = document.createElement('div');
  pad.className = 'glass-panel floating-card hidden';
  pad.id = 'workspace-scratchpad';
  pad.style.cssText = `
    position: fixed;
    top: 100px;
    right: 50px;
    width: 300px;
    height: 350px;
    z-index: 180;
    display: flex;
    flex-direction: column;
    padding: 12px;
    resize: both;
    overflow: hidden;
  `;

  pad.innerHTML = `
    <div id="scratchpad-header" style="
      cursor: move; 
      padding-bottom: 8px; 
      border-bottom: 1px solid var(--glass-border); 
      display: flex; 
      justify-content: space-between; 
      font-size: 12px;
      font-weight: 600;
    ">
      <span>📝 SCRATCHPAD</span>
      <span id="scratchpad-close" style="cursor: pointer;">✕</span>
    </div>
    <textarea style="
      flex-grow: 1; 
      background: transparent; 
      border: none; 
      resize: none; 
      color: var(--text-white); 
      font-family: var(--font-mono); 
      font-size: 12px; 
      outline: none; 
      padding-top: 10px;
    " placeholder="Scribble notes or code snippets here..."></textarea>
  `;

  container.appendChild(pad);

  // Close hook
  pad.querySelector('#scratchpad-close').addEventListener('click', () => {
    pad.classList.add('hidden');
  });

  // Floating trigger button in main DOM
  const trigger = document.createElement('button');
  trigger.className = 'floating-trigger';
  trigger.innerHTML = '📝';
  trigger.title = 'Open Scratchpad';
  trigger.onclick = () => {
    pad.classList.toggle('hidden');
  };
  container.appendChild(trigger);

  // Dragging logic helper
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  const header = pad.querySelector('#scratchpad-header');
  header.onmousedown = (e) => {
    isDragging = true;
    offsetX = e.clientX - pad.offsetLeft;
    offsetY = e.clientY - pad.offsetTop;
  };

  document.onmousemove = (e) => {
    if (isDragging) {
      pad.style.left = `${e.clientX - offsetX}px`;
      pad.style.top = `${e.clientY - offsetY}px`;
    }
  };

  document.onmouseup = () => {
    isDragging = false;
  };
}

// Connect built-in tool utilities triggers
function initBuiltInUtilities() {
  console.log('Built-in tools helper triggers mapped.');
}
