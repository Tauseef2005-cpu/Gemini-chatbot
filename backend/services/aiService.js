/* AI Orchestrator Service */
import { ollama } from '../ai/ollama.js';
import { lmstudio } from '../ai/lmstudio.js';
import { llamacpp } from '../ai/llamacpp.js';
import { gemini } from '../ai/gemini.js';

let activeProvider = 'mock'; // Default to mock, automatically updated
let activeModel = 'Mock-Llama-3-8B';

export const aiService = {
  // Set provider & model globally
  setProvider(prov) {
    activeProvider = prov;
  },

  setModel(model) {
    activeModel = model;
  },

  // Scan systems to detect running services
  async detectProviders() {
    const status = {
      ollama: await ollama.ping(),
      lmstudio: await lmstudio.ping(),
      llamacpp: await llamacpp.ping(),
      gemini: await gemini.ping(),
      mock: true
    };
    
    // Auto-select first active provider if currently mock
    if (activeProvider === 'mock' || !status[activeProvider]) {
      if (status.gemini) activeProvider = 'gemini';
      else if (status.ollama) activeProvider = 'ollama';
      else if (status.lmstudio) activeProvider = 'lmstudio';
      else if (status.llamacpp) activeProvider = 'llamacpp';
      else activeProvider = 'mock';
    }

    return { activeProvider, status };
  },

  // Aggregate models from all active providers
  async listAllModels() {
    const models = [];

    // 1. Gemini models
    try {
      const geminiModels = await gemini.listModels();
      geminiModels.forEach(m => models.push({ ...m, provider: 'gemini' }));
    } catch {}

    // 2. Ollama models
    try {
      const ollamaModels = await ollama.listModels();
      ollamaModels.forEach(m => models.push({ ...m, provider: 'ollama' }));
    } catch {}

    // 3. LM Studio models
    try {
      const lmModels = await lmstudio.listModels();
      lmModels.forEach(m => models.push({ ...m, provider: 'lmstudio' }));
    } catch {}

    // 4. llama.cpp models
    try {
      const cppModels = await llamacpp.listModels();
      cppModels.forEach(m => models.push({ ...m, provider: 'llamacpp' }));
    } catch {}

    // 5. Mock models fallback
    models.push({ name: 'Mock-Llama-3-8B', size: '4.7 GB', format: 'GGUF', quantization: 'Q4_K_M', provider: 'mock' });
    models.push({ name: 'Mock-Mistral-7B-Instruct', size: '4.1 GB', format: 'GGUF', quantization: 'Q4_K_S', provider: 'mock' });
    models.push({ name: 'Mock-Qwen-2.5-Coder-7B', size: '4.8 GB', format: 'GGUF', quantization: 'Q4_K_M', provider: 'mock' });

    // Validate active model selection
    if (!models.find(m => m.name === activeModel)) {
      const provModels = models.filter(m => m.provider === activeProvider);
      if (provModels.length > 0) activeModel = provModels[0].name;
      else activeModel = models[0].name;
    }

    return {
      activeProvider,
      activeModel,
      models
    };
  },

  // Pull / download weights for Ollama
  async downloadModel(provider, modelName, onProgress) {
    if (provider === 'ollama') {
      return await ollama.pullModel(modelName, onProgress);
    }
    throw new Error('Downloading model is only supported on Ollama provider in this release.');
  },

  // Route stream chat to active provider
  async streamChat(messages, mode, onChunk, onError) {
    console.log(`Routing stream chat via: [${activeProvider}] with model [${activeModel}], Mode: ${mode}`);

    if (activeProvider === 'gemini') {
      return await gemini.chatStream(activeModel, messages, onChunk, onError);
    } else if (activeProvider === 'ollama') {
      return await ollama.chatStream(activeModel, messages, onChunk, onError);
    } else if (activeProvider === 'lmstudio') {
      return await lmstudio.chatStream(activeModel, messages, onChunk, onError);
    } else if (activeProvider === 'llamacpp') {
      return await llamacpp.chatStream(activeModel, messages, onChunk, onError);
    } else {
      // Mock / Simulation AI streaming
      return this.mockStreamChat(messages, mode, onChunk, onError);
    }
  },

  // Realistic mock LLM streaming generator
  mockStreamChat(messages, mode, onChunk, onError) {
    try {
      const userMessage = messages[messages.length - 1].content.toLowerCase();
      let responseText = '';

      // Customized output content depending on prompt keywords
      if (userMessage.includes('boilerplate') || userMessage.includes('express') || userMessage.includes('node')) {
        responseText = `Here is a complete, production-ready **Node.js Express Server boilerplate** using ES modules:

\`\`\`javascript
// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(\`Server is running on port \${PORT}\`);
});
\`\`\`

### How to use this:
1. Initialize the project: \`npm init -y\`
2. Install dependencies: \`npm install express cors dotenv\`
3. Set \`"type": "module"\` inside your \`package.json\` to support modern ES imports.
4. Execute via: \`node server.js\``;
      } else if (userMessage.includes('sqlite') || userMessage.includes('database') || userMessage.includes('db')) {
        responseText = `### Offline Data Storage Comparison

Here is a breakdown of the three primary local storage methods specified for offline applications:

| Database | Best For | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **SQLite** | Structured relational states | Fast queries, indexing, full SQL capabilities | Requires native node bindings |
| **JSON Files** | Key-value configs | Extremely lightweight, no dependencies | Slow for large records, no indices |
| **Vector DB** | RAG / Semantic searches | AI similarity embeddings match | High RAM usage, complex setup |

For the **Offline AI Assistant**, SQLite is ideal for chat history indexing, while a local JSON store serves plugin activations.`;
      } else if (userMessage.includes('cyberpunk') || userMessage.includes('story')) {
        responseText = `### Character Profile: Jax "Zero" Vance

- **Role:** Rogue Netrunner
- **Location:** Neo-Detroit Grid, Level 3
- **Implants:** Neural Jack v4.1, Optic Glow HUD

**Biography:**
Jax spent his youth in the neon-drenched alleyways of the lower slums, splicing optical fiber lines for black market merchants. His neural interface card allows him to decrypt data pipelines twice as fast as normal runners. Currently, Jax is searching for a legendary offline knowledge base that is rumored to contain blueprints of the core net before the Great Crash of 2038.`;
      } else {
        // Generic fallback placeholder response
        responseText = `Hello! This is a simulation response from the **Mock LLM Provider** (running offline-ready mode). 

You selected model **${activeModel}** in **${mode.toUpperCase()}** mode.

Since you are running completely offline without local models active, this simulator demonstrates the real-time Server-Sent Events (SSE) streaming capabilities of the backend. You can connect a live instance of Ollama on port \`11434\` or LM Studio on port \`1234\` to use actual local model completions!`;
      }

      // Stream words with slight delay to mimic tokens/sec
      const words = responseText.split(' ');
      let i = 0;
      
      const interval = setInterval(() => {
        if (i < words.length) {
          // Send 1-3 words at a time
          const count = Math.floor(Math.random() * 2) + 1;
          const chunk = words.slice(i, i + count).join(' ') + ' ';
          onChunk(chunk);
          i += count;
        } else {
          clearInterval(interval);
        }
      }, 50);

    } catch (err) {
      onError(err);
    }
  }
};
