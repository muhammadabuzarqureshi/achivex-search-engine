const fs = require('fs');
const path = require('path');

const configPath = () => process.env.JARVIS_CONFIG_PATH || path.join(__dirname, '..', 'jarvis_config.json');

const DEFAULTS = {
  provider: 'ollama',
  model: 'qwen2.5-coder:1.5b',
  nvidia_api_key: '',
  ollama_url: 'http://localhost:11434'
};

function readConfig() {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(configPath(), 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('Could not read the config file:', e.message);
  }
  const config = { ...DEFAULTS, ...saved };
  config.nvidia_api_key = config.nvidia_api_key || process.env.NVIDIA_API_KEY || '';
  return config;
}

// What the browser is allowed to see. The key itself never leaves the server.
function publicConfig() {
  const { provider, model, ollama_url, nvidia_api_key } = readConfig();
  return { provider, model, ollama_url, has_nvidia_key: Boolean(nvidia_api_key) };
}

// Returns an error message, or null when the settings were saved.
function updateConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return 'Invalid settings.';
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(configPath(), 'utf8')); } catch { /* first save */ }
  const next = { ...DEFAULTS, ...saved };

  if (input.provider !== undefined) {
    if (!['ollama', 'nvidia'].includes(input.provider)) return 'Provider must be "ollama" or "nvidia".';
    next.provider = input.provider;
  }
  if (input.model !== undefined) {
    if (typeof input.model !== 'string' || !/^[\w.:/-]{1,150}$/.test(input.model)) return 'The model name is not valid.';
    next.model = input.model;
  }
  if (input.ollama_url) {
    let url;
    try { url = new URL(input.ollama_url); } catch { return 'The Ollama address is not a valid URL.'; }
    if (!['http:', 'https:'].includes(url.protocol)) return 'The Ollama address must start with http or https.';
    next.ollama_url = url.href.replace(/\/$/, '');
  }
  if (input.clear_nvidia_key === true) {
    next.nvidia_api_key = '';
  } else if (input.nvidia_api_key) { // blank means "keep the saved key"
    if (typeof input.nvidia_api_key !== 'string' || /\s/.test(input.nvidia_api_key)) return 'The API key is not valid.';
    next.nvidia_api_key = input.nvidia_api_key;
  }
  fs.writeFileSync(configPath(), JSON.stringify(next, null, 2), { encoding: 'utf8', mode: 0o600 });
  return null;
}

module.exports = { readConfig, publicConfig, updateConfig };
