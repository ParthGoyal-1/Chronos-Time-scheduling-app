# Chronos: Intelligent Deadline Failure Predictor & Scheduling Recovery Engine

> **A Server-Side AI Intelligence Suite designed to preemptively calculate, sandbox, and mitigate deadline scheduling bottlenecks.**

---

## 1. Project Overview

### High-Level Value Proposition & Elevator Pitch
**Chronos** is a cognitive timeline management platform that bridges the gap between passive deadline tracking and active productivity scheduling. By converting static checklists into dynamic, risk-modeled operational trees, Chronos preemptively assesses the likelihood of schedule failures. It provides students and professionals with self-correcting mechanisms, including **Acoustic Alarm Indicators, Sandbox Scenario Simulators, AI-Guided Task Decomposers, and Automated Negotiation Draft Writers**. Armed with Chronos, users transition from reactionary firefighting to defensive, optimized time block allocations.

### Core Problem Solved
Traditional productivity software relies on user-defined due dates and binary completion checkboxes. This introduces major cognitive gaps:
1. **Underestimation Bias (The Planning Fallacy):** Users consistently underestimate the hours required for complex academic and research tasks.
2. **Overlapping Deadlines (Cascade Collisions):** Multiple projects due in adjacent windows lead to sudden resource bottlenecks, pushing downstream deliverables past critical tolerance limits.
3. **Task Avoidance (Procrastination Loops):** Massive, monolithic milestones provoke task avoidance because they lack immediate, granular focus blocks.

Chronos resolves these vulnerabilities. It connects active deadlines to a **Server-Side Gemini AI Engine** to compute real-time failure probabilities (Risk Scores), flags hidden prerequisite dependencies, and suggests optimal, energy-aware focus periods.

---

### Architectural Overview & Visual System Design

The system implements a unified **Full-Stack (React SPA + Node.js Express)** architecture. All secure AI evaluations and scenario sandboxing logic run on the server side via the `@google/genai` SDK, ensuring API keys remain completely hidden from client browsers.

```
       +--------------------------------------------------------+
       |                  CLIENT / BROWSER                      |
       |  +------------------+           +-------------------+  |
       |  |  React Frontend  |           | Web Audio Context |  |
       |  |  (Tailwind UI)   |           | (Decay Tone Synth)|  |
       |  +--------+---------+           +---------^---------+  |
       +-----------|-------------------------------|------------+
                   |                               |
                   | REST API Requests             | Local Audio Playback
                   | (JSON Payloads)               |
                   v                               |
       +-----------|-------------------------------|------------+
       |           |      EXPRESS BACKEND SERVER   |            |
       |           v                               |            |
       |  +------------------+                     |            |
       |  |  API Controller  |                     |            |
       |  |   Endpoints      +---------------------+            |
       |  +--------+---------+                                  |
       |           |                                            |
       |           | Secure Server-Side Integration             |
       |           v                                            |
       |  +------------------+                                  |
       |  |  Gemini AI Core  | <--- env.GEMINI_API_KEY          |
       |  | (gemini-3.5-flash|                                  |
       |  +--------+---------+                                  |
       +-----------|--------------------------------------------+
                   |
                   | JSON Schema Restrictive Outputs
                   v
       +--------------------------------------------------------+
       |             GOOGLE GEMINI LLM SERVICE                  |
       +--------------------------------------------------------+
```

#### Detailed Chronos Core Lifecycle Loop

```
[ New Target Logged ] ──> [ Static Metadata Parsed ] ──> [ Server Audit Triggered ]
                                                                   │
                                                                   ▼
[ Interactive Sidebar] <── [ Dynamic Priorities & ] <── [ Secure Gemini Evaluation ]
[ Decomposed Tasks   ]     [ Risk Scores Updated  ]     [   (3.5-Flash model)      ]
```

---

### Repository Folder Directory Tree

The directory layout enforces clean modularity, segregating interface elements from types and backend controllers:

```
├── .env.example                  # Environment variable configuration template
├── .gitignore                    # Version control paths configuration
├── index.html                    # Web browser client entry template
├── metadata.json                 # Project descriptor and core platform permissions
├── package.json                  # Native dependency manifest and script workflows
├── server.ts                     # Full-Stack Express Server (AI Routing, Fallbacks, Proxies)
├── tsconfig.json                 # Compilation variables for TypeScript
├── vite.config.ts                # Build bundling configuration for React and ESM
├── src/
│   ├── main.tsx                  # Client application mount entry point
│   ├── index.css                 # Global styles and tailwind theme setup
│   ├── types.ts                  # Centralized TypeScript structures, types, and interfaces
│   ├── App.tsx                   # Master app orchestration (tabs, hooks, chimes, storage)
│   └── components/               # High-performance atomic UI interfaces
│       ├── AddDeadlineForm.tsx   # Entry panel for logging raw deadlines
│       ├── DeadlineRegistry.tsx  # Interactive sidebar mapping tasks by priority
│       ├── FailurePredictor.tsx  # Dynamic Risk Analytics panel & Procrastination tracker
│       ├── GuidelinesModal.tsx   # Accessible informational guide book
│       ├── Header.tsx            # Navigation header & Alarm audio testing chimes
│       ├── RecoveryPlanner.tsx   # Strategic crisis scheduling plan builder
│       ├── TaskDecomposer.tsx    # Step-by-step subtask AI splitter
│       ├── TaskDiagnosticCard.tsx# Comprehensive single-task control console
│       ├── ToastDeck.tsx         # Responsive bottom-right floating push alerts
│       ├── WhatIfSimulator.tsx   # Procrastination sandbox & shockwave simulator
│       └── WorkspaceSync.tsx     # Calendar APIs, device tracking, and mock sync portals
```

---

## 2. Technical Features & Specifications

### 1. Multi-Factor Failure Predictor & Dynamic Priority Engine
- **Explanation:** Evaluates remaining duration buffers, estimation intensities, importance rankings, and historical energy trends.
- **Explainable Risk Contributors:** Breaks down every calculated risk percentage into exactly 4 distinct drivers (e.g., overlapping timelines, procrastination metrics, limited focus windows).
- **Reality Checks:** Validates estimated execution hours against historical averages for specific task categories, preventing users from attempting to finish 15-hour research assignments in a compressed 2-hour window.

### 2. Sandbox Scenario "What-If" Simulator
- **Interactive Modeling:** Allows users to simulate specific future actions (such as postponing work by 24 hours, skipping reading sessions, or starting early).
- **Shockwave Cascades:** Automatically traces the downstream chain reaction (cascade) that a single delay inflicts upon other scheduled tasks, visually representing timeline disruption.

### 3. Focus Block Decomposer
- **Granular Decomposition:** Breaks down abstract objectives into 4 to 6 operational steps.
- **Automatic Timing:** Server-side logic dynamically assigns concrete incremental clock ranges (e.g., "9:00 AM - 9:30 AM") punctuated by 5-minute cognitive rest buffers.

### 4. Diplomatic Negotiation Writer
- **Professional Templates:** Drafts context-aware, highly diplomatic emails requesting extensions from course instructors or project managers.
- **Proactive Structuring:** Focuses on proposing active solutions and milestones rather than simple excuses, maximizing request success.

---

### Tech Stack Inventory

| Component / Layer | Technology / Tool | Version | Description |
| :--- | :--- | :--- | :--- |
| **Language** | TypeScript | `^5.0.0` | Comprehensive type-safety, interface alignment, and autocomplete protection. |
| **Frontend UI** | React | `^18.2.0` | High-efficiency reactive component rendering. |
| **Styling** | Tailwind CSS | `^4.0.0` | Modern, responsive grid systems and custom-engineered spacing. |
| **App Routing & State** | React State & Hooks | Native | Memoized derived states using `useMemo` and `useCallback` to minimize reflicker. |
| **Sensory Alarms** | Web Audio API | Native | Synthesizes custom decay tones directly in client-side audio oscillators. |
| **Mock Calendar Sync** | Geolocation & Storage | Native | Tracks location-aware parameters to dynamically calculate focus constraints. |
| **Backend Framework** | Node.js Express | `^4.19.0` | Light-footprint routing proxy with built-in asset server. |
| **AI Processing** | Google Gen AI SDK | `@google/genai` | Native server-side integration for Gemini 3.5 Flash queries. |
| **Development Server** | Vite | `^5.0.0` | Rapid modular ESM bundle loading. |

---

### Performance Characteristics, Caching, & Security Protocols

1. **State Memory Optimization & Memoization:** 
   To prevent expensive recalculation steps during render passes, arrays of task variables are heavily optimized using React's `useMemo` hooks. Sorting operations, risk categories, and capacity overcommit percentages are recalculated only when their dependent dependencies mutate.
2. **Exponential Decay Audio Smoothing:**
   Client chime alerts utilize the browser's native `AudioContext` framework. To avoid speaker popping or audible audio clipping, the gain output node employs an exponential decay ramp sequence:
   ```typescript
   gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
   gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
   ```
3. **Secure API Isolation:**
   All third-party SDK connections and Google Gemini requests are restricted exclusively to `/api/*` server routes. No client-side code possesses access to sensitive key configurations.
4. **Resilient Local Fallback Layer:**
   If no valid `GEMINI_API_KEY` is present in the environmental configs, the server seamlessly switches to deterministic local heuristic algorithms. This guarantees zero workflow disruption while preserving identical interface behaviors.

---

### Edge Cases Handled

- **Planning Fallacy Prevention:** Underestimated project hour logs trigger severe "Reality Check" warnings, recommending that users expand estimates.
- **Expired Deadlines:** Completed timestamps that exceed deadlines are labeled as "Missed", which automatically feeds into the procrastination statistics.
- **Invalid Server Responses:** A robust, multi-tier JSON parser extracts, sanitizes, and repairs conversational or markdown-wrapped strings returned from the AI, handling malformed response exceptions gracefully.

---

## 3. End-User Guide Book (Manual)

### Target Audience Personas

#### 1. "The Procrastinating Overachiever" (e.g., Julian, Computer Science Student)
* **Goal:** Maintain a high GPA while juggling open-source projects.
* **Pain Point:** Frequently underestimates coding project complexity, leading to all-night debugging sessions.
* **Chronos Application:** Relies on the **Task Decomposer** to divide monolithic coding assignments into daily 30-minute focus sessions.

#### 2. "The Cascade Victim" (e.g., Sarah, Dual-Major Undergraduate)
* **Goal:** Coordinate heavy writing workloads alongside lab assignments.
* **Pain Point:** A single delayed essay compromises presentation practice schedules, triggering a failure loop.
* **Chronos Application:** Leverages the **What-If Simulator** to visualize shockwave timelines, and triggers **Negotiation Draft Writer** proactively when overlaps are predicted.

---

### Quick-Start Guide

#### Prerequisites
- Node.js runtime environment (version 18+ recommended)
- A web browser supporting the Web Audio API (Chrome, Safari, Firefox, Edge)

#### Local Installation Steps

1. **Clone or Extract the Repository:**
   Ensure you are in the project's root folder directory.

2. **Configure Environment Variables:**
   Create a `.env` file in the root directory by copying the example template:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your custom credentials:
   ```env
   GEMINI_API_KEY="AIzaSyYourActualKeyFromGoogleAIStudio"
   APP_URL="http://localhost:3000"
   ```

3. **Install Core Dependencies:**
   Run the package manager install command to populate `node_modules`:
   ```bash
   npm install
   ```

4. **Boot the Development Server:**
   Execute the development workflow:
   ```bash
   npm run dev
   ```
   *Note: This command boots the dual Express + Vite pipeline on port 3000.*

5. **Verify Compiles and Linters:**
   Ensure zero errors are present in your local build tree:
   ```bash
   npm run lint
   ```

---

### Advanced Operations Manual

#### Walking Through Key Features
1. **Adding a Deadline:**
   - Go to the **Chronos Registry Console**.
   - Input your task title, description, and target deadline date.
   - Choose a baseline importance level and category, then submit.
2. **Analyzing the Workload:**
   - Click the **Run Workload Audit** button in the navigation header.
   - The system queries the Express API, generating a personalized risk breakdown for each item.
3. **Decomposing Monoliths:**
   - Select a task and navigate to the **Focus Splitter** tab.
   - Click **Trigger Decomposition** to let Gemini split the task into concrete, timed segments.
4. **Simulating Choices:**
   - In the **What-If Sandbox** tab, enter a delay idea or select a preset delay scenario.
   - Review the calculated *Delta Risk Change* and inspect the *Deadline Shockwave* timeline.
5. **Requesting a Buffer Extension:**
   - Open the **Negotiation Recovery** panel.
   - Enter your coordinator's name and select a reason for the extension request.
   - Click **Generate Recovery Letter** to draft a diplomatic request and copy it directly to your clipboard.

#### Code Snippet: Interdependency Conflict Resolver
Here is how Chronos models task dependencies dynamically on the server:

```typescript
// Dynamic priority calculation logic
const timeDiff = new Date(task.deadline).getTime() - Date.now();
const daysRemaining = Math.max(0.1, timeDiff / (1000 * 60 * 60 * 24));
const hoursRequired = task.estimatedHours - task.actualHoursSpent;

// Standard deterministic fallback score
let baseRisk = (hoursRequired / (daysRemaining * 8)) * 100;
if (task.importance === "critical") baseRisk += 15;
if (daysRemaining < 1 && !task.isCompleted) baseRisk += 40;

const riskScore = Math.min(98, Math.max(5, Math.round(baseRisk)));
```

---

### Troubleshooting FAQ

#### Q1: "Build Error: Vite not found"
* **Cause:** The project dependencies are not fully initialized.
* **Fix:** Run `npm install` in the workspace root directory and retry booting the server.

#### Q2: "The sound chimes do not play when triggering notifications"
* **Cause:** Modern browsers block audio context initialization until the user interacts with the page.
* **Fix:** Ensure you have clicked somewhere on the page interface, or clicked the **Test Chime** button in the header, which re-activates browser audio context states.

#### Q3: "I'm seeing 'Baseline Calibrated' status indicator on every task run"
* **Cause:** This means the Express server cannot find a valid `GEMINI_API_KEY` environment variable, or the user limits are running on heuristic fallback modes.
* **Fix:** Double-check that your `.env` contains your key, that it is correctly named `GEMINI_API_KEY`, and that you have restarted the dev server since saving.

---

*This document is maintained by the principal engineering team of the Chronos scheduling platform.*
