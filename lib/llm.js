// One way to talk to both AI providers. Calls onToken for each piece of text
// and resolves with the full answer. Throws when the AI cannot be reached.
const axios = require('axios');

const nvidiaUrl = () => process.env.NVIDIA_API_URL || 'https://integrate.api.nvidia.com/v1/chat/completions';

async function streamChat(config, messages, { onToken = () => {}, signal, timeout = 120000 } = {}) {
  const isOllama = config.provider !== 'nvidia';
  if (!isOllama && !config.nvidia_api_key) {
    throw new Error('No NVIDIA API key is saved. Add one in the AI settings.');
  }

  const url = isOllama ? `${config.ollama_url.replace(/\/$/, '')}/api/chat` : nvidiaUrl();
  const body = isOllama
    ? { model: config.model, messages, stream: true }
    : { model: config.model, messages, stream: true, temperature: 0.2, top_p: 0.7, max_tokens: 2048 };

  const limit = AbortSignal.timeout(timeout);
  let response;
  try {
    response = await axios.post(url, body, {
      headers: isOllama ? {} : { Authorization: `Bearer ${config.nvidia_api_key}` },
      responseType: 'stream',
      maxRedirects: 0,
      signal: signal ? AbortSignal.any([signal, limit]) : limit
    });
  } catch (err) {
    const name = isOllama ? 'Ollama' : 'NVIDIA NIM';
    if (err.response) throw new Error(`${name} answered with status ${err.response.status}. Check the model name and settings.`);
    throw new Error(`${name} could not be reached (${err.code || err.message}).`);
  }

  let answer = '';
  const handleLine = line => {
    let text = line.trim();
    if (!isOllama) {
      if (!text.startsWith('data:')) return;
      text = text.slice(5).trim();
    }
    if (!text || text === '[DONE]') return;
    const parsed = JSON.parse(text);
    if (parsed.error) throw new Error(parsed.error.message || String(parsed.error));
    const token = isOllama ? parsed.message?.content : parsed.choices?.[0]?.delta?.content;
    if (token) {
      answer += token;
      onToken(token);
    }
  };

  let buffer = '';
  response.data.setEncoding('utf8'); // keeps multi-byte characters whole
  for await (const chunk of response.data) {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop();
    lines.forEach(handleLine);
  }
  handleLine(buffer);

  if (!answer.trim()) throw new Error('The AI returned an empty answer.');
  return answer;
}

module.exports = { streamChat };
