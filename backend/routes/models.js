/* Model Management Routing */
import express from 'express';
import { aiService } from '../services/aiService.js';

const router = express.Router();

// Detect active providers running locally
router.get('/status', async (req, res) => {
  try {
    const data = await aiService.detectProviders();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all models across active providers
router.get('/', async (req, res) => {
  try {
    const data = await aiService.listAllModels();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Switch active model / provider configuration
router.post('/select', async (req, res) => {
  const { provider, model } = req.body;
  try {
    aiService.setProvider(provider);
    aiService.setModel(model);
    res.json({ success: true, activeProvider: provider, activeModel: model });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pull (download) model from Ollama library with SSE progress updates
router.get('/pull/:model', async (req, res) => {
  const modelName = req.params.model;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    await aiService.downloadModel('ollama', modelName, (progress) => {
      res.write(`data: ${JSON.stringify(progress)}\n\n`);
    });
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

// Import custom GGUF mock handler
router.post('/import', async (req, res) => {
  const { filePath } = req.body;
  if (!filePath) return res.status(400).json({ error: 'File path required' });
  
  try {
    // Mimics importing GGUF file references locally
    res.json({
      success: true,
      model: {
        name: `custom-${filePath.split(/[\\/]/).pop()}`,
        size: 'Custom GGUF',
        format: 'GGUF',
        quantization: 'User Imported'
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
