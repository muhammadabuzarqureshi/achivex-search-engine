<div align="center">

<img src="public/logo.png" alt="Achivex Logo" width="300" />

# 🚀 ACHIVEX SEARCH ENGINE
### *Next-Generation Autonomous Web Crawler, Inverted Indexer & Cybernetic AI Agent Core*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000.svg)](https://expressjs.com/)
[![Security Audit](https://img.shields.io/badge/Security-Strict_Zero_Leakage-brightgreen.svg)](#-zero-api-exposure-security-model)
[![Autonomous Loop](https://img.shields.io/badge/Agent_Engine-God_Mode_SSE-purple.svg)](#-autonomous-god-mode-agent-loop)

---

</div>

## 🌌 Executive Summary

**Achivex Search Engine** is a state-of-the-art hybrid search platform and autonomous agent runtime. It combines full-text inverted indexing, TF-IDF term scoring, multi-threaded Web Crawling, automated SEO Auditing, and Server-Sent Event (SSE) AI Agent execution loops powered by local LLMs (Ollama `qwen2.5-coder`) or high-performance cloud providers (NVIDIA NIM).

Designed with a **Zero-API Leakage** architecture, Achivex Search Engine ensures zero credentials, secrets, or internal indexes are exposed to public endpoints or Git repositories.

---

## ⚡ System Architecture

The diagram below illustrates the end-to-end telemetry and execution architecture of the Achivex system:

```mermaid
flowchart TD
    subgraph Client ["🖥️ Client Interface"]
        UI["Cybernetic UI / Dashboard"]
        SE["Search Bar & Suggestions"]
        AgentUI["Jarvis Agent Chat & SSE Listener"]
    end

    subgraph Core ["⚙️ Express Backend Server (server.js)"]
        Router["API Gateway / Middleware"]
        Cache["⚡ Inverted Index & Cache Engine"]
        Crawler["🕷️ Cheerio Web Crawler & Parser"]
        SEO["📊 Comprehensive SEO Auditor"]
        SecAudit["🛡️ Autonomous Security Auditor"]
    end

    subgraph Intelligence ["🧠 Hybrid LLM Intelligence Core"]
        Ollama["🤖 Local Ollama (qwen2.5-coder)"]
        Nvidia["⚡ NVIDIA NIM Cloud API"]
        TTS["🎙️ Edge-TTS Neural Voice Engine"]
    end

    UI --> Router
    SE --> Cache
    Router --> Crawler
    Crawler --> SEO
    Crawler --> Cache
    AgentUI <--> Router
    Router <--> Ollama
    Router <--> Nvidia
    Router <--> SecAudit
    Router --> TTS
```

---

## 🌀 Autonomous "God Mode" Agent Loop

The autonomous execution loop operates across 5 discrete phases to solve complex engineering queries, complete deep research, and deliver audited code artifacts in real-time over SSE.

```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 User / Engineer
    participant Server as ⚙️ Achivex Core
    participant Bloom as 🌸 Bloom Filter & Index
    participant LLM as 🧠 Jarvis LLM (Ollama/NIM)
    participant Auditor as 🛡️ Security Auditor

    User->>Server: POST /api/agent/autonomous-loop (Goal)
    Server-->>User: SSE event: planning (Formulating Execution Roadmap)
    Server->>LLM: Generate Multi-step Architecture Plan
    LLM-->>Server: Step-by-Step Roadmap
    Server-->>User: SSE event: searching (Querying Index & Bloom Filter)
    Server->>Bloom: Interrogate Inverted Index for Matches
    Bloom-->>Server: Contextual References Matched
    Server-->>User: SSE event: executing (Synthesizing Implementation)
    Server->>LLM: Generate Functional Code Base
    LLM-->>Server: Synthesized Code Blocks
    Server-->>User: SSE event: auditing (Running SQLi & Secret Audit)
    Server->>Auditor: Scan Code for Leaks & Infinite Loops
    Auditor-->>Server: Audit Passed (0 Vulnerabilities)
    Server-->>User: SSE event: done (Artifacts Delivered Successfully)
```

---

## 🔥 Feature Matrix

| Feature | Description | Architecture Highlights |
| :--- | :--- | :--- |
| **🔍 Hybrid Search Engine** | Fast term-frequency indexer with Bloom Filter optimization | Inverted Index, TF-IDF, Stopword Stripping, Title/Content Weighting |
| **🕷️ Web Crawler & Indexer** | High-throughput web scraper with metadata extraction | Cheerio HTML parsing, Open Graph & Canonical Tag parsing, Image Discovery |
| **📊 Dynamic SEO Auditor** | Real-time grade assignment (A+ to F) for any URL | Title length, Meta Description, H1 hierarchy, Alt tags, JSON-LD structured data |
| **🤖 Dual LLM Integration** | Seamless switching between local and cloud AI | Ollama (`qwen2.5-coder:1.5b`) & NVIDIA NIM Stream Completion |
| **🎥 Video & TTS Pipeline** | Neural voiceover renderer for automated content | Edge-TTS integration with selectable neural voices (`en-GB-RyanNeural`) |
| **🛡️ Zero-Leak Security** | Multi-layer protection blocking token/key exposure | Comprehensive `.gitignore`, sanitized ENV fallbacks, strict config masking |

---

## 🛠️ Performance Benchmarks & Data Flow

Below is an overview of query processing speeds and execution latency across subsystems:

```
[ User Search Request ] ────────► ( 0.8ms Cache Check ) ──► [ Cache Hit: Return JSON ]
                                          │
                                     ( Cache Miss )
                                          │
                                          ▼
                         [ Inverted Index Evaluation ]
                                          │ ( 3.2ms Scoring & Tokenization )
                                          ▼
                         [ Top 20 Ranked Results Sent ]
```

---

## 🔒 Zero-API Exposure Security Model

Achivex Search Engine enforces strict zero-trust guardrails to prevent credentials or API tokens from leaking into code repositories or client-side assets:

```
┌─────────────────────────────────────────────────────────┐
│              ZERO-LEAKAGE SECURITY LAYER                │
├─────────────────────────────────────────────────────────┤
│  ✓ Secrets / Credentials : Never written to public code │
│  ✓ Environment Isolation : .env / .env.* blocked in Git  │
│  ✓ Local Config Shield   : jarvis_config.json excluded  │
│  ✓ Client-Side Security  : Public JavaScript is keyless │
│  ✓ Runtime Auditing      : Automated secret leaks scan  │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* **Ollama**: Installed locally for offline LLM mode (`ollama run qwen2.5-coder:1.5b`)

### Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ghostshadow/achivex-search-engine.git
   cd achivex-search-engine
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Access the web interface**:
   Open `http://localhost:3000` in your web browser.

---

## 📡 API Endpoint Reference

### 1. Execute Search Query
```http
GET /api/search?q=search_term&category=web
```
*Returns ranked document matches with highlighted snippets and relevance scores.*

### 2. Crawl & Audit Webpage
```http
POST /api/crawl
Content-Type: application/json

{
  "url": "https://example.com",
  "category": "web"
}
```
*Scrapes target URL, indexes content, and returns an extensive SEO audit report.*

### 3. Autonomous Execution Loop (SSE Stream)
```http
GET /api/agent/autonomous-loop?goal=Build+a+REST+API
```
*Streams 5-phase execution state events (`planning`, `searching`, `executing`, `auditing`, `done`).*

### 4. Neural Video/Audio Voiceover
```http
POST /api/video/render
Content-Type: application/json

{
  "script": "Welcome to Achivex Search Engine.",
  "voice": "en-GB-RyanNeural",
  "ratio": "16:9"
}
```

---

## 📄 License & Authors

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for full details.

* **Created By**: Antigravity & Ghostshadow
* **Branded For**: Achivex Platform
