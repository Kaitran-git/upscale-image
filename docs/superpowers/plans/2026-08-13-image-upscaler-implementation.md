# Image Upscaler Web Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modern, privacy-first, client-side web application for upscaling images with AI neural super-resolution and high-precision classical resampling (Lanczos-3 / Bicubic) with split comparison slider, image filters, batch processing, and multi-format export.

**Architecture:** Vite + React single-page app utilizing dedicated Web Workers for off-main-thread Lanczos-3 resampling & filter computation, and WebGL-accelerated TensorFlow.js for neural super-resolution with tile-based memory management.

**Tech Stack:** React 19, Vite, Tailwind/Vanilla Dark Glassmorphism CSS, Lucide Icons, TensorFlow.js / UpscalerJS, JSZip, Vitest.

**Spec:** [`docs/superpowers/specs/2026-08-13-image-upscaler-design.md`](file:///Users/kaitran/Desktop/newapp/upscale%20image/docs/superpowers/specs/2026-08-13-image-upscaler-design.md)

## Global Constraints

- Must run 100% in-browser without external server dependencies.
- Dark Glassmorphism aesthetic with vibrant gradients, custom UI controls, and responsive layout.
- Web Worker image processing must run off the main UI thread.
- All tasks must include unit or component tests verified via Vitest.

---

### Task 1: Scaffold Vite + React Project & Core Dependencies

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/main.jsx`
- Create: `src/App.jsx`
- Create: `src/test/setup.js`
- Create: `src/test/App.test.jsx`

**Interfaces:**
- Consumes: N/A
- Produces: Runnable Vite React project with Vitest setup.

- [ ] **Step 1: Create `package.json` with dependencies**

```json
{
  "name": "upscale-image-app",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "lucide-react": "^0.453.0",
    "jszip": "^3.10.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "jsdom": "^25.0.1",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

- [ ] **Step 2: Create `vite.config.js`**

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js'
  }
});
```

- [ ] **Step 3: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Image Upscaler - Ultra High-Resolution Resampler</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Create `src/test/setup.js`**

```javascript
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
```

- [ ] **Step 5: Create basic `src/main.jsx` and `src/App.jsx`**

```jsx
// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

```jsx
// src/App.jsx
import React from 'react';

export default function App() {
  return (
    <div className="app-container">
      <h1>AI Image Upscaler</h1>
    </div>
  );
}
```

- [ ] **Step 6: Run npm install & run test**

Run: `npm install && npm test`  
Expected: PASS

- [ ] **Step 7: Commit Task 1**

```bash
git add package.json vite.config.js index.html src/
git commit -m "scaffold Vite + React project structure and testing dependencies"
```

---

### Task 2: Design System & Dark Glassmorphism CSS Foundations

**Files:**
- Create: `src/index.css`
- Modify: `src/App.jsx`
- Test: `src/test/App.test.jsx`

**Interfaces:**
- Consumes: Global CSS tokens and variables
- Produces: Styling rules for glassmorphism panels, range inputs, buttons, sliders, and dark theme palette.

- [ ] **Step 1: Create `src/index.css` with dark glassmorphism variables & components**

```css
:root {
  --bg-dark: #0a0c16;
  --bg-card: rgba(22, 27, 46, 0.7);
  --bg-card-hover: rgba(30, 37, 62, 0.85);
  --border-glass: rgba(255, 255, 255, 0.1);
  --accent-purple: #8b5cf6;
  --accent-cyan: #06b6d4;
  --accent-gradient: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%);
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --radius-lg: 16px;
  --radius-md: 10px;
  --font-main: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-dark);
  background-image: 
    radial-gradient(at 0% 0%, rgba(139, 92, 246, 0.15) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(6, 182, 212, 0.15) 0px, transparent 50%);
  color: var(--text-primary);
  font-family: var(--font-main);
  min-height: 100vh;
  overflow-x: hidden;
}

.glass-card {
  background: var(--bg-card);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--border-glass);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

.btn-primary {
  background: var(--accent-gradient);
  color: #ffffff;
  font-weight: 600;
  border: none;
  padding: 10px 20px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(139, 92, 246, 0.4);
}
```

- [ ] **Step 2: Update `src/App.jsx` to render glass container layout**

- [ ] **Step 3: Run `npm test` to verify build**

- [ ] **Step 4: Commit Task 2**

```bash
git add src/index.css src/App.jsx
git commit -m "style: add dark glassmorphism design system & CSS tokens"
```

---

### Task 3: Image Utility & Filter Functions

**Files:**
- Create: `src/utils/fileHelpers.js`
- Create: `src/utils/imageFilters.js`
- Create: `src/test/fileHelpers.test.js`
- Create: `src/test/imageFilters.test.js`

**Interfaces:**
- Consumes: Browser File objects, ImageData arrays
- Produces: `readImageFile(file)`, `formatFileSize(bytes)`, `applyUnsharpMask(imageData, strength)`, `applyDenoise(imageData, amount)`

- [ ] **Step 1: Write tests for `fileHelpers.js` in `src/test/fileHelpers.test.js`**

```javascript
import { describe, it, expect } from 'vitest';
import { formatFileSize } from '../utils/fileHelpers';

describe('formatFileSize', () => {
  it('formats bytes correctly', () => {
    expect(formatFileSize(500)).toBe('500 B');
    expect(formatFileSize(1024)).toBe('1.0 KB');
    expect(formatFileSize(1572864)).toBe('1.5 MB');
  });
});
```

- [ ] **Step 2: Write tests for `imageFilters.js` in `src/test/imageFilters.test.js`**

- [ ] **Step 3: Implement `src/utils/fileHelpers.js` and `src/utils/imageFilters.js`**

- [ ] **Step 4: Run tests to verify all pass**

Run: `npm test`  
Expected: PASS

- [ ] **Step 5: Commit Task 3**

```bash
git add src/utils/ src/test/
git commit -m "feat: add image helper utilities and filter functions with unit tests"
```

---

### Task 4: Implement Lanczos-3 & Resampling Web Worker

**Files:**
- Create: `src/workers/imageWorker.js`
- Create: `src/services/canvasUpscaler.js`
- Create: `src/test/canvasUpscaler.test.js`

**Interfaces:**
- Consumes: ImageData, scaleFactor (2x, 4x), algorithm ('lanczos3' | 'bicubic')
- Produces: Resampled ImageData off-main-thread

- [ ] **Step 1: Implement `src/workers/imageWorker.js`**

Includes Lanczos-3 kernel formula:
$$L(x) = \begin{cases} \text{sinc}(x) \cdot \text{sinc}(x/3) & \text{if } |x| < 3 \\ 0 & \text{otherwise} \end{cases}$$

- [ ] **Step 2: Implement `src/services/canvasUpscaler.js` worker wrapper**

- [ ] **Step 3: Create tests for `canvasUpscaler.js`**

- [ ] **Step 4: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 5: Commit Task 4**

```bash
git add src/workers/ src/services/ src/test/
git commit -m "feat: implement off-thread Lanczos-3 & bicubic resampling Web Worker"
```

---

### Task 5: AI Super-Resolution Engine with Dynamic Tiling

**Files:**
- Create: `src/services/aiUpscaler.js`
- Create: `src/test/aiUpscaler.test.js`

**Interfaces:**
- Consumes: HTMLImageElement / ImageData, scaleFactor (2x, 4x)
- Produces: Upscaled ImageData array with WebGL acceleration and 256x256 tile decomposition

- [ ] **Step 1: Write test for `aiUpscaler.js` fallback & tiling math**

- [ ] **Step 2: Implement `src/services/aiUpscaler.js`**

- [ ] **Step 3: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 4: Commit Task 5**

```bash
git add src/services/aiUpscaler.js src/test/aiUpscaler.test.js
git commit -m "feat: implement AI Super-Resolution engine with dynamic tiling strategy"
```

---

### Task 6: Interactive Before/After Split Comparison Component

**Files:**
- Create: `src/components/ComparisonSlider.jsx`
- Create: `src/components/ImageInspector.jsx`
- Create: `src/test/ComparisonSlider.test.jsx`

**Interfaces:**
- Consumes: `originalImageSrc`, `upscaledCanvasRef`, `zoomLevel`, `panPosition`
- Produces: Draggable vertical split slider, mouse wheel zoom, pan drag canvas container.

- [ ] **Step 1: Write test for `ComparisonSlider` component**

- [ ] **Step 2: Implement `ComparisonSlider.jsx` and `ImageInspector.jsx`**

- [ ] **Step 3: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 4: Commit Task 6**

```bash
git add src/components/ComparisonSlider.jsx src/components/ImageInspector.jsx src/test/
git commit -m "feat: create interactive before/after split comparison slider with zoom & pan"
```

---

### Task 7: Controls Panel & Preset Management

**Files:**
- Create: `src/components/ControlsPanel.jsx`
- Create: `src/test/ControlsPanel.test.jsx`

**Interfaces:**
- Consumes: Current settings object (`scaleFactor`, `engine`, `sharpen`, `denoise`, `brightness`, `contrast`)
- Produces: UI control triggers for updating upscaling parameters in real-time.

- [ ] **Step 1: Implement `ControlsPanel.jsx` with custom glassmorphism inputs**

- [ ] **Step 2: Write test for settings change callbacks**

- [ ] **Step 3: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 4: Commit Task 7**

```bash
git add src/components/ControlsPanel.jsx src/test/
git commit -m "feat: add controls panel for upscale factor, engine selection, and filters"
```

---

### Task 8: File Upload DropZone, Clipboard Paste & Sample Image Selector

**Files:**
- Create: `src/components/DropZone.jsx`
- Create: `public/samples/photo-sample.jpg`
- Create: `public/samples/art-sample.jpg`
- Create: `src/test/DropZone.test.jsx`

**Interfaces:**
- Consumes: Drag events, file inputs, paste events
- Produces: Selected `File` or sample image loaded into application state.

- [ ] **Step 1: Implement `DropZone.jsx` with drag/drop, paste listener, and sample images**

- [ ] **Step 2: Add sample images into `public/samples/`**

- [ ] **Step 3: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 4: Commit Task 8**

```bash
git add src/components/DropZone.jsx public/samples/ src/test/
git commit -m "feat: add file dropzone, clipboard paste listener, and sample test images"
```

---

### Task 9: Batch Queue Manager & Export Modal

**Files:**
- Create: `src/components/BatchQueue.jsx`
- Create: `src/components/ExportModal.jsx`
- Create: `src/test/BatchQueue.test.jsx`
- Create: `src/test/ExportModal.test.jsx`

**Interfaces:**
- Consumes: Array of queued images, active image ID, export parameters
- Produces: Multi-image thumbnail list, progress indicators, multi-format export (PNG/WebP/JPG), JSZip download.

- [ ] **Step 1: Implement `BatchQueue.jsx`**

- [ ] **Step 2: Implement `ExportModal.jsx` with JSZip bulk download**

- [ ] **Step 3: Run tests**

Run: `npm test`  
Expected: PASS

- [ ] **Step 4: Commit Task 9**

```bash
git add src/components/BatchQueue.jsx src/components/ExportModal.jsx src/test/
git commit -m "feat: implement batch queue gallery and multi-format export modal with ZIP support"
```

---

### Task 10: Header, App Shell Integration & Verification

**Files:**
- Create: `src/components/Header.jsx`
- Modify: `src/App.jsx`
- Test: `src/test/AppIntegration.test.jsx`

**Interfaces:**
- Consumes: All UI components and upscaling services
- Produces: Complete, operational Image Upscaler Web Application.

- [ ] **Step 1: Create `Header.jsx` with status badge, clear button, theme header**

- [ ] **Step 2: Assemble full application in `src/App.jsx`**

- [ ] **Step 3: Write comprehensive integration test in `src/test/AppIntegration.test.jsx`**

- [ ] **Step 4: Run full test suite and build verification**

Run: `npm test && npm run build`  
Expected: PASS with 0 build errors.

- [ ] **Step 5: Commit Task 10**

```bash
git add src/ src/test/
git commit -m "feat: complete App shell integration, header status bar, and end-to-end verification"
```
