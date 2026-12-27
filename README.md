# 📸 PFP Maker - Professional Profile Picture Editor

🌐 **English** | [Español](./README.es.md)

![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?logo=TypeScript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=Vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwind-css)

**PFP Maker** is a modern, 100% client-side web application built for creating professional profile pictures. Upload images (click, drag & drop, or paste with `Ctrl+V`), control zoom and framing directly with mouse or touch gestures, apply filters, frame them in 18 geometric shapes with solid, glowing, or feathered borders, decorate perimeters with custom image or emoji badges, and add curved or edge-aligned text.

## ✨ Key Features

* **📐 18 Geometric Shapes (Visual SVG Picker):** Circle, Rounded Square (*Squircle*), Square, Chamfered Frame, Arch, Octagon, Hexagon (Horizontal & Vertical), Pentagon, Rhombus, Diamond, Faceted Diamond (with interior facet lines), Triangle (Regular & Inverted), Star, Shield, Heart, and Badge Seal.
* **🖱️ Direct Canvas Interaction:**
  * **Cursor-centered scroll wheel zoom** (without scrolling the page).
  * **Mouse/touch drag to pan** and two-finger **pinch-to-zoom**.
  * **Double-click** or press `0` to auto-center, arrow keys to pan, and `+`/`-` to zoom.
  * **Floating quick toolbar:** Undo/Redo (`Ctrl+Z` / `Ctrl+Y`), zoom, `±90°` rotation, and auto-center.
* **🎨 Image, Background & Border Editing:**
  * Free rotation (`-180°` to `180°`), horizontal flip, and vertical flip.
  * Filter presets (*Black & White*, *Sepia*, *Vivid*, *Vintage*, *Cool*, *Warm*, *High Contrast*, *Invert*, *Soft Blur*) + fine-tune sliders for Brightness, Contrast, Saturation, and Blur.
  * Configurable inner background (**Transparent** or **Solid Color**).
  * **6 Border Styles:** crisp **Solid**, bidirectional **Soft Glow** (with adjustable **Center Intensity** radiating inward and outward), transparent **Fade Edge** (feathered alpha contour), **Pixel** (8-bit crisp stepped contour & frame), **Dashed**, and **Double** (parallel dual rings) across all 18 shapes.
  * **4 Color Patterns & Repeats (`1×`–`6×`):** smooth linear **Gradient**, seamless **Circular** (RGB conic ring), hard-cut **Segments** around the perimeter, and parallel **Stripes** (flag-style) + one-click gradient presets and customizable multi-stop color palette.
* **🏅 Optional Border Decorations / Badges (Images & Emojis):**
  * Collapsible section (zero clutter when unused) supporting up to **10 simultaneous badges** combining transparent PNG/WebP/raster images and native Unicode emojis (quick-pick palette + custom emoji input).
  * **Magnetic perimeter dragging** directly on the canvas (mouse & touch) across all 18 shapes, plus quick position presets (`↖ ↑ ↗ → ↘ ↓ ↙ ←`) and **Inside / Centered / Outside** depth controls with automatic canvas auto-fit so overhanging badges and glows are never clipped.
  * Individual size, rotation, border-angle tilt, opacity, drop shadow, layer ordering, duplication, and 3 badge styles (**Free**, **Circular** with custom fill/frame color, and **Match Border**).
* **✍️ Smart Text & Self-Hosted Fonts:**
  * Character-width proportional curved text (with Unicode/emoji grapheme support) on circles, arches, badges, and rounded V-tips, plus exact geometric edge alignment on polygons.
  * **On-demand self-hosted fonts (`@fontsource`):** zero external requests to Google servers.
* **👀 Social Size Preview & Flexible Export:**
  * Real-time preview strip at `36px`, `56px`, and `80px` in both dark and light UI themes.
  * Export as **PNG**, **WebP**, or **JPEG** up to `1000x1000` plus one-click **Copy to Clipboard**.
* **🔒 Privacy & Security:** 100% local processing, strict raster image validation (no SVG, max 15 MB), and strict CSP headers in `vercel.json`.

## 🛠️ Tech Stack

* **Core:** React 19, TypeScript 6.0, Vite 8.
* **Compiler:** Rolldown + Oxc (via `@vitejs/plugin-react`).
* **Styling:** Tailwind CSS 4 (via `@tailwindcss/vite`).
* **Code Quality & Testing:** ESLint 10 (Flat Config), TypeScript-ESLint, Vitest 5, and React Testing Library.
* **Architecture:** Canvas 2D API + `historyReducer` (`useReducer` with Undo/Redo) + asynchronous export via `canvas.toBlob()`.
* **Utilities:** `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `@fontsource/*`.

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/Gamerzon94/PFP-Maker.git
   cd PFP-Maker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Run code quality checks & tests**
   ```bash
   npm run lint
   npx tsc -b --noEmit
   npm test
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 📂 Project Structure

```text
src/
├── components/
│   ├── ImageEditor.tsx            # Public re-export
│   ├── LanguageSelector.tsx       # Accessible EN/ES language switcher
│   └── editor/
│       ├── ImageEditor.tsx        # Orchestrator (Undo/Redo, Ctrl+V, export)
│       ├── ShapePicker.tsx        # Visual SVG picker for 18 shapes
│       ├── UploadAndStylePanel.tsx
│       ├── TransformPanel.tsx
│       ├── BorderPanel.tsx        # 6 border styles, 4 color patterns, repeats & colors
│       ├── BorderBadgesSection.tsx# Optional collapsible image & emoji border badges
│       ├── TextPanel.tsx
│       └── CanvasPreview.tsx      # Wheel zoom, pan, pinch, badge drag, toolbar & previews
├── locales/
│   ├── en.ts                      # Base translations (source of truth for keys)
│   └── es.ts                      # Spanish translations type-checked at compile time
├── pages/
│   └── EditorPage.tsx             # Main layout and native React 19 metadata
├── state/
│   ├── editorReducer.ts           # Editor state reducer
│   └── historyReducer.ts          # Undo/Redo history with coalescing
├── utils/
│   ├── shapes.ts                  # Pure geometry and text layout for 18 shapes
│   ├── presets.ts                 # Filter and gradient presets
│   ├── canvasRenderer.ts          # Pure Canvas 2D renderer
│   ├── fileValidation.ts          # Raster MIME & file size validation
│   └── fontLoader.ts              # On-demand @fontsource/* loader
├── i18n.ts                        # i18next configuration
└── main.tsx                       # Entry point
```

## 📄 License

This project is licensed under the **Apache License, Version 2.0.** See the `LICENSE` file in the repository root for details.

---
Developed by **Adrián Gómez Anríquez • [Gamerzon94](https://github.com/Gamerzon94)**
