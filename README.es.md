# 📸 PFP Maker - Editor Profesional de Fotos de Perfil

🌐 [English](./README.md) | **Español**

![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?logo=TypeScript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=Vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwind-css)

**PFP Maker** es una aplicación web moderna y totalmente *client-side* diseñada para crear fotos de perfil profesionales. Permite subir imágenes (clic, *drag & drop* o pegando con `Ctrl+V`), controlar zoom y encuadre directamente con el mouse o gestos táctiles, aplicar filtros, enmarcarlas en 18 formas geométricas con bordes sólidos, difuminados o desvanecidos, decorar el contorno con badges de imagen o emojis, y añadir texto curvo o alineado a los bordes.

## ✨ Características Principales

* **📐 18 Formas Geométricas (Selector Visual SVG):** Círculo, Cuadrado Redondeado (*Squircle*), Cuadrado, Marco Biselado, Arco, Octágono, Hexágono (Horizontal y Vertical), Pentágono, Rombo, Diamante, Diamante Facetado (con líneas interiores), Triángulo (Normal e Invertido), Estrella, Escudo, Corazón y Sello/Insignia (*Badge*).
* **🖱️ Interacción Directa sobre el Lienzo:**
  * **Zoom con ruedita del mouse** dirigido hacia el cursor (sin mover el scroll de la página).
  * **Arrastre con mouse/táctil** para reposicionar la imagen y **pinch-to-zoom** con dos dedos.
  * **Doble clic** o tecla `0` para auto-centrar, flechas para mover y `+`/`-` para zoom.
  * **Barra rápida flotante:** Deshacer/Rehacer (`Ctrl+Z` / `Ctrl+Y`), zoom, rotación `±90°` y auto-centrado.
* **🎨 Edición de Imagen, Fondo y Bordes:**
  * Rotación libre (`-180°` a `180°`), volteo horizontal y vertical.
  * Presets de filtros (*Blanco y Negro*, *Sepia*, *Vívido*, *Vintage*, *Frío*, *Cálido*, *Alto Contraste*, *Invertir*, *Desenfoque*) + ajustes finos de Brillo, Contraste, Saturación y Desenfoque.
  * Fondo interior configurable (**Transparente** o **Color sólido**).
  * **6 Estilos de Borde:** **Sólido** clásico, **Difuminado** bidireccional con **Intensidad del Centro** ajustable (irradia hacia adentro y hacia afuera), **Desvanecido** (difumina el contorno hacia transparente), **Pixel** (contorno y marco 8-bit con escalones nítidos), **Punteado** y **Doble** (doble aro paralelo) en las 18 figuras.
  * **4 Patrones de Color y Repeticiones (`1×`–`6×`):** **Gradiente** lineal suave, **Circular** (anillo cónico RGB continuo sin costura), **Secciones** (bloques con corte directo alrededor del borde) y **Franjas** (cortes rectos paralelos tipo bandera) + presets de gradientes y paleta multicolor personalizada.
* **🏅 Decoraciones / Badges Opcionales en el Borde (Imágenes y Emojis):**
  * Sección desplegable colapsada por defecto (cero distracciones si no se usa) con soporte para hasta **10 badges simultáneos** combinando imágenes (PNG transparente, WebP, JPG, GIF, AVIF) y emojis Unicode nativos (galería rápida + campo libre).
  * **Arrastre imantado al contorno** directamente en el lienzo (mouse y táctil) sobre cualquiera de las 18 figuras, presets de posición (`↖ ↑ ↗ → ↘ ↓ ↙ ←`) y profundidad **Adentro / Al medio / Afuera** con auto-ajuste del lienzo para que ningún badge o halo se corte.
  * Control individual de tamaño, rotación, inclinación según el borde, opacidad, sombra proyectada, orden de capas, duplicación y 3 estilos (**Libre**, **Circular** con color de fondo y marco, y **Como el borde**).
* **✍️ Texto Inteligente y Tipografías Autoalojadas:**
  * Texto curvo proporcional al ancho de cada carácter (con soporte Unicode/emojis) en círculos, arcos, sellos y vértices inferiores en V, y alineación geométrica exacta a las aristas en polígonos.
  * **Fuentes autoalojadas bajo demanda (`@fontsource`):** cero peticiones externas a servidores de Google.
* **👀 Vista Previa en Redes y Exportación Flexible:**
  * Tira de vista previa en tiempo real a `36px`, `56px` y `80px` en modo oscuro y claro.
  * Exportación en **PNG**, **WebP** o **JPEG** hasta `1000x1000` y botón para **copiar directamente al portapapeles**.
* **🔒 Privacidad y Seguridad:** Procesamiento 100% local, validación estricta de imágenes raster (sin SVG, máx. 15 MB) y cabeceras CSP estrictas en `vercel.json`.

## 🛠️ Tech Stack

* **Core:** React 19, TypeScript 6.0, Vite 8.
* **Compilador:** Rolldown + Oxc (vía `@vitejs/plugin-react`).
* **Estilos:** Tailwind CSS 4 (vía `@tailwindcss/vite`).
* **Calidad de Código y Testing:** ESLint 10 (Flat Config), TypeScript-ESLint, Vitest 5 y React Testing Library.
* **Lógica:** Canvas API (2D Context) + `historyReducer` (`useReducer` con Undo/Redo) + exportación asíncrona con `canvas.toBlob()`.
* **Utilidades:** `i18next`, `react-i18next`, `i18next-browser-languagedetector`, `@fontsource/*`.

## 🚀 Instalación y Uso

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Gamerzon94/PFP-Maker.git
   cd PFP-Maker
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Correr el servidor de desarrollo**
   ```bash
   npm run dev
   ```

4. **Verificar calidad de código y pruebas**
   ```bash
   npm run lint
   npx tsc -b --noEmit
   npm test
   ```

5. **Construir para producción**
   ```bash
   npm run build
   ```

## 📂 Estructura del Proyecto

```text
src/
├── components/
│   ├── ImageEditor.tsx            # Re-export público
│   ├── LanguageSelector.tsx       # Selector EN/ES accesible
│   └── editor/
│       ├── ImageEditor.tsx        # Orquestador (Undo/Redo, Ctrl+V, exportación)
│       ├── ShapePicker.tsx        # Selector visual SVG de 18 formas
│       ├── UploadAndStylePanel.tsx
│       ├── TransformPanel.tsx
│       ├── BorderPanel.tsx        # 6 estilos de borde, 4 patrones de color, repeticiones y paleta
│       ├── BorderBadgesSection.tsx# Sección opcional de badges de imagen y emojis en el borde
│       ├── TextPanel.tsx
│       └── CanvasPreview.tsx      # Zoom con ruedita, pan, pinch, arrastre de badges y previews
├── locales/
│   ├── en.ts                      # Traducciones base (fuente de tipos)
│   └── es.ts                      # Traducciones ES verificadas en compilación
├── pages/
│   └── EditorPage.tsx             # Layout principal y metadatos nativos React 19
├── state/
│   ├── editorReducer.ts           # Estado del editor
│   └── historyReducer.ts          # Historial Undo/Redo con coalescing
├── utils/
│   ├── shapes.ts                  # Geometría pura y texto para 18 formas
│   ├── presets.ts                 # Presets de filtros y gradientes
│   ├── canvasRenderer.ts          # Renderizado puro del Canvas 2D
│   ├── fileValidation.ts          # Validación MIME raster y tamaño máximo
│   └── fontLoader.ts              # Carga bajo demanda de @fontsource/*
├── i18n.ts                        # Configuración de i18next
└── main.tsx                       # Punto de entrada
```

## 📄 Licencia

Este proyecto está licenciado bajo la **Apache License, Version 2.0.** Consulta el archivo `LICENSE` en la raíz del repositorio para más detalles.

---
Desarrollado por **Adrián Gómez Anríquez • [Gamerzon94](https://github.com/Gamerzon94)**
