/* Ollama API Integration */

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

export const ollama = {
  // Check if Ollama service is active
  async ping() {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1200);
      
      const res = await fetch(`${OLLAMA_HOST}/api/tags`, { signal: controller.signal });
      clearTimeout(id);
      return res.ok;
    } catch {
      return false;
    }
  },

  // Fetch installed models
  async listModels() {
    try {
      const res = await fetch(`${OLLAMA_HOST}/api/tags`);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.models || []).map(m => ({
        name: m.name,
        size: `${(m.size / (1024 * 1024 * 1024)).toFixed(2)} GB`,
        format: 'GGUF',
        quantization: m.details?.quantization_level || 'Unknown'
      }));
    } catch {
      return [];
    }
  },

  // Pull (download) a new model weights from Ollama library
  async pullModel(modelName, onProgress) {
    try {
      const res = await fetch(`${OLLAMA_HOST}/api/pull`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: modelName, stream: true })
      });

      if (!res.ok) throw new Error('Failed to pull model from library');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        // Process Ollama NDJSON streams
        const lines = chunk.split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.status === 'downloading' && parsed.completed && parsed.total) {
              const pct = Math.round((parsed.completed / parsed.total) * 100);
              onProgress({ status: 'downloading', percent: pct });
            } else {
              onProgress({ status: parsed.status, percent: 0 });
            }
          } catch {
            // Ignore parse errors on half-lines
          }
        }
      }
    } catch (err) {
      throw new Error(`Ollama pull failure: ${err.message}`);
    }
  },

  // Stream chat messages
  async chatStream(model, messages, onChunk, onError) {
    try {
      // Map message details to Ollama parameters
      const mappedMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: mappedMessages,
          stream: true
        })
      });

      if (!res.ok) {
        throw new Error(`Ollama responded with status ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(Boolean);

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            const content = parsed.message?.content || '';
            if (content) onChunk(content);
          } catch {
            // Ignore incomplete chunks
          }
        }
      }
    } catch (err) {
      onError(err);
    }
  }
};
