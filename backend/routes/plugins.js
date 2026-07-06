/* Plugins Router */
import express from 'express';
import { pluginService } from '../services/pluginService.js';

const router = express.Router();

// List all plugins
router.get('/', async (req, res) => {
  try {
    const list = await pluginService.getInstalledPlugins();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle enabled status
router.post('/:id/toggle', async (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;
  try {
    const status = await pluginService.togglePlugin(id, enabled);
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Install custom plugin script
router.post('/', async (req, res) => {
  const { id, name, description, scriptContent, version } = req.body;
  if (!id || !name || !scriptContent) {
    return res.status(400).json({ error: 'Plugin metadata id, name and scriptContent required' });
  }
  try {
    const result = await pluginService.installPlugin({ id, name, description, scriptContent, version: version || '1.0.0' });
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
