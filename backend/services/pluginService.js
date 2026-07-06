/* Plugins Manager Service */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, run } from '../database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure plugins directory exists
const pluginsDir = path.join(__dirname, '../../plugins');
if (!fs.existsSync(pluginsDir)) {
  fs.mkdirSync(pluginsDir, { recursive: true });
}

export const pluginService = {
  // Scan DB and filesystem for registered modules
  async getInstalledPlugins() {
    const list = await query('SELECT * FROM plugins');
    return list.map(p => ({
      ...p,
      enabled: p.enabled === 1
    }));
  },

  // Enable or Disable
  async togglePlugin(id, enabled) {
    await run('UPDATE plugins SET enabled = ? WHERE id = ?', [enabled ? 1 : 0, id]);
    return { success: true };
  },

  // Create or Install a Plugin
  async installPlugin(plugin) {
    const { id, name, description, scriptContent, version } = plugin;
    await run(
      'INSERT OR REPLACE INTO plugins (id, name, description, scriptContent, enabled, version) VALUES (?, ?, ?, ?, 1, ?)',
      [id, name, description, scriptContent, version]
    );

    // Save as local script file in plugins/ for indexing
    const filePath = path.join(pluginsDir, `${id}.js`);
    fs.writeFileSync(filePath, scriptContent);
    return { success: true };
  },

  // Seed default plugin catalog store items
  async seedPlugins() {
    const countQuery = await query('SELECT count(*) as count FROM plugins');
    if (countQuery[0].count === 0) {
      const defaultPlugins = [
        {
          id: 'ascii-art',
          name: 'ASCII Art Generator',
          description: 'Converts simple headers and words to stylized terminal ASCII graphics.',
          scriptContent: `// ASCII Art Plugin
export default {
  run(input) {
    return "=== " + input.toUpperCase() + " ===";
  }
}`,
          version: '1.0.0'
        },
        {
          id: 'hex-converter',
          name: 'Hex & Color Converter',
          description: 'Convert custom RGB values to CSS glass highlights hex strings.',
          scriptContent: `// Color Splicer Plugin
export default {
  run(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
}`,
          version: '1.0.1'
        }
      ];

      for (const p of defaultPlugins) {
        await this.installPlugin(p);
      }
    }
  }
};
