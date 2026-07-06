/* Settings DB Routing */
import express from 'express';
import { run, query } from '../database/db.js';

const router = express.Router();

// Get settings
router.get('/', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM settings');
    const settingsMap = {};
    rows.forEach(r => {
      try {
        settingsMap[r.key] = JSON.parse(r.value);
      } catch {
        settingsMap[r.key] = r.value;
      }
    });
    res.json(settingsMap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update specific setting value
router.post('/', async (req, res) => {
  const { key, value } = req.body;
  try {
    const valString = typeof value === 'object' ? JSON.stringify(value) : String(value);
    await run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, valString]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
