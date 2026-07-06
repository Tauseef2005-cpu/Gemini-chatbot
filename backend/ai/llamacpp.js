/* llama.cpp Server Integration */

const LLAMACPP_HOST = process.env.LLAMACPP_HOST || 'http://localhost:8080';

export const llamacpp = {
  async ping() {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${LLAMACPP_HOST}/health`, { signal: controller.signal });
      clearTimeout(id);
      return res.ok;
    } catch {
      return false;
    }
  },

  async listModels() {
    try {
      const res = await fetch(`${LLAMACPP_HOST}/slots`);
      if (!res.ok) {
        // Fallback to check standard health info if slots are not active
        const check = await fetch(`${LLAMACPP_HOST}/health`);
        if (check.ok) return [{ name: 'llama.cpp Active Slot', size: 'Loaded', format: 'GGUF', quantization: 'Loaded' }];
        return [];
      }
      const data = await res.json();
      return (data || []).map((slot, i) => ({
        name: slot.model || `Slot ${i}`,
        size: 'Loaded',
        format: 'GGUF',
        quantization: 'Active'
      }));
    } catch {
      // Check general health fallback
      try {
        const check = await fetch(`${LLAMACPP_HOST}/health`);
        if (check.ok) return [{ name: 'llama.cpp Active Model', size: 'Loaded', format: 'GGUF' }];
      } catch {}
      return [];
    }
  },

  async chatStream(model, messages, onChunk, onError) {
    try {
      // Llama.cpp natively supports /completion or OpenAI compatible /v1/chat/completions
      // Let's use the OpenAI compatible endpoint since it is robust and clean.
      // If that fails, fallback to native /completion.
      const mappedMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch(`${LLAMACPP_HOST}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: mappedMessages,
          stream: true
        })
      });

      if (!res.ok) {
        // Fallback: try native llama.cpp /completion endpoint
        // Let's map prompt structure
        const promptText = messages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n') + '\nAssistant:';
        const fallbackRes = await fetch(`${LLAMACPP_HOST}/completion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: promptText,
            stream: true
          })
        });

        if (!fallbackRes.ok) throw new Error(`llama.cpp server error: ${fallbackRes.status}`);

        const reader = fallbackRes.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          const lines = text.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const parsed = JSON.parse(line.slice(6));
                const content = parsed.content || '';
                if (content) onChunk(content);
              } catch {}
            }
          }
        }
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataStr);
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) onChunk(content);
            } catch {}
          }
        }
      }
    } catch (err) {
      onError(err);
    }
  }
};
