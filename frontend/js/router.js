/* Workspace Panels Tab Router */

export class Router {
  constructor(app) {
    this.app = app;
    this.tabs = []; // List of { id, title, type, data }
    this.activeTabId = null;
  }

  // Create or switch to a workspace tab
  openTab(tabId, title, type = 'chat', data = {}) {
    let tab = this.tabs.find(t => t.id === tabId);
    
    if (!tab) {
      tab = { id: tabId, title, type, data };
      this.tabs.push(tab);
    }
    
    this.activeTabId = tabId;
    this.app.header.updateTabs(this.tabs, this.activeTabId);
    this.app.onTabSwitched(tab);
  }

  closeTab(tabId) {
    const idx = this.tabs.findIndex(t => t.id === tabId);
    if (idx === -1) return;

    this.tabs.splice(idx, 1);
    
    if (this.activeTabId === tabId) {
      if (this.tabs.length > 0) {
        // Fallback to last tab
        this.activeTabId = this.tabs[this.tabs.length - 1].id;
      } else {
        this.activeTabId = null;
      }
    }

    this.app.header.updateTabs(this.tabs, this.activeTabId);
    if (this.activeTabId) {
      const activeTab = this.tabs.find(t => t.id === this.activeTabId);
      this.app.onTabSwitched(activeTab);
    } else {
      this.app.onAllTabsClosed();
    }
  }

  // Navigate to auxiliary view pages inside main chat viewport (Prompts, plugins, models)
  navigateView(viewName) {
    console.log(`Router navigation view: ${viewName}`);
    if (viewName === 'prompts') {
      this.openTab('prompt-library', '📋 Prompt Library', 'prompts');
    } else if (viewName === 'files') {
      this.openTab('files-manager', '📁 Files Manager', 'files');
    } else if (viewName === 'tools') {
      this.openTab('tools-workspace', '🔧 Built-in Tools', 'tools');
    } else if (viewName === 'plugins') {
      this.openTab('plugin-catalog', '🔌 Plugins Catalog', 'plugins');
    } else if (viewName === 'models') {
      this.openTab('models-download', '🤖 Models Center', 'models');
    }
  }
}
