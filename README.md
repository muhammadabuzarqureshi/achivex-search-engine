<div align="center">

<img src="public/logo.png" alt="Achivex logo" width="260" />

# Achivex Search Engine

A self-hosted search engine with a web crawler, full-text index, SEO audit and AI assistant.

[![Tests](https://github.com/muhammadabuzarqureshi/achivex-search-engine/actions/workflows/test.yml/badge.svg)](https://github.com/muhammadabuzarqureshi/achivex-search-engine/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

</div>

## What it does

| Feature | How it works |
| :--- | :--- |
| **Search** | Your own index, ranked with TF-IDF, plus live results from Wikipedia, Mojeek and Google News. Tech Mode uses GitHub and Stack Overflow. |
| **Crawler** | Fetches a page you choose, follows its `robots.txt`, and adds it to the index. |
| **SEO audit** | Scores each crawled page from 0 to 100: title, description, headings, alt text, canonical link, Open Graph and structured data. |
| **Agent chat** | Chat with the built-in agent, or the [agency-agents](https://github.com/msitarzewski/agency-agents) collection, through Ollama or NVIDIA NIM. |
| **Agent loop** | Plans, searches your index, writes code, runs pattern checks on it and asks the AI to review it. The code is never run. |
| **Voiceover preview** | Turns a script into speech with edge-tts, shown with subtitles over an animated background. |

## Quick start

You need [Node.js](https://nodejs.org/) 20.19 or newer.

```bash
git clone https://github.com/muhammadabuzarqureshi/achivex-search-engine.git
cd achivex-search-engine
npm install
npm start
```

Open <http://localhost:5000>.

Optional extras:

- **Local AI:** install [Ollama](https://ollama.com/) and run `ollama pull qwen2.5-coder:1.5b`.
- **Cloud AI:** search for "agency team companion", select **Ask Agent**, then the gear icon, and save an NVIDIA NIM key.
- **Voiceovers:** `pip install edge-tts`. Scripts are sent to Microsoft's online voice service.
- **More agents:** `git submodule update --init`, then `npm run index:agents`, and restart the server.

## Settings

Set these as environment variables or in a `.env` file.

| Name | Default | Meaning |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port to listen on |
| `HOST` | `127.0.0.1` | Use `0.0.0.0` to accept other computers |
| `ADMIN_TOKEN` | not set | Password for protected actions. Required for using them remotely |
| `ALLOWED_ORIGINS` | not set | Other websites allowed to call the API, separated by commas |
| `TRUST_PROXY` | not set | Number of proxies in front of the server, so rate limits see the real visitor |
| `NVIDIA_API_KEY` | not set | Used when no key is saved in the settings window |
| `EDGE_TTS_PATH` | `edge-tts` | Location of the edge-tts program |
| `JARVIS_CONFIG_PATH` | `jarvis_config.json` | Where AI settings are stored |

## Security

- The server listens only on your own computer by default.
- Crawling, AI, settings and voiceovers work only from that computer, or with `ADMIN_TOKEN`. Use HTTPS if you open the server to the internet.
- The saved API key is never sent to the browser. It is stored as plain text in `jarvis_config.json`, which Git ignores.
- The crawler refuses private and local addresses, also after redirects.
- Text from crawled pages is escaped, and a content security policy blocks inline scripts.
- Requests are rate limited per visitor.

## How search works

```mermaid
flowchart LR
    URL[Page address] --> Robots[robots.txt and address check]
    Robots --> Parse[Cheerio parser]
    Parse --> Index[(Inverted index)]
    Parse --> SEO[SEO report]
    Query[Search] --> Index
    Index --> Rank[TF-IDF ranking]
    Query --> Web[Live web sources]
    Rank --> Results
    Web --> Results
```

Words in a title count five times, in a description twice, and in the body once. Rare words score higher than common ones. A Bloom filter tells the crawler when an address is definitely new, so it can skip looking for an older copy.

## API reference

| Request | Protected | Purpose |
| :--- | :---: | :--- |
| `GET /api/search?q=node&universal=true&mode=general` | | Search. `universal` adds live results, `mode=tech` uses developer sources |
| `GET /api/suggestions?q=no` | | Search suggestions |
| `GET /api/search/github?q=chat` and `/api/search/apis?q=chat` | | GitHub repositories |
| `POST /api/crawl` with `{"url": "https://example.com", "category": "web"}` | Yes | Index and audit a page |
| `POST /api/agent/chat` with `{"agentId": "...", "prompt": "..."}` | Yes | Chat (event stream) |
| `POST /api/agent/autonomous-loop` with `{"goal": "..."}` | Yes | Agent loop (event stream) |
| `POST /api/video/render` with `{"script": "...", "voice": "en-GB-RyanNeural"}` | Yes | Create a voiceover |
| `GET` and `POST /api/config` | Yes | Read or change AI settings |

For protected requests from another computer, send `Authorization: Bearer <ADMIN_TOKEN>`.

## Tests

```bash
npm test
```

## License

[MIT](LICENSE). Created by [Muhammad Abu Zar Qureshi](https://github.com/muhammadabuzarqureshi).
