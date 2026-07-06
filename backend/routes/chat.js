/* Chat Router Endpoints */
import express from 'express';
import { run, query } from '../database/db.js';
import { aiService } from '../services/aiService.js';

const router = express.Router();

// Get all conversations list
router.get('/conversations', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM conversations ORDER BY pinned DESC, timestamp DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new conversation
router.post('/conversations', async (req, res) => {
  const { id, title, activeModel, currentMode } = req.body;
  const timestamp = Date.now();
  try {
    await run(
      'INSERT INTO conversations (id, title, timestamp, activeModel, currentMode) VALUES (?, ?, ?, ?, ?)',
      [id, title, timestamp, activeModel, currentMode]
    );
    res.status(201).json({ id, title, timestamp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update conversation details
router.put('/conversations/:id', async (req, res) => {
  const { title, pinned } = req.body;
  const { id } = req.params;
  try {
    if (title !== undefined) {
      await run('UPDATE conversations SET title = ? WHERE id = ?', [title, id]);
    }
    if (pinned !== undefined) {
      await run('UPDATE conversations SET pinned = ? WHERE id = ?', [pinned ? 1 : 0, id]);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete conversation
router.delete('/conversations/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await run('DELETE FROM conversations WHERE id = ?', [id]);
    await run('DELETE FROM messages WHERE conversationId = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get messages in conversation
router.get('/conversations/:id/messages', async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await query('SELECT * FROM messages WHERE conversationId = ? ORDER BY timestamp ASC', [id]);
    res.json(rows.map(r => ({
      ...r,
      bookmarked: r.bookmarked === 1,
      attachments: r.attachments ? JSON.parse(r.attachments) : []
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stream response token outputs (Server-Sent Events)
router.post('/conversations/:id/prompt', async (req, res) => {
  const { id } = req.params;
  const { promptId, content, role, model, mode, attachments } = req.body;
  
  const timestamp = Date.now();

  try {
    // 1. Store user prompt in database
    await run(
      'INSERT INTO messages (id, conversationId, role, content, timestamp, attachments) VALUES (?, ?, ?, ?, ?, ?)',
      [promptId, id, role, content, timestamp, JSON.stringify(attachments || [])]
    );

    // Update conversation timestamp
    await run('UPDATE conversations SET timestamp = ? WHERE id = ?', [timestamp, id]);

    // 2. Fetch full message thread context for the LLM
    const thread = await query('SELECT role, content FROM messages WHERE conversationId = ? ORDER BY timestamp ASC', [id]);

    // 3. Configure SSE headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    let responseContent = '';
    const responseId = 'ai-' + Math.random().toString(36).substring(2, 11);

    // Call streaming orchestrator
    await aiService.streamChat(
      thread, 
      mode, 
      (chunk) => {
        responseContent += chunk;
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      },
      (err) => {
        console.error('Streaming completion error:', err);
        res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
        res.end();
      }
    );

    // 4. Save AI response in SQLite after stream finishes
    const endTimestamp = Date.now();
    await run(
      'INSERT INTO messages (id, conversationId, role, content, timestamp, model) VALUES (?, ?, ?, ?, ?, ?)',
      [responseId, id, 'assistant', responseContent, endTimestamp, model]
    );

    res.write('data: [DONE]\n\n');
    res.end();

  } catch (err) {
    console.error('Failed to handle chat prompt:', err);
    res.status(500).json({ error: err.message });
  }
});

// Toggle Bookmark state of a message
router.post('/messages/:id/bookmark', async (req, res) => {
  const { id } = req.params;
  const { bookmarked } = req.body;
  try {
    await run('UPDATE messages SET bookmarked = ? WHERE id = ?', [bookmarked ? 1 : 0, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
