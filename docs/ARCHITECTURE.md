# SoC DV Platform — Architecture Overview

## 1. High-Level System Architecture

The **SoC DV Commercial Learning Platform** (`com.matthewjhuo.socdv`) is a zero-backend, offline-first single-page application (SPA) built with **React 19 + Vite 6 + Capacitor 7**, distributed across three synchronized channels:

1. **Web / PWA** (`https://matthewjhuo.github.io/SoC/` or custom commercial domain)
2. **iOS Native App** (Capacitor 7 WKWebView + StoreKit 2 Bridge)
3. **Android Native App** (Capacitor 7 WebView + Google Play Billing 5+ Bridge)

```mermaid
flowchart TB
    subgraph Channels["Distribution Channels"]
        WEB["Web / PWA (Service Worker Offline Cache)"]
        IOS["iOS App (Capacitor + StoreKit 2 Bridge)"]
        AND["Android App (Capacitor + Play Billing Bridge)"]
    end

    subgraph AppCore["sv-uvm-app (React 19 SPA)"]
        ROUTER["React Router 7 + Lazy Route Splitting"]
        ENT["Entitlement Engine (entitlements.js)"]
        PROG["Learning Progress Store (learningProgress.js)"]
        THEME["Theme & Responsive Shell (Dark/Light + MobileTabBar)"]
        LABS["Interactive DV Engines (MockExam, Waveform SVA, RAL, Agentic DV)"]
        CONTENT["Curriculum Datasets (sv/uvm/socChapters.json, interviewData.json)"]
    end

    subgraph Governance["ADV 3.0-Inspired Engineering Governance"]
        T1["Tier 1: Node Unit & Data Quality Tests"]
        T2["Tier 2: Real-Browser E2E & Store Screenshot Capture"]
        T3["Tier 3: Repo Hygiene, Rights Audit & Clean-Room Exporter"]
        QM["5-Tier Release Qualification Matrix"]
    end

    WEB & IOS & AND --> ROUTER
    ROUTER --> ENT & PROG & THEME & LABS
    LABS --> CONTENT
    ENT -.->|"window.SoCDvBillingBridge"| IOS & AND
    T1 & T2 & T3 --> QM
```

---

## 2. Core Frontend Modules

- **Bootstrap (`src/main.jsx`)**: Loads `svChapters.json`, `uvmChapters.json`, `socChapters.json`, and `interviewData.json` with `AbortController` timeouts and graceful partial-failure handling.
- **Entitlement & Freemium Engine (`src/utils/entitlements.js`)**:
  - Centralizes Free vs. Pro boundaries across chapters and DV Pro tools.
  - Exposes a deterministic platform billing bridge (`window.SoCDvBillingBridge`) for native StoreKit 2 / Google Play Billing / Web checkout plugins.
  - Clearly distinguishes `native-store` verified entitlements from `preview-local` demonstration mode.
- **Learning Progress Engine (`src/utils/learningProgress.js`)**:
  - Persists reading progress, pre/post quiz attempts (`first` / `latest` / `best`), wrong-question bank, study streaks, bookmarks, chapter notes, mock exam history, and whiteboard interview history in device-local `localStorage` (`soc_learning_progress_v1`) with JSON export/import.
- **Interactive DV Engines (`src/utils/` & `src/data/`)**:
  - `mockExamEngine.js`: Timed multi-domain diagnostic exam generator.
  - `waveformScenarios.js`: 8 protocol waveform & SVA bug-injection scenarios (APB/AHB/AXI4/SPI/SVA/CDC).
  - `ralSimulator.js`: 32-bit UVM RAL register access-policy & mirror-drift simulator.
  - `agenticDvEngine.js` & `agenticDvLabData.js`: ADV 3.0-inspired 4-stage closed-loop DV lab (Spec-to-Obligation HITL, Evidence-Backed Triage, Coverage Waiver Gate, and Safety & Qualification Matrix).
- **Offline Assets (`scripts/pwa-plugin.mjs`, `scripts/mermaid-vendor-plugin.mjs`)**:
  - Bundles Mermaid locally into `/vendor/mermaid/` and generates `sw.js` precache manifest plus SPA `404.html` fallback.

---

## 3. Commercial Clean-Room Isolation

The development repository retains personal reference books and `mx25l1605-spi-flash/` for local study. Commercial distribution strictly uses `scripts/export-commercial-bundle.mjs`, which enforces an explicit allowlist, excludes all PDFs and third-party models, verifies SHA-256 checksums for every copied file, and writes `RELEASE_MANIFEST.json`.
