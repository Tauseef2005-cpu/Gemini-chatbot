/* Gemini API Integration */
import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

export const gemini = {
  // Check if API key is configured
  async ping() {
    return !!GEMINI_API_KEY;
  },

  async listModels() {
    if (!GEMINI_API_KEY) return [];
    try {
      // Dynamically query Google's Model list to fetch exactly what is active for this key
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`);
      if (!res.ok) throw new Error('List models failed');
      const data = await res.json();
      if (!data.models) return [];
      
      return data.models
        .filter(m => m.supportedGenerationMethods.includes('generateContent'))
        .map(m => ({
          name: m.name.replace('models/', ''),
          size: 'API',
          format: 'Cloud',
          quantization: 'None'
        }));
    } catch (err) {
      console.warn('Failed to query active Gemini model catalog list. Using standard fallbacks:', err.message);
      return [
        { name: 'gemini-2.5-flash', size: 'API', format: 'Cloud', quantization: 'None' },
        { name: 'gemini-2.5-pro', size: 'API', format: 'Cloud', quantization: 'None' },
        { name: 'gemini-2.0-flash', size: 'API', format: 'Cloud', quantization: 'None' }
      ];
    }
  },

  async chatStream(model, messages, onChunk, onError) {
    try {
      if (!GEMINI_API_KEY) {
        throw new Error('Gemini API key is not configured in the server .env file.');
      }

      // Convert messages thread context to Gemini contents format
      const contents = messages.map(m => {
        // Gemini API uses 'user' or 'model' roles
        const role = m.role === 'assistant' ? 'model' : 'user';
        return {
          role: role,
          parts: [{ text: m.content }]
        };
      });

      // Default fallback if model isn't active
      const targetModel = model.startsWith('gemini-') ? model : 'gemini-2.5-flash';
      const url = `${GEMINI_ENDPOINT}/${targetModel}:streamGenerateContent?key=${GEMINI_API_KEY}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini API responded with status ${res.status}: ${errText}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        // Robust brace-balancing parser to extract and parse complete JSON blocks in the stream buffer
        let braceCount = 0;
        let startIndex = -1;
        let i = 0;

        while (i < buffer.length) {
          const char = buffer[i];
          if (char === '{') {
            if (braceCount === 0) {
              startIndex = i;
            }
            braceCount++;
          } else if (char === '}') {
            braceCount--;
            if (braceCount === 0 && startIndex !== -1) {
              const objStr = buffer.slice(startIndex, i + 1);
              try {
                const parsed = JSON.parse(objStr);
                const content = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
                if (content) onChunk(content);
              } catch (e) {
                // Ignore parsing errors for malformed intermediate chunks
              }
              // Splice processed block out of buffer
              buffer = buffer.slice(i + 1);
              i = -1; // reset index to start of sliced buffer
              startIndex = -1;
            }
          }
          i++;
        }
      }

    } catch (err) {
      onError(err);
    }
  }
};
