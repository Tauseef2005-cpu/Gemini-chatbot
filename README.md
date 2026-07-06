# Antigravity AI - Premium Offline Assistant

A production-ready, beautiful, and completely offline AI Assistant inspired by the design aesthetics of VisionOS, ChatGPT, Apple Intelligence, Arc Browser, and Nothing OS. Runs 100% locally with zero cloud dependencies or telemetry tracking.

## Features

- **Liquid Glass UI**: Stunning visual architecture with glassmorphic cards, active 3D particle depth background built with Three.js, and hover tilts and magnetic buttons animated via GSAP.
- **Local AI Integrations**: Connects to Ollama, LM Studio, and llama.cpp. Detects running providers automatically.
- **Offline Simulation Mode**: Features realistic word-by-word streaming mock responses when no local models are running.
- **Built-in System Diagnostics**: Live CPU, GPU, and RAM dials showing resources usage.
- **Local SQLite Database**: Stores persistent chat histories, bookmarks, and configurations.
- **Local Plugins API**: Sandboxed Javascript modules that can be activated from the plugin store.
- **Vision & OCR**: Upload image receipts, invoices, or screenshots to extract text directly into prompt logs.
- **Voice Capabilities**: Interactive voice dictation using speech recognition and local text-to-speech reading.
- **Offline Toolbox**: Custom UUID generator, base64 encoder, secure password builder, QR generator, hashing converter, and scratchpad notepad.

---

## Folder Structure

```text
project/
  frontend/
    index.html
    css/            # Custom design tokens, glass overlays, sidebar, chat views
    js/             # App orchestrators, routing, history index, settings, shortcuts
    components/     # Modular JS elements (Sidebar, LoadingOrb, Header, Footer)
    three/          # WebGL Scene camera, particles drift, lighting parameters
  backend/
    server.js       # Express main runner
    database/       # SQLite database initialization
    ai/             # Provider connectors (Ollama, LM Studio, llama.cpp)
    services/       # AI orchestrator router, plugin loaders
    routes/         # Endpoint mappings (chats, settings, tools, models, plugins)
  storage/          # SQLite database logs and OCR file uploads
  plugins/          # Local plugin script files
  package.json
```

---

## Installation & Setup

Ensure you have **Node.js** (v18+) installed on your machine.

1. **Clone or copy the directory** to your local workspace:
   ```bash
   cd project
   ```

2. **Install npm dependencies**:
   ```bash
   npm install
   ```

3. **Start the application**:
   ```bash
   npm start
   ```

4. **Access the interface**:
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Keyboard Shortcuts

- `Ctrl + N`: Start a new conversation session
- `Ctrl + \`: Collapse or expand the sidebar panel
- `Ctrl + ,`: Open the Settings panel overlay
- `Escape`: Close settings overlay or dialog modals
