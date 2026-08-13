# Image Upscaler Web Application - Technical Design Document

**Date**: 2026-08-13  
**Status**: Approved  
**Architecture**: Vite + React + Web Worker & UpscalerJS / TensorFlow.js Canvas Engine  

---

## 1. Overview & Objectives

The goal is to build a modern, privacy-first, client-side web application for upscaling images with AI neural super-resolution and high-precision classical resampling (Lanczos-3 / Bicubic). The application runs 100% in the user's web browser, requiring no server backend or external API calls, ensuring data privacy, zero latency, and zero hosting costs.

---

## 2. Technical Stack

- **Frontend Framework**: React 18 / 19 with Vite
- **Styling**: Modern CSS System with Glassmorphism, CSS Variables, Flexbox/Grid, and responsive layout
- **AI Upscaling Engine**: UpscalerJS / `@tensorflow/tfjs` (WebGL backend) with 2x and 4x neural super-resolution models
- **Classical Resampling Engine**: Dedicated Web Worker (`imageWorker.js`) executing Lanczos-3 (3-lobe Sinc windowed filter) and Bicubic interpolation off the main UI thread
- **Image Filters**: Unsharp Masking for crisp edge sharpening, Bilateral/Gaussian denoise filter, Brightness & Contrast adjustment
- **Utilities**: `jszip` for batch export ZIP files, `canvas-to-blob` helpers

---

## 3. System Architecture & Directory Structure

```
upscale image/
├── index.html
├── package.json
├── vite.config.js
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-08-13-image-upscaler-design.md
├── public/
│   └── samples/                  # Pre-loaded sample test images (photo, art, text)
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css                 # Dark Glassmorphism CSS design system
│   ├── components/
│   │   ├── Header.jsx            # Top navbar, engine status, theme toggle
│   │   ├── DropZone.jsx          # File dropzone, clipboard paste, sample picker
│   │   ├── ComparisonSlider.jsx  # Interactive split before/after slider with zoom & pan
│   │   ├── ControlsPanel.jsx     # Scale factor, algorithm picker, filter sliders
│   │   ├── BatchQueue.jsx        # Gallery of batch images with progress indicators
│   │   ├── ImageInspector.jsx    # Image dimensions, pixel count, aspect ratio, filesize
│   │   └── ExportModal.jsx       # Format picker (PNG/WebP/JPG), quality slider, ZIP download
│   ├── workers/
│   │   └── imageWorker.js        # Dedicated worker for Lanczos-3 & filter computation
│   ├── services/
│   │   ├── aiUpscaler.js         # TensorFlow.js / UpscalerJS wrapper with tiling logic
│   │   └── canvasUpscaler.js     # High performance canvas resampler
│   └── utils/
│       ├── fileHelpers.js        # File reader, size formatter, canvas blob helpers
│       └── imageFilters.js       # Unsharp mask, denoise, brightness/contrast
```

---

## 4. Detailed Component & Module Specifications

### 4.1 Upscaling Engines

1. **AI Super-Resolution Engine (`services/aiUpscaler.js`)**:
   - Uses WebGL accelerated TensorFlow.js execution.
   - For images exceeding $1024 \times 1024$ pixels, applies dynamic tile decomposition ($256 \times 256$ tiles with 16px overlap padding) to prevent WebGL out-of-memory errors on client GPUs.
   - Blends tile seams using linear alpha weighting.

2. **Lanczos-3 Web Worker Engine (`workers/imageWorker.js`)**:
   - Computes 2D Lanczos-3 kernel resampling:
     $$L(x) = \begin{cases} \text{sinc}(x) \cdot \text{sinc}(x/3) & \text{if } |x| < 3 \\ 0 & \text{otherwise} \end{cases}$$
   - Processes image channels (RGBA) asynchronously and posts `transferable` ArrayBuffer objects back to the main thread for 60 FPS performance.

3. **Filter Pipeline (`utils/imageFilters.js`)**:
   - **Unsharp Masking**: Creates a Gaussian blurred copy, subtracts it from the original to extract high-frequency detail, and adds it back scaled by the sharpening strength factor.
   - **Denoise**: Spatial noise reduction smoothing out high-frequency noise while preserving key structural edges.

---

### 4.2 User Interface & Interaction Specs

1. **Comparison Slider (`ComparisonSlider.jsx`)**:
   - Split screen dividing original image (left) and upscaled image (right).
   - Draggable vertical divider handle with mouse and touch event listeners.
   - Synchronized Zoom (100% to 800%) and Pan controls via mouse wheel and drag.

2. **Batch Manager (`BatchQueue.jsx`)**:
   - Grid listing uploaded files with status tags (`Queued`, `Processing X%`, `Completed`, `Error`).
   - Ability to select individual images to view in the comparison inspector.
   - Batch actions: "Upscale All", "Clear Queue", "Download All as ZIP".

3. **Export Modal (`ExportModal.jsx`)**:
   - File format toggle: `PNG` (Lossless), `WebP` (Modern compressed), `JPEG` (Standard).
   - Quality slider (1% to 100%) for JPEG and WebP.
   - Live estimated file size display.

---

## 5. Error Handling & Resilience

- **WebGL Context Loss**: Automatically catches WebGL context loss and falls back to Lanczos-3 Web Worker upscaling.
- **Large File Warning**: Displays memory safety warning if input image exceeds $4096 \times 4096$ pixels.
- **Browser Compatibility**: Polyfills or fallback algorithms ensure compatibility across Chrome, Firefox, Safari, and Edge.

---

## 6. Verification Plan

1. **Build & Lint Verification**: Execute `npm run build` to verify zero compiler warnings or broken imports.
2. **Functional Verification**:
   - Drop sample image $\rightarrow$ verify dimensions double (2x) or quadruple (4x).
   - Test drag split comparison slider $\rightarrow$ ensure smooth 60 FPS dragging.
   - Adjust Sharpening & Denoise sliders $\rightarrow$ ensure instant visual feedback.
   - Export result $\rightarrow$ verify downloaded image opens correctly and matches selected format.
