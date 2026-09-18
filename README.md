<div align="center">

<img src="./public/helix-logo.svg" alt="Helix Banner" width="100%" />

<br />
<br />

[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack-Start-000000?style=for-the-badge&logo=tanstack&logoColor=FF4154)](https://tanstack.com/start)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![xAI Grok](https://img.shields.io/badge/xAI-Grok_4.5-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.ai/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](#license)

<br />

### *"Brief the swarm. It runs the company motion."*

**Helix** is a next-generation **Autonomous Workflow Orchestrator (AI Agent Swarm Platform)** designed for startups and lean teams that need to operate like larger organizations.

[Explore Roster](#-the-standing-roster) • [Next-Gen Capabilities](#-next-gen-angles) • [Quickstart](#-quickstart) • [Architecture](#-architecture)

---

</div>

## ? The Paradigm Shift: Copilot $\rightarrow$ Autonomous Operator

Most AI tools act as **copilots**—waiting for prompt after prompt, offering passive suggestions, and demanding human babysitting for every sub-task.

**Helix is an Autonomous Operator.** You define a business goal in plain English, and a coordinated swarm of specialized agents constructs the plan, budgets the purse, executes steps with live tool calls, halts for you only at critical decision checkpoints, and self-heals errors in flight.

> *"Launch a product campaign across email, social, and ads while staying under budget and brand guidelines."*

---

## ?? Next-Gen Angles

| Feature | How Helix Operates |
| :--- | :--- |
| ?? **Multi-Agent Collaboration** | Autonomous hand-offs across 11 disciplines—from market intelligence and financial sizing to narrative copy and paid media. |
| ??? **Human-in-the-Loop Checkpoints** | The swarm automatically pauses at critical gates (e.g. approving budget splits or reviewing launch copy). Operators can approve, redirect, or alter trajectory in real time. |
| ? **Live Tool Execution** | Agents invoke real-world tooling (`browser.search`, `code.exec`, `email.compose`, `ads.preview`, `social.schedule`) with visible parameter streams. |
| ?? **Self-Healing Workflows** | Ops agents (`Arden`) detect execution failures, reroute tasks, and clear alert states automatically without blocking the pipeline. |
| ?? **Predictive Risk Alerts** | Risk monitors (`Kite`) identify churn threats, budget burn breaches, and voice violations before they manifest. |
| ?? **Policy Guards & Brand Defense** | Real-time budget caps, brand voice enforcement (`Ives`), and custom risk tolerances (`tight`, `balanced`, `open`). |

---

## ?? The Standing Roster

Helix maintains an 11-operator standing roster. The planner selects and sequences an optimal operational squad for each brief:

| Operator | Role | Specialty | Core Responsibility |
| :--- | :---: | :--- | :--- |
| **Mira** | `planner` | Campaign Architecture | Deconstructs briefs into sequenced operations with assigned owners. |
| **Cass** | `researcher` | Market Intelligence | Pulls web signal, rival pricing, and ICP behavior into actionable decisions. |
| **Holt** | `writer` | Narrative Systems | Authors the core narrative spine that all marketing channels inherit. |
| **Nia** | `email` | Lifecycle Sequences | Manages cadences, email copy, trigger events, and inbound reply paths. |
| **Reed** | `social` | Public Channels | Coordinates multi-channel social distribution while preserving brand voice. |
| **Vale** | `ads` | Paid Acquisition | Allocates ad spend where unit economics and CAC thresholds hold true. |
| **Quin** | `analyst` | Measurement & Sizing | Quantifies market addressability, conversion bands, and financial return. |
| **Sol** | `budget` | Capital Allocation | Protects the purse, ringfences heal reserves, and halts unprofitable spend. |
| **Ives** | `brand` | Voice & Guardrails | Enforces tone, eliminates forbidden claims, and validates compliance. |
| **Kite** | `risk` | Predictive Risk | Flags potential bottlenecks, compliance hazards, and execution risks early. |
| **Arden** | `ops` | Self-Healing Ops | Dynamically reroutes failed steps and heals pipeline disruptions. |

---

## ?? Visual Showcase

<div align="center">
  <img src="./screenshots/mission-board.png" alt="Mission Control & Swarm Map" width="85%" />
  <p><em>Real-Time Mission Control: Swarm Orbital Map, Execution Stepper, and Predictive Risk Gauges</em></p>
</div>

<br />

<div align="center">
  <img src="./screenshots/checkpoint.png" alt="Human-in-the-Loop Checkpoint Modal" width="65%" />
  <p><em>Human-in-the-Loop Gate: Operators can select decision options or supply dynamic natural language redirects</em></p>
</div>

---

## ??? Architecture & Tech Stack

```
Helix/
+-- src/
¦   +-- components/
¦   ¦   +-- helix/          # Swarm map, timeline stepper, checkpoint dialog, logs, composer
¦   ¦   +-- layout/         # App shell, responsive navigation, brand headers
¦   ¦   +-- ui/             # Radix primitives & Tailwind v4 components
¦   +-- lib/
¦   ¦   +-- helix/          # State machine (Zustand), xAI Grok planner, fallbacks, roster
¦   ¦   +-- auth/ & db.ts   # Better Auth & Postgres (Neon / PGLite WASM fallback)
¦   +-- routes/             # TanStack Start file-based routing (/, /missions, /roster, /guards)
+-- scripts/                # Build wrappers, health guards, and automated test runners
+-- public/                 # Static branding, SVG vectors, and manifest configuration
```

* **Frontend**: [React 19](https://react.dev/) + [TanStack Start](https://tanstack.com/start) + [Tailwind CSS v4](https://tailwindcss.com/)
* **State Machine**: [Zustand](https://zustand-demo.pmnd.rs/) with reactive local persistence
* **Components**: [Radix UI](https://www.radix-ui.com/) + [Lucide Icons](https://lucide.dev/) + [Sonner](https://sonner.emilkowal.ski/)
* **AI Engine**: [xAI Grok 4.5 API](https://x.ai/) with deterministic domain fallbacks
* **Database & Auth (Opt-in)**: [Neon Postgres](https://neon.tech/) with [PGLite](https://pglite.dev/) WASM fallback & [Better Auth](https://better-auth.com/)

---

## ?? Quickstart

### 1. Clone & Install
```bash
git clone https://github.com/MOHAMED-EL-HADDIOUI/Helix.git
cd Helix
npm install
```

### 2. Configure Environment (Optional)
To enable live AI generation with xAI Grok, set your API key in your environment:
```bash
# Optional: Set in terminal or deployment environment
export XAI_API_KEY="your-xai-api-key"
```
*(If omitted, Helix seamlessly uses its built-in deterministic planning engine with full autonomy).*

### 3. Launch the Development Server
```bash
npm run dev
```
Navigate to **`http://localhost:8080`** in your browser.

### 4. Verification & Build Commands
```bash
# Typecheck
npm run typecheck

# Automated tests
npm test

# Production build
npm run build
```

---

## ?? License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with autonomy by <a href="https://github.com/MOHAMED-EL-HADDIOUI">EL HADDIOUI MOHAMED</a></sub>
</div>
