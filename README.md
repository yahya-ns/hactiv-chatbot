# Aether - Personal Productivity AI Assistant

Aether is a premium, client-side-only productivity chat companion integrated directly with Google AI Studio (Gemini) APIs. Built using clean, semantic **HTML5**, **Vanilla CSS**, and **Vanilla JS**, Aether delivers a high-fidelity visual experience with zero server overhead or third-party tracking.

## ✦ Features

- **Obsidian Dark Aesthetic:** Dynamic glassmorphic panels, glowing neon gradients, responsive layouts, and fluid hover animations.
- **Google AI Studio Integration:** Easily switch between supported model APIs directly from the sidebar:
  - `Gemini 3.5 Flash` (default, high speed & agentic reasoning)
  - `Gemini 3.1 Pro (Preview)` (advanced reasoning & coding)
  - `Gemini 3.1 Flash-Lite` (lightweight & high volume)
- **Active Task Planner:** Break down goals, track items, filter list states (All / Active / Completed), and monitor tasks dynamically via an interactive badge.
- **Autosaving Scratchpad:** Jot down quick ideas, plans, or draft emails with debounced local storage persistence.
- **Security-First Execution:** 100% serverless, local session key storage, and custom secure DOM compilation to fully prevent XSS (no `innerHTML` usage).

---

## 📸 Screenshots

### 1. Initialization Dialog
Upon loading the app for the first time, users are prompted to insert their Google AI Studio API key. The key is stored safely in temporary session memory.
![Aether Welcome Dialog](screenshots/welcome_dialog.jpeg)

### 2. Assistant Chat View
Chat interface with pre-built quick prompt templates, real-time message streams, and selectable Gemini models.
![Aether Assistant Chat](screenshots/chat_view.jpeg)

### 3. Task Planner View
A task planning area allowing users to add, filter, check off, and delete daily priorities.
![Aether Task Planner](screenshots/task_planner.png)

### 4. Scratchpad notes
An auto-saving notepad workspace that records developer ideas or general drafts.
![Aether Scratchpad](screenshots/scratchpad.png)

---

## 🚀 Getting Started

### 1. Prerequisites
You need a Google AI Studio API Key. You can get one for free at [Google AI Studio](https://aistudio.google.com/).

### 2. Running Locally
Because Aether is a pure frontend application, you can run it using any simple local web server.

Using `Node.js` and `npx`:
```bash
npx http-server -p 8080 -a 127.0.0.1
```

Once running, navigate to `http://127.0.0.1:8080` in your web browser.

---

## 🔒 Security & Privacy

- **API Keys:** Your Google AI Studio API Key is stored only in memory (`state.apiKey`) or optionally temporarily in browser session storage (`sessionStorage`). It is never sent to any server other than the official Google Gemini API endpoint (`https://generativelanguage.googleapis.com`).
- **No `innerHTML` usage:** To protect against code-injection and malicious scripts, Aether uses a custom-made Markdown parser that builds DOM elements dynamically using `document.createElement`, `textContent`, and safe DOM tree insertion.
