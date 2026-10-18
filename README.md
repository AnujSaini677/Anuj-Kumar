# Anuj Kumar — Portfolio & Smooth Scroll Frame Animation

A high-performance, 60fps / 120fps smooth scroll-driven portfolio website built with HTML5 Canvas, Lenis momentum scrolling, RAF lerp physics, and all 239 frames extracted from the original 1080p video sequence.

## Architecture

- **`frames/`**: Complete 239 lossless PNG frames (`frame_000000.png` – `frame_000238.png`).
- **`frames_webp/`**: Complete 239 optimized WebP frames (`frame_000000.webp` – `frame_000238.webp`, ~23.7 MB total) for instant preloading and fluid 60/120 FPS decode performance.
- **`index.html`**: Complete portfolio sections (Hero, Selected Projects, Education & Skills, Work Process, Let's Work Together, and new agency footer).
- **`styles.css`**: Dark luxury aesthetic styling with crimson red accents and frosted glass overlays.
- **`main.js`**:
  - High-DPI canvas scaler with automatic aspect ratio `cover` positioning.
  - Lenis smooth momentum scroll engine.
  - Dual-layer RAF LERP interpolation (`0.09` smoothing factor).
  - Progressive preloader: instantly renders Frame 0, then preloads and asynchronously decodes all remaining frames in the background.
  - Dynamic scroll mapping across all 239 frames.
  - Smooth anchor links & Back to Top integration.

## How to Run

### Option 1 (Python):
```bash
python serve.py
```

### Option 2 (Node / npx):
```bash
npx serve -l 3000 .
```
Or view the active server at [http://localhost:3000](http://localhost:3000).
