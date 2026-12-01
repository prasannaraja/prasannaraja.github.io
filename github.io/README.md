# AI Digital Twin & Multilingual RAG Architecture

[![Live Application](https://img.shields.io/badge/Live%20Demo-prasannaraja.github.io-0A66C2?style=for-the-badge&logo=googlechrome&logoColor=white)](https://prasannaraja.github.io/)
[![Architecture](https://img.shields.io/badge/Pattern-Dual--Context%20RAG-7952B3?style=for-the-badge&logo=diagramsdotnet&logoColor=white)](#-core-architecture--data-flow)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20Rust%20%7C%20Gemini%20%7C%20FastAPI-009688?style=for-the-badge&logo=react&logoColor=white)](#-engineering-stack)
[![Multilingual](https://img.shields.io/badge/Vector%20Locales-EN%20%7C%20DE%20%7C%20FR-4CAF50?style=for-the-badge)](https://prasannaraja.github.io/)

---

## ⚡ Technical Summary

This repository contains the architecture and implementation of a **Multilingual Retrieval-Augmented Generation (RAG) Digital Twin**. 

Rather than relying on generic LLM prompts or unstructured document dumps, this system implements an end-to-end intelligent retrieval platform featuring **semantic entity chunking**, **deterministic embedding fallback chains**, **autonomous headless web crawling (Crawl4AI)** for real-time document comparison, **SSRF security guardrails**, and **telemetry-driven query gap analytics**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                ARCHITECTURAL HIGHLIGHTS                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  🎯 Zero-Hallucination Retrieval : Dynamic cosine similarity floor with source binding │
│  🌐 Native Multilingual Stores   : Isolated vector stores for EN, DE, & FR queries     │
│  🕷️ Dual-Context Web Crawler    : Headless Chromium runtime for live JD & URL parsing  │
│  🛡️ Defense-in-Depth Security   : SSRF DNS validation, injection guards & CORS filters  │
│  📊 Query Analytics Engine       : Prisma ORM SQLite telemetry mining unanswered topics │
│  🤖 Model Context Protocol (MCP) : Stdio JSON-RPC interface for external agent tooling  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🏛️ Core Architecture & Data Flow

```
+─────────────────────────────────────────────────────────────────────────────────────────+
|                                  CLIENT & AGENT CONSUMERS                               |
+─────────────────────────────────────────────────────────────────────────────────────────+
   │                                                                           │
   │  HTTPS (Port 443 / CORS)                                                  │ JSON-RPC (Stdio)
   ▼                                                                           ▼
+─────────────────────────────────────────+                         +─────────────────────+
|     Web UI (React 19 + TS + Redux)      |                         |  AI Agent Tooling   |
|  • Streaming Markdown Response Parser   |                         |  • Model Context    |
|  • Locale State (EN, DE, FR)            |                         |    Protocol (MCP)   |
+─────────────────────────────────────────+                         +─────────────────────+
   │                                                                           │
   │ REST (POST /api/twin/chat)                                                │
   ▼                                                                           │
+──────────────────────────────────────────────────────────────────────────────┴──────────+
|                    BACKEND CORE SERVICE (Rust Axum 0.8)                               |
+─────────────────────────────────────────────────────────────────────────────────────────+
   │                                                               
   ├── 1. Security & Pre-Flight Guardrails
   │      ├── Prompt Injection Sanitization (Regex token boundary checks)
   │      └── SSRF Defense: DNS pre-flight checking for private/loopback/cloud IP ranges
   │
   ├── 2. Live Document Extraction (Autonomous Crawler Subsystem)
   │      ├── FastAPI + Crawl4AI + Playwright Headless Chromium
   │      └── Strips DOM bloat, tracking scripts, and cookie banners to return fit_markdown
   │
   ├── 3. Semantic Vector Retrieval Engine
   │      ├── Query Embedding: Google Gemini text-embedding-004 (768 Dimensions)
   │      ├── Fallback Vectorizer: Local deterministic semantic hashing (768 Dimensions)
   │      └── Cosine Similarity Search over localized vector stores (career_vectors_{locale}.json)
   │
   ├── 4. Dual-Context Context Assembly & Persona Injection
   │      ├── Merges Ground-Truth Chunks + Crawled External Markdown
   │      ├── Confidence Floor (0.45 threshold): Rejects low-confidence speculative hallucinations
   │      └── Injects Marquee Enterprise Context (Architecture patterns, metrics, timelines)
   │
   ├── 5. Multi-Model LLM Synthesis Chain
   │      └── gemini-flash-latest ──► gemini-3.1-flash-lite ──► gemini-3.5-flash ──► gemini-pro
   │
   └── 6. Telemetry & Analytics Mining (SQLx + SQLite)
          └── Asynchronously logs query category, response latency, and knowledge gap metrics
```

---

## 🔬 Deep-Dive: Advanced Engineering Patterns

### 1. High-Density Semantic Entity Chunking
Traditional RAG pipelines naively split text by token or character count (e.g. 500 characters), which severs architectural relationships, project metrics, and technical constraints.

This platform utilizes **Domain-Bounded Semantic Entity Chunking**:
- **Bounded Bounded Contexts:** Content is segmented into **23 discrete, self-contained entity chunks** per language (Project Architectures, Core Competencies, Chronology Matrices, and Systems Engineering).
- **Metadata Injection:** Every chunk is enriched with structured headers (`category`, `company`, `role`, `period`, `country`, `duration`).
- **Pre-Aggregated Master Chronology Matrix:** Consolidates multi-year tenures across different countries into an authoritative reference chunk, preventing the LLM from hallucinating aggregate durations during multi-tenure questions.

```
Raw Markdown Knowledge Base
           │
           ▼
[Custom Semantic Chunker]
  ├── Extracts Frontmatter & Section Boundaries
  ├── Normalizes Tech Stacks & Impact Metrics
  └── Injects Metadata Tags
           │
           ▼
23 Structured JSON Chunks (EN / DE / FR)
           │
           ▼
[Batch Embeddings Generator (Gemini 768-dim)]
           │
           ▼
Pre-Computed Indexed Vector Stores (career_vectors_{locale}.json)
```

---

### 2. Dual-Context Web Ingestion (Crawl4AI Microservice)
When a user pastes a live URL (such as a Job Description, GitHub repo, or architecture article):
1. The backend automatically extracts the target hyperlink via regex boundary matching.
2. The URL is routed to the Python-based **Crawl4AI microservice** (`ai-agents/web-search` in the private backend repository).
3. A headless **Playwright Chromium** instance loads the page, executes required client-side JS, extracts the main readable content, and filters it into token-efficient `fit_markdown`.
4. The RAG engine feeds both contexts into the LLM prompt:
   - **Context A:** The external live document requirements.
   - **Context B:** Ground-truth architectural experience chunks.
5. The LLM performs **Dual-Context Capability Mapping**, point-by-point contrasting the external document requirements against actual engineering background.

---

### 3. Strict SSRF Defense & Security Architecture
Because the system ingests arbitrary user-supplied URLs, it enforces a strict **Defense-in-Depth SSRF Guardrail**:
- **Pre-Flight DNS Resolution:** Resolves target hostnames to concrete IP addresses prior to dispatching browser instances.
- **IP Blocklist Enforcement:** Verifies that resolved IPs are not:
  - Private subnets (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
  - Loopback adapters (`127.0.0.0/8`, `::1`)
  - Cloud Instance Metadata Endpoints (`169.254.169.254`)
  - Link-local or multicast ranges
- **Input Sanitization:** Strips common prompt-override delimiters and injection triggers before context concatenation.

---

### 4. Telemetry & Missing Knowledge Mining
Every interaction is asynchronously analyzed and stored via **SQLx (SQLite)** in the Rust API:
- **Confidence Tracking:** Detects queries that hit the confidence floor (< 0.45 similarity).
- **Knowledge Gap Detection:** Automatically surfaces recurring keywords or technologies that are frequently asked about but absent from the ground-truth store, generating actionable suggestions for knowledge base augmentation.
- **Latency & Model Analytics:** Tracks inference latency across fallback models.

---

### 5. Model Context Protocol (MCP) Server Integration
The platform exposes a standard **MCP Server** over `stdio JSON-RPC` from the Rust backend (`src/core/mcp.rs`), allowing autonomous coding agents to invoke:
- `get_career_profile`: Structured biographical & technical entity query.
- `search_career_vectors`: Live semantic similarity search over career chunks.
- `get_skills_matrix`: Categorized competency lookup (.NET, Cloud, React, AI, DBs).
- `get_telemetry_analytics`: Query statistics and knowledge gap summaries.

---

## 🛠️ Engineering Stack

| Layer | Technologies | Architectural Role |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, TypeScript, Tailwind CSS, Vite, Redux Toolkit | Responsive UI, state management, markdown streaming, dark/light persistence |
| **API & RAG Layer** | Rust 2024, Axum 0.8, SQLx, SQLite | REST/SSE endpoints, vector retrieval, prompt construction, telemetry mining |
| **Embedding Engine** | Google Gemini `text-embedding-004` (768-dim) | Dense vector generation with deterministic local fallback vectorizer |
| **LLM Synthesis** | Google Gemini 2.5 Flash / Flash-Lite / Pro | Dynamic multi-model fallback chain for high-speed streaming synthesis |
| **Agent Microservice** | Python 3.11, FastAPI, Crawl4AI, Playwright (Chromium) | Dynamic URL crawling, JS rendering, structured markdown extraction |
| **Agent Tooling** | Model Context Protocol (`@modelcontextprotocol/sdk`) | Stdio JSON-RPC interface for IDE and agent interoperability |
| **Infrastructure** | Docker, Nginx, Let's Encrypt SSL, Linux Server, GitHub Actions | Containerized microservices, reverse proxy SSL termination, automated CI/CD |

---

## 📁 Repository Layout

This repository holds the public website only. The backend lives in a separate private repository.

```
prasannaraja.github.io/                  # repo root
├── .github/workflows/deploy.yml         # Builds github.io/v2/ui and publishes to GitHub Pages
└── github.io/
    ├── v2/ui/                           # Active site: React 19 + TypeScript + Vite + Tailwind + Redux Toolkit
    │   ├── src/components/sections/     # Portfolio sections (hero, experience, projects, stack, contact)
    │   ├── src/components/twin/         # Digital Twin chat and analytics observatory
    │   ├── src/config/api.ts            # Backend endpoint configuration
    │   └── src/data/locales/            # EN, DE, FR translations
    ├── v1/                              # Archived first-generation site (README only)
    └── v0/                              # Archived static portfolio
```

**Backend (private):** a Rust Axum 0.8 service with SQLx SQLite, in-memory 768-dim vector search over the multilingual knowledge base, a stdio MCP server, and Python microservices for Crawl4AI web extraction and LaTeX resume generation. It is served at `https://my-digital-twin.duckdns.org`.

---

## 🚀 Local Development

### 1. Prerequisites
- **Node.js**: `v20+`

### 2. Run the site
```bash
git clone https://github.com/prasannaraja/prasannaraja.github.io.git
cd prasannaraja.github.io/github.io/v2/ui
npm install
npm run dev
```

On `localhost`, the app sends `/api` requests through the Vite dev proxy. Point it at a running backend with `VITE_PROXY_TARGET`:

```bash
VITE_PROXY_TARGET=http://localhost:3000 npm run dev
```

### 3. Production build
```bash
npm run build      # type-check + build into dist/
```

Every push to `master` builds `github.io/v2/ui` and deploys it to GitHub Pages.

---

## 👨‍💻 System Designer & Engineer

**Prasanna Prabhakaran**  
*Senior Software Engineer*  

- 🌐 **Live Digital Twin**: [prasannaraja.github.io](https://prasannaraja.github.io/)
- 💼 **LinkedIn**: [linkedin.com/in/prasannaraja](https://www.linkedin.com/in/prasannaraja/)
- 🐙 **GitHub**: [github.com/prasannaraja](https://github.com/prasannaraja)

---
*Architected and engineered to showcase real-world production RAG patterns, agentic workflows, and cloud-native resilience.*
