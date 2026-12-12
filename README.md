# CampusVerse

**Explore. Navigate. Belong.**

An interactive smart-campus companion, multi-floor indoor wayfinding system, 3D architectural explorer, and AI campus guide built for **Vasantdada Patil Pratishthan's College of Engineering & Visual Arts (VPPCOEVA)**, Sion, Mumbai.

![React](https://img.shields.io/badge/React-19.0.1-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3.0-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?logo=threedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21.2-000000?logo=express&logoColor=white)
![Google GenAI](https://img.shields.io/badge/Google_GenAI_SDK-3.9.0-4285F4?logo=google&logoColor=white)

---

## Table of Contents

1. [Project Overview & Purpose](#1-project-overview--purpose)
2. [Problem Statement & Motivation](#2-problem-statement--motivation)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Project Folder Structure](#6-project-folder-structure)
7. [Prerequisites](#7-prerequisites)
8. [Installation & Setup](#8-installation--setup)
9. [Environment Variables & Configuration](#9-environment-variables--configuration)
10. [Available Scripts & Commands](#10-available-scripts--commands)
11. [3D Model Integration Details](#11-3d-model-integration-details)
12. [AI Assistant (ORBI) Details](#12-ai-assistant-orbi-details)
13. [Screenshots](#13-screenshots)
14. [Deployment Instructions](#14-deployment-instructions)
15. [Current Development Status](#15-current-development-status)
16. [Future Enhancements](#16-future-enhancements)
17. [Contributing Guidelines](#17-contributing-guidelines)
18. [License](#18-license)

---

## 1. Project Overview & Purpose

**CampusVerse** is a full-stack web application designed to help students, faculty, parents, and campus visitors navigate and explore VPPCOEVA's multi-disciplinary Sion campus—spanning Engineering, Visual Arts, Architecture, and Law across a **7-floor architectural complex (Ground through 6th Floor, 8,934.49 sq.m)**.

Rather than relying on generic campus templates or unreliable indoor GPS estimates, CampusVerse grounds its wayfinding, search, 3D building exploration, and AI assistance directly in verified architectural floor data, a structured multi-floor routing graph, and an interactive `.glb` 3D architectural model. The application is designed with an **offline-first** client architecture, **trilingual support** (English, Marathi, and Hindi), and built-in **accessibility controls** (step-free/lift routing, high contrast, adjustable text sizes, reduced motion, and spoken turn-by-turn voice readout).

---

## 2. Problem Statement & Motivation

Large multi-storey institutional buildings present recurring everyday challenges:

- **Indoor GPS Limitations:** Standard mobile GPS loses accuracy inside concrete multi-floor buildings and cannot determine which floor or room a person is standing in.
- **Complex Multi-Wing Layouts:** VPPCOEVA houses 12 departments and institutions across A-Wing, Central Wing, and B-Wing spanning 7 floors—making first-year orientation, exam-day room lookup, and visitor navigation time-consuming.
- **Accessibility Gaps:** Students, staff, and visitors who require step-free ramps or lift-only paths lack visibility into accessible vertical circulation routes.
- **Fragmented Campus Information:** Room directories, departmental locations, student service offices, notices, and event venues are often scattered across physical signage and separate boards.
- **Connectivity Constraints:** Cellular data and Wi-Fi can drop inside laboratories and corridors, requiring core maps and wayfinding to continue working offline.

CampusVerse addresses these challenges by combining verified 2D floor blueprints, an accessibility-aware A* indoor routing engine, a real 3D architectural building model, and an offline-capable AI guide (**ORBI**) into one unified web experience.

---

## 3. Key Features

> **Transparency Note:** CampusVerse explicitly distinguishes between **blueprint-verified campus data** and **local prototype/sample data** throughout the interface.

### Implemented Core Features

- **Personalized 3-Step Onboarding (`OnboardingFlow`)**
  - Role selection (`Student`, `Faculty & Staff`, `Visitor or Parent`), optional display name, department picker (all 12 official institutional emblems), academic year, language selection, and quick accessibility toggles.
  - Can be skipped immediately or replayed anytime from Profile & Settings.

- **Universal Campus Home & Instant Search (`HomePage`)**
  - Real-time search across all **86 campus locations**, **12 departments**, and **8 sample events**, with recent search history and one-tap route launch.
  - Quick Actions grid, interactive **Explore Campus in 3D** launch card, **ORBI** prompt preview panel, popular verified destinations, saved places, and offline-replayable recent routes.

- **Campus Directory & Department Explorer (`ExplorePage`)**
  - Filterable catalog across **77 blueprint-verified spaces** (with room numbers, floor codes, wings, and areas in sq.m) and **9 campus-ground/external items** explicitly flagged as *Requires On-Site Verification*.
  - Dedicated directory of **12 official departments & institutions** preserving their official emblems (CE, IT, EXTC, ME, ECS, CSE-AI&ML, HBS, BFA Applied Art, BFA Fine Art Painting, B.Voc Interior Design, MPCOA Architecture, and VPP Law College).
  - Floor filter (`G–6` + Campus Grounds), category tabs, "Blueprint Only" toggle, bookmarking, and direct jump to 2D/3D maps.

- **Interactive 2D Blueprint Wayfinding & A* Route Engine (`NavigatePage`, `InteractiveFloorMap`, `routeEngine.ts`)**
  - Interactive zoomable and pannable SVG architectural blueprints for all **7 floors (Ground – 6th Floor)** with clickable rooms and floor-transition prompts.
  - Custom **A\* shortest-path engine** operating over **167 wayfinding nodes** and **360 directed edges** across corridors, doors, ramps, staircases, and the Central Lift Bank.
  - Three routing modes: **Fastest**, **Step-Free**, and **Lift-Accessible**, generating compressed signage-style turn-by-turn steps with distance/time estimates.
  - **Voice Route Assistance** using the browser Web Speech API (`speechSynthesis`) for spoken turn-by-turn directions.
  - **Optional Outdoor GPS Check** (`navigator.geolocation`) that detects proximity to the Sion campus while explicitly noting that indoor room positioning is manual.
  - One-click **3D View** switch synced to the currently active floor.

- **Interactive 3D Campus Explorer (`Campus3DPage`, `Campus3DCanvas`)**
  - Lazy-loaded Three.js viewer rendering the exact unmodified **`public/campus.glb`** 3D architectural model with 5 inspection modes (`Exterior`, `Cutaway`, `Isolate`, `Exploded`, `Walkthrough`), 6 camera presets, architectural layer toggles, click-to-pick floor selection, and an on-demand slide-over floor directory linked to room details and 2D route navigation. (See [Section 11](#11-3d-model-integration-details) for full details.)

- **ORBI AI Campus Guide (`OrbiAssistantDrawer`, `/api/orbi`)**
  - Conversational campus assistant powered by the `@google/genai` SDK via a server-side Express proxy with hedged multi-model failover, structured location/route recommendations, and automatic offline fallback to Local Directory Mode. (See [Section 12](#12-ai-assistant-orbi-details) for full details.)

- **Trilingual UI, Accessibility & Offline-First Persistence (`ProfilePage`, `storageService.ts`)**
  - Full interface localization in **English (`en`)**, **Marathi (`mr`)**, and **Hindi (`hi`)** with `Noto Sans Devanagari` font support.
  - **Dark Mode** (Imperial Navy theme synced with the 3D scene), **Text Size scaling** (`100%`, `112%`, `125%`), **High Contrast Mode**, **Reduced Motion**, and default step-free routing preference.
  - **Offline-First Storage:** All preferences, saved locations, recent searches, recent routes, event registrations, club memberships, quest check-ins, and local helpdesk tickets persist in browser `localStorage`. Includes real browser online/offline detection plus a **Simulate Offline Mode** toggle for testing cached behavior.

### Prototype / Sample-Data Modules (Client-Side)

- **Campus Life (`CampusLifePage`):** Browse and filter 8 sample campus events with prototype seat registration, explore 6 student clubs with join toggles, and complete 7 verified-landmark **Campus Quest** exploration check-ins with XP progression, rank badges, and a clearly labeled demonstration leaderboard.
- **Student Services (`StudentServicesPage`):** Sample **Digital Campus Pass** preview, verified campus service offices (Admin 011–013, Exam Section 003, Placement Cell 215, Medical 018, Security 020) with one-tap routing, filterable sample notices, and a local Helpdesk/Feedback/Complaint submission desk saved in `localStorage`.

---

## 4. Technology Stack

All versions below are verified directly from `package.json`:

| Layer | Technology | Version | Role in Project |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React & React DOM | `^19.0.1` | Component architecture, lazy-loaded 3D route, hooks state |
| **Language** | TypeScript | `^7.0.2` | End-to-end static typing across frontend, routing engine, and server |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^8.3.0` (`^6.1.1`) | Dev middleware, production bundling, code splitting, asset copy |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.3` | Utility-first styling, dark mode, responsive layout, custom design tokens |
| **3D Rendering** | Three.js (`@types/three`) | `^0.187.0` | Pure WebGL 3D scene, `GLTFLoader`, `OrbitControls`, `RoomEnvironment` |
| **Icons & Motion** | `lucide-react`, `motion` | `^0.546.0`, `^12.23.24` | Consistent UI iconography and transitions |
| **Backend Server** | Express (`@types/express`) | `^4.21.2` (`^4.17.21`) | API proxy (`/api/orbi`, `/api/health`), `.glb` MIME serving, Vite/static hosting |
| **AI Integration** | `@google/genai` | `^3.9.0` | Server-side Gemini API integration and dynamic model discovery |
| **Runtime & Tooling** | Node.js, `tsx`, `dotenv`, `esbuild` | Node 22+, `^4.21.0`, `^17.2.3`, `^0.25.0` | Dev TypeScript execution (`tsx`), native Node 22 prod execution, env loading |
| **Persistence** | Browser `localStorage` | Web API | Offline-first local storage for user state (no external DB currently attached) |

---

## 5. System Architecture

CampusVerse runs as a unified Node.js + Express application on port `3000` (configurable via `PORT`). In development, Express mounts `public/` static serving (with explicit `model/gltf-binary` headers for `.glb` assets) alongside Vite's SPA middleware. In production, Express serves the pre-built `dist/` bundle and handles API routes on the same origin—keeping the `GEMINI_API_KEY` strictly server-side.

```mermaid
flowchart TD
    User["User Browser (Desktop / Mobile)"]

    subgraph Frontend["React 19 + Vite SPA (src/)"]
        Shell["AppShell & Navigation<br/>(EN / MR / HI · Dark Mode · Accessibility)"]
        Pages["Core Views<br/>Home · Explore · Navigate (2D SVG) · Campus Life · Services · Profile"]
        Lazy3D["Lazy-Loaded Campus3DPage<br/>(Pure Three.js + GLTFLoader + OrbitControls)"]
        AStar["A* Indoor Route Engine<br/>(167 Nodes · 360 Edges · 7 Floors)"]
        LocalStore["localCampusStore<br/>(localStorage Offline Persistence)"]
        OrbiClient["ORBI Client Service<br/>(orbiService.ts)"]
        LocalOrbi["Local Directory Fallback<br/>(Offline / API Unavailable)"]
    end

    subgraph Backend["Express Server (server.ts · Port 3000)"]
        Static["Static Assets & SPA Host<br/>(public/campus.glb · dist/ · Vite Dev Middleware)"]
        HealthAPI["GET /api/health"]
        OrbiAPI["POST /api/orbi<br/>(Grounded Campus Context + Route Verification)"]
        Fallback["Gemini Fallback Engine<br/>(src/server/geminiFallback.ts)<br/>Hedged Failover · Cooldowns · Model Discovery"]
    end

    Gemini["Google Gemini API<br/>(@google/genai)"]

    User --> Shell
    Shell --> Pages
    Shell -.->|React.lazy + ErrorBoundary| Lazy3D
    Pages --> AStar
    Pages --> LocalStore
    Shell --> OrbiClient
    Lazy3D -->|GET /campus.glb| Static
    OrbiClient -->|Online: POST /api/orbi| OrbiAPI
    OrbiClient -->|Offline / Error Fallback| LocalOrbi
    LocalOrbi --> AStar
    OrbiAPI --> AStar
    OrbiAPI --> Fallback
    Fallback --> Gemini
    HealthAPI --> Fallback
```

### How Key Flows Work

1. **Indoor Wayfinding:** Selecting a starting landmark and destination in `NavigatePage` runs `calculateCampusRoute()` locally using A\* with floor-weighted heuristics (`planarMeters + floorDelta * 6`). Step-free and lift-accessible preferences assign infinite weight to staircase edges.
2. **Lazy 3D Exploration:** The Three.js engine (`Campus3DPage`) is dynamically imported via `React.lazy` and wrapped in `Campus3DErrorBoundary`, so neither Three.js nor the 3.1 MB `campus.glb` file is fetched until the user enters **3D Campus**.
3. **ORBI Request Lifecycle:** When online, `OrbiAssistantDrawer` posts the user query, recent chat history (last 6 messages), language, and user profile context to `/api/orbi`. The server builds a compact verified campus knowledge base, invokes `generateWithGeminiFallback()`, validates any returned location IDs against `CAMPUS_LOCATIONS`, calculates verified route distances via `calculateCampusRoute()`, and returns actionable room/route cards. If offline or if Gemini is unconfigured/unreachable, `orbiService.ts` seamlessly switches to `runLocalOrbiAssistant()`.

---

## 6. Project Folder Structure

```text
.
├── index.html                          # HTML entry point, metadata, Google Fonts (Space Grotesk, Inter, Noto Sans Devanagari)
├── metadata.json                       # Application metadata & frame permissions (geolocation)
├── package.json                        # Scripts and dependencies
├── server.ts                           # Express backend (/api/orbi, /api/health), GLB MIME static serving, Vite/prod SPA host
├── tsconfig.json                       # TypeScript compiler configuration
├── vite.config.ts                      # Vite + React + Tailwind v4 configuration & src/assets build copy plugin
├── .env.example                        # Environment variable template (no secrets)
├── public/
│   ├── campus.glb                      # Real 3D architectural campus model (3.1 MB glTF 2.0 binary)
│   └── assets/aistudio/                # Official VPPCOEVA master & 12 departmental logos, reference blueprint assets
└── src/
    ├── main.tsx                        # React 19 DOM entry point
    ├── App.tsx                         # Root state orchestration, lazy Campus3DPage + ErrorBoundary, modals & ORBI drawer
    ├── index.css                       # Global Tailwind v4 import, theme tokens, accessibility scaling rules
    ├── types/
    │   └── campus.ts                   # Shared TypeScript interfaces & unions (AppSection, CampusLocation, MapNode, etc.)
    ├── data/
    │   ├── campusLocations.ts          # 7-floor directory & 86 campus locations (77 blueprint-verified, 9 requires verification)
    │   ├── campusGraph.ts              # 167 wayfinding nodes & 360 directed edges across Ground–6th Floor
    │   ├── departments.ts              # Master VPPCOEVA institution info & 12 official department records
    │   ├── campusLife.ts               # Sample events (8), clubs (6), notices (4), Campus Quest milestones (7), FAQs (5)
    │   └── translations.ts             # English, Marathi, and Hindi UI translation dictionaries
    ├── engine/
    │   └── routeEngine.ts              # Accessibility-aware A* pathfinding & step compression engine
    ├── server/
    │   └── geminiFallback.ts           # Hedged multi-model Gemini failover, timeouts, cooldowns & model discovery
    ├── services/
    │   ├── orbiService.ts              # Client API bridge to /api/orbi + offline Local Directory Mode assistant
    │   └── storageService.ts           # localStorage offline-first persistence adapter
    ├── pages/
    │   ├── HomePage.tsx                # Greeting, universal search, quick actions, 3D launch card, ORBI panel, shortcuts
    │   ├── ExplorePage.tsx             # Categorized spaces directory & 12 official departments showcase
    │   ├── NavigatePage.tsx            # Route planner, floor switcher, 2D blueprint / list view, voice directions
    │   ├── Campus3DPage.tsx            # Full 3D viewport UI, collapsible bottom dock, walkthrough touch D-pad, floor drawer
    │   ├── CampusLifePage.tsx          # Events, Clubs & Guilds, Campus Quest XP & leaderboard
    │   ├── StudentServicesPage.tsx     # Sample Digital Campus Pass, verified offices, notices, local helpdesk desk
    │   └── ProfilePage.tsx             # Profile, language, dark mode, accessibility, offline cache controls, FAQs
    └── components/
        ├── campus3d/
        │   ├── campus3dConfig.ts       # Verified campus.glb floor groups, elevations, 6 camera presets & walk bounds
        │   └── Campus3DCanvas.tsx      # Pure Three.js WebGL renderer, lighting, controls, cutaway/exploded/walkthrough
        ├── common/
        │   ├── ErrorBoundary.tsx       # Reusable React error boundary
        │   ├── InstitutionalLogo.tsx   # Official emblem renderer
        │   └── LocationDetailModal.tsx # Detailed room modal with verification badge, bookmark, route & quest check-in
        ├── icons/
        │   └── CampusIcon.tsx          # Architectural icon mapper & ORBI geometric emblem
        ├── layout/
        │   └── AppShell.tsx            # Desktop architectural sidebar, top bar, notices drawer & 5-tab mobile bottom nav
        ├── map/
        │   └── InteractiveFloorMap.tsx # Zoomable/pannable 2D SVG architectural floor plan & active route overlay
        ├── onboarding/
        │   └── OnboardingFlow.tsx      # 3-step personalized welcome & accessibility setup
        └── orbi/
            └── OrbiAssistantDrawer.tsx # Slide-over ORBI conversational assistant drawer with route/location action buttons
```

---

## 7. Prerequisites

Before running CampusVerse locally, ensure you have:

- **Node.js `v22.6+` (recommended `v22.x` LTS)** — required if running the production start command (`node server.ts`), which uses Node 22's native TypeScript execution.
- **npm** (bundled with Node.js) — or **Bun** if preferred (`bun.lock` is present in the workspace).
- **A modern WebGL-capable browser** (Chrome, Edge, Firefox, or Safari) for the 3D Campus viewer. Devices without WebGL automatically fall back to the 2D Blueprint Map.
- **Google Gemini API Key (optional)** — required only for live AI responses in ORBI. Without it, the entire application—including ORBI in Local Directory Mode—still functions normally.

---

## 8. Installation & Setup

1. **Clone the repository**

   ```bash
   git clone <your-repository-url>
   cd <repository-folder>
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy the template file and add your Gemini API key if you want live AI responses from ORBI:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and replace the placeholder value for `GEMINI_API_KEY` (see [Section 9](#9-environment-variables--configuration)).

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open the application**

   Visit `http://localhost:3000` in your browser.

---

## 9. Environment Variables & Configuration

Environment variables are loaded automatically by `dotenv/config` inside `server.ts`. Never commit your `.env` file or expose API keys in frontend code.

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional (for live ORBI AI) | — | Server-side API key used exclusively by Express (`/api/orbi`) via `@google/genai`. If omitted or left as `"MY_GEMINI_API_KEY"`, `/api/orbi` returns `503 GEMINI_NOT_CONFIGURED` and the UI falls back to Local Directory Mode. |
| `APP_URL` | Optional | — | Hosted application URL defined in `.env.example` for self-referential deployment environments. |
| `PORT` | Optional | `3000` | Port on which the Express server listens (`0.0.0.0`). |
| `NODE_ENV` | Optional | `development` | Set to `production` when running `npm start` so Express serves static assets from `dist/` instead of Vite dev middleware. |
| `DISABLE_HMR` | Optional | `false` | When set to `'true'`, disables Vite HMR and file watching in `vite.config.ts`. |

Example `.env` file:

```dotenv
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
PORT=3000
```

---

## 10. Available Scripts & Commands

All commands below correspond directly to `package.json`:

| Command | Script Definition | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Starts the Express backend + Vite SPA dev middleware on port `3000` with live `/api/orbi`, `/api/health`, and `/campus.glb` serving. |
| `npm run build` | `vite build` | Compiles and bundles the React + Three.js frontend into `dist/` (including code-split `Campus3DPage` chunk and `dist/campus.glb`). |
| `npm start` | `node server.ts` | Starts the Node.js server directly. Use with `NODE_ENV=production` after `npm run build` to serve the full production app + API routes. |
| `npm run preview` | `vite preview` | Previews the static `dist/` frontend bundle only (**Note:** does not run Express `/api/*` endpoints; ORBI will use Local Directory Mode under `vite preview`). |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type-checking across the codebase with zero emit. |
| `npm run clean` | `rm -rf dist server.js` | Removes generated build output directories/files. |

### Recommended Production Local Run

```bash
npm run build
NODE_ENV=production npm start
```

---

## 11. 3D Model Integration Details

CampusVerse integrates the existing VPPCOEVA architectural model directly from **`public/campus.glb`** while preserving its original geometry and PBR materials untouched.

### Asset Specifications (`public/campus.glb`)

- **Format & Size:** Binary glTF 2.0 (`.glb`), `3.1 MB` (`3,200,392` bytes)
- **Scene Structure:** Root node `"Campus Atlas | R13 targeted repairs"` containing **81 nodes**, **71 meshes**, and **46 PBR materials**
- **Architectural Hierarchy (9 Named Top-Level Groups):**
  - `Site and compound`
  - `Ground floor` (`baseY: 0.0 m`)
  - `Floor 1` (`3.4 m`) through `Floor 6` (`20.4 m`) — exact `3.40 m` floor-to-floor vertical spacing
  - `Roof` (`23.56–24.54 m`)

### Rendering & Viewer Architecture (`Campus3DCanvas.tsx`, `Campus3DPage.tsx`)

- **Pure Three.js (`^0.187.0`):** Uses `THREE.WebGLRenderer`, `GLTFLoader`, `OrbitControls`, and `RoomEnvironment` PMREM studio lighting (no React Three Fiber wrapper overhead).
- **Performance & Reliability:**
  - Code-split via `React.lazy(() => import('./pages/Campus3DPage'))` and protected by `Campus3DErrorBoundary`.
  - On-demand rendering (`requestRender()`) rather than an idle 60 FPS loop; reusable module-scope vectors (`_vForward`, `_vRight`, `_vMove`, `_pointer`, `_euler`) avoid per-frame garbage collection.
  - Automatic **software WebGL detection** (`SwiftShader` / `llvmpipe` / `softpipe`) disables heavy shadow maps and applies GPU fence pacing (`fenceSync`) for smooth responsiveness on constrained devices.
  - Full GPU disposal of geometries, materials, textures, PMREM targets, and event listeners on unmount.
  - Express serves `.glb` files with `Content-Type: model/gltf-binary` in both development and production.
- **Interactive Capabilities:**
  - **5 Inspection Modes:** `Exterior`, `Cutaway` (hides floors above selected level), `Isolate` (shows only the selected floor), `Exploded` (smoothly separates floor slabs via a `0–100%` slider), and `Walk` (first-person walkthrough at `1.68 m` eye height).
  - **6 Calibrated Camera Presets:** `Front 3/4`, `Entrance`, `Aerial`, `Top Plan`, `A-Wing`, and `B-Wing`.
  - **Layer Visibility Toggles:** Independently show/hide `Site`, `Roof`, and `Walls / Windows`.
  - **Click-to-Pick Raycasting:** Tapping/clicking any visible floor slab selects that floor and syncs with the slide-over **Verified Floor Directory** drawer, linking directly to room details or 2D A\* routing.
  - **Keyboard & Touch Controls:**
    - `H` — Collapse/expand the bottom control dock
    - `W / A / S / D` or Arrow Keys + mouse drag (or on-screen touch D-pad) — Move & look in Walkthrough mode
    - `R` / `F` — Step up or down floors while in Walkthrough mode
    - `Esc` — Close the floor directory drawer

---

## 12. AI Assistant (ORBI) Details

**ORBI** is CampusVerse's campus-grounded AI assistant accessible from the desktop sidebar, Home page banner, and mobile floating trigger.

### Backend API Endpoints (`server.ts`)

- **`GET /api/health`** — Returns server health, whether `GEMINI_API_KEY` is configured, the active healthy Gemini model, and the current ordered fallback chain.
- **`POST /api/orbi`** — Accepts `{ message, history, language, userContext }`, grounds the prompt in VPPCOEVA's verified room list, unverified location disclosures, departments, floor summaries, circulation nodes, and sample events/notices, and returns:
  - Grounded natural-language reply in English, Marathi, or Hindi
  - Verified `suggestedLocationIds` (filtered strictly against `CAMPUS_LOCATIONS`)
  - Optional `suggestedRoute` validated and summarized via the real A\* `calculateCampusRoute()` engine

### Resilient Multi-Model Fallback Engine (`src/server/geminiFallback.ts`)

To prevent slow responses or single-model outages from breaking ORBI, the backend implements a dedicated fallback system:

- **Default Model Chain:** Starts with `gemini-4-hydrogen` and hedges/falls back to `gemini-3.5-flash-lite` (strictly filtering out deprecated, non-text, or blocked models).
- **Hedged Failover (7.5s):** If the primary model has not responded within `7,500 ms`, the next healthy fallback model is launched in parallel and whichever returns first wins while the slower request is cleanly cancelled via `AbortController`.
- **Hard Per-Attempt Timeout (22s) & Cooldown Tracking:** Models returning `429` (rate limit), `404` (unavailable), or timeouts are placed on temporary cooldown (`60s`–`5m`) while remembering the last healthy model.
- **Structured Output Recovery:** Requests structured JSON via `responseSchema`; if a model rejects schema parameters with a `400` config error, it automatically retries in plain text on the same model.
- **Dynamic Model Discovery:** If static candidates are exhausted, queries `ai.models.list()` (cached for 5 minutes) to discover and rank other active `generateContent`-capable Gemini models available to the configured API key.
- **Graceful Offline & Error Fallback (`src/services/orbiService.ts`):** When the user is offline, Simulate Offline Mode is enabled, or the server cannot reach Gemini, ORBI automatically answers locally using `runLocalOrbiAssistant()` backed by the verified directory, A\* route engine, department catalog, and FAQs.

---

## 13. Screenshots

> **Note:** Screenshots have not yet been committed to this repository. Replace the placeholders below with captured images (e.g., stored in `docs/screenshots/`) when publishing to GitHub.

| View | Preview Placeholder |
| :--- | :--- |
| **Home Dashboard & Universal Search** | `<!-- Placeholder: Add docs/screenshots/home-dashboard.png -->` *(Coming soon)* |
| **2D Architectural Blueprint & A\* Routing** | `<!-- Placeholder: Add docs/screenshots/navigate-2d-blueprint.png -->` *(Coming soon)* |
| **3D Campus Explorer (Cutaway / Exploded / Walkthrough)** | `<!-- Placeholder: Add docs/screenshots/campus-3d-explorer.png -->` *(Coming soon)* |
| **ORBI AI Campus Guide Drawer** | `<!-- Placeholder: Add docs/screenshots/orbi-ai-assistant.png -->` *(Coming soon)* |
| **Explore Directory & 12 Official Departments** | `<!-- Placeholder: Add docs/screenshots/explore-departments.png -->` *(Coming soon)* |
| **Dark Mode & Accessibility Controls** | `<!-- Placeholder: Add docs/screenshots/profile-accessibility.png -->` *(Coming soon)* |

---

## 14. Deployment Instructions

CampusVerse is ready for deployment on any Node.js 22+ hosting platform (such as Google Cloud Run, Render, Railway, Fly.io, or a VPS) that supports a build step and a Node start command.

### Build & Start Configuration

- **Build Command:** `npm run build`
  - Produces the production SPA bundle in `dist/`, copies `public/campus.glb` and `public/assets/` into `dist/`, and copies `src/assets/` if present.
- **Start Command:** `npm start` (executes `node server.ts` on Node.js 22+)
- **Required Runtime Environment Variables:**
  - `NODE_ENV=production`
  - `PORT=3000` (or the platform-injected `PORT` value)
  - `GEMINI_API_KEY=<your-secret-key>` *(optional — omit to run ORBI in Local Directory Mode only)*
  - `APP_URL=<your-deployed-service-url>` *(optional)*

### Verification After Deployment

1. Check `GET /api/health` to verify the server is running and inspect `geminiConfigured` and `fallbackChain`.
2. Check `GET /campus.glb` to confirm `200 OK` with `Content-Type: model/gltf-binary`.
3. Open **3D Campus** and **ORBI** in the deployed app to confirm both WebGL rendering and server-side AI routing.

---

## 15. Current Development Status

| Area | Status | Notes |
| :--- | :--- | :--- |
| **7-Floor 2D SVG Blueprints & A\* Wayfinding** | Implemented | 77 verified routable rooms, 167 nodes, 360 edges, step-free/lift modes, voice directions |
| **3D Architectural Viewer (`campus.glb`)** | Implemented | Pure Three.js, lazy-loaded, 5 view modes, 6 camera presets, floor picking, walkthrough |
| **ORBI AI Assistant + Multi-Model Fallback** | Implemented | Live Gemini via `/api/orbi` + automatic offline Local Directory Mode |
| **Explore Directory & 12 Department Emblems** | Implemented | 86 locations with explicit verification status labeling |
| **Trilingual UI (EN/MR/HI), Dark Mode & Accessibility** | Implemented | Text scaling, high contrast, reduced motion, offline simulation |
| **Local Offline-First Persistence** | Implemented | Stored in browser `localStorage` (`storageService.ts`) |
| **Events, Notices, Digital Pass, Helpdesk & Quest Leaderboard** | Prototype / Sample Data | Interactive client-side workflows using clearly labeled sample datasets & local storage |
| **User Accounts / Cloud Database / Live College ERP** | Not Implemented | Planned for future institutional integration |

---

## 16. Future Enhancements

The following capabilities are **not yet implemented** and represent planned next steps:

- **3D Room Pinpoints & Route Overlay:** Layer exact room labels and 3D A\* route paths directly inside the `campus.glb` floors once room-level 3D coordinates are mapped.
- **Institutional Backend & Database Integration:** Connect user profiles, saved places, event RSVPs, Campus Quest leaderboards, and Student Helpdesk tickets to a persistent backend database and VPPCOEVA's institutional ERP.
- **Authentication & Role-Based Portals:** Add institutional sign-in for students, faculty, and department administrators to publish verified notices, room updates, and timetables in real time.
- **Progressive Web App (PWA) & Service Worker Caching:** Add a Web App Manifest and service worker so the entire app shell and `campus.glb` can be installed and cached for full offline boot.
- **On-Site Verification Expansion:** Complete physical verification and mapping for the remaining 9 unverified campus-ground/external locations and the separate MPCOA Architecture building.
- **Indoor Positioning Aids:** Integrate QR-code landmark scan points near staircases, lifts, and lobbies to set the user's exact starting node in one scan.

---

## 17. Contributing Guidelines

Contributions that improve campus data accuracy, accessibility, wayfinding, or performance are welcome.

1. **Fork the repository** and create a feature branch (`git checkout -b feature/your-feature-name`).
2. **Verify architectural accuracy:** Do not invent room numbers, floor mappings, or timings. Mark unverified spaces with `verificationStatus: 'requires_verification'`.
3. **Preserve the 3D asset integrity:** Keep `public/campus.glb` geometry and materials unmodified unless intentionally releasing a verified architectural revision.
4. **Keep secrets out of Git:** Never commit `.env` files, API keys, or credentials.
5. **Run verification checks before opening a Pull Request:**
   ```bash
   npm run lint
   npm run build
   ```
6. **Submit a Pull Request** with a concise description of your changes and any screenshots of UI updates.

---

## 18. License

A formal project license has **not yet been specified** (no `LICENSE` file is currently present in this repository, and `package.json` is marked `"private": true`).

Please contact the repository owner before redistributing, modifying, or using this project outside its intended academic/evaluation context.
