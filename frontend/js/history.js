/* Conversations History API Helper */

export const history = {
  // Fetch active conversations list
  async getConversations() {
    try {
      const res = await fetch('/api/chat/conversations');
      if (!res.ok) throw new Error('Failed to load sessions');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  // Create new session
  async createConversation(id, title, model, mode) {
    try {
      const res = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title, activeModel: model, currentMode: mode })
      });
      return await res.json();
    } catch (err) {
      console.error('Create conversation failed:', err);
      return null;
    }
  },

  // Update conversation title or pin state
  async updateConversation(id, updates) {
    try {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return await res.json();
    } catch (err) {
      console.error(err);
      return { error: err.message };
    }
  },

  // Delete conversation session
  async deleteConversation(id) {
    try {
      const res = await fetch(`/api/chat/conversations/${id}`, {
        method: 'DELETE'
      });
      return await res.json();
    } catch (err) {
      console.error(err);
      return { error: err.message };
    }
  },

  // Fetch messages thread in conversation
  async getMessages(id) {
    try {
      const res = await fetch(`/api/chat/conversations/${id}/messages`);
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  // Toggle bookmark flag
  async toggleBookmark(msgId, bookmarked) {
    try {
      const res = await fetch(`/api/chat/messages/${msgId}/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookmarked })
      });
      return await res.json();
    } catch (err) {
      console.error(err);
      return { error: err.message };
    }
  }
};
