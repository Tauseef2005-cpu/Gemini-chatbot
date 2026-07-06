/* Main Express Server Orchestrator */
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// DB & Services
import { initDatabase } from './database/db.js';
import { pluginService } from './services/pluginService.js';

// Route Handlers
import chatRouter from './routes/chat.js';
import modelsRouter from './routes/models.js';
import settingsRouter from './routes/settings.js';
import pluginsRouter from './routes/plugins.js';
import toolsRouter from './routes/tools.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS & JSON Parsers
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Mappings
app.use('/api/chat', chatRouter);
app.use('/api/models', modelsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/plugins', pluginsRouter);
app.use('/api/tools', toolsRouter);

// Global Error Catch Handler
app.use((err, req, res, next) => {
  console.error('Express Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Startup Routine
async function bootstrap() {
  try {
    // 1. Setup DB Schema
    await initDatabase();

    // 2. Load Core Plugins Catalog Seed
    await pluginService.seedPlugins();

    // 3. Bind Server Port Listener
    app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(`Antigravity Offline Assistant Active!`);
      console.log(`Server Address: http://localhost:${PORT}`);
      console.log(`Offline Mode: 100% Local (No cloud telemetry)`);
      console.log(`========================================`);
    });
  } catch (error) {
    console.error('Server failed to start:', error);
    process.exit(1);
  }
}

bootstrap();
