/* LM Studio API Integration (OpenAI-compatible) */

const LMSTUDIO_HOST = process.env.LMSTUDIO_HOST || 'http://localhost:1234';

export const lmstudio = {
  async ping() {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${LMSTUDIO_HOST}/v1/models`, { signal: controller.signal });
      clearTimeout(id);
      return res.ok;
    } catch {
      return false;
    }
  },

  async listModels() {
    try {
      const res = await fetch(`${LMSTUDIO_HOST}/v1/models`);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.data || []).map(m => ({
        name: m.id,
        size: 'N/A',
        format: 'GGUF',
        quantization: 'Loaded'
      }));
    } catch {
      return [];
    }
  },

  async chatStream(model, messages, onChunk, onError) {
    try {
      const mappedMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch(`${LMSTUDIO_HOST}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: mappedMessages,
          stream: true
        })
      });

      if (!res.ok) throw new Error(`LM Studio responded with ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        // Parse OpenAI SSE format data: {choices:[{delta:{content: "..."}}]}
        const lines = text.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataStr);
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) onChunk(content);
            } catch {
              // Ignore incomplete lines
            }
          }
        }
      }
    } catch (err) {
      onError(err);
    }
  }
};
