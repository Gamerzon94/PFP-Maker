# 📸 PFP Maker - Professional Profile Picture Editor

![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?logo=TypeScript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=Vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4.3-06B6D4?logo=tailwind-css)

**PFP Maker** es una aplicación web moderna y totalmente *client-side* diseñada para crear fotos de perfil profesionales. Permite a los usuarios subir imágenes (por selector o *drag & drop*), aplicar filtros, reposicionar arrastrando sobre el lienzo y enmarcarlas en formas geométricas con texto curvo o alineado automáticamente a los bordes.

## ✨ Características Principales

* **📐 Formas Geométricas:** Soporte para Círculo, Cuadrado, Triángulo (Normal e Invertido), Pentágono, Hexágono y Estrella.
* **🎨 Editor de Bordes:** Control total sobre el grosor, opacidad, rotación del gradiente y paleta multicolor dinámica.
* **✍️ Texto Inteligente y Tipografías Autoalojadas:**
  * **Círculos:** Texto curvo automático siguiendo el radio con soporte completo de emojis y Unicode.
  * **Polígonos:** Alineación geométrica a los bordes de cada figura.
  * **Fuentes autoalojadas bajo demanda (`@fontsource`):** Se cargan únicamente cuando el usuario añade texto y elige una fuente, sin realizar peticiones a servidores externos de Google.
* **🖼️ Filtros e Interacción:** Escala de grises, Sepia, Invertir, Desenfoque, Contraste, modo Espejo y paneo directo arrastrando sobre la vista previa.
* **🌍 Internacionalización (i18n):** Soporte tipado para Español e Inglés con detección automática y sincronización de `<html lang>`.
* **🚀 SEO y Seguridad:** Metadatos nativos de React 19 + Open Graph estático en `index.html`, cabeceras CSP estrictas en `vercel.json`, validación estricta de imágenes raster (máx. 15 MB, sin SVG), `sitemap.xml` y `robots.txt`.
* **🔒 Privacidad Total:** Procesamiento 100% local en el navegador sin dependencias ni peticiones de terceros.

## 🛠️ Tech Stack

* **Core:** React 19, TypeScript 6.0, Vite 8.
* **Compilador:** SWC (vía `@vitejs/plugin-react-swc`).
* **Estilos:** Tailwind CSS 4 (vía `@tailwindcss/vite`).
* **Calidad de Código y Testing:** ESLint 10 (Flat Config), TypeScript-ESLint, Vitest 5 y React Testing Library.
* **Lógica:** Canvas API (2D Context) + `useReducer` + exportación asíncrona con `canvas.toBlob()`.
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
│       ├── ImageEditor.tsx        # Orquestador del editor
│       ├── UploadAndStylePanel.tsx
│       ├── TransformPanel.tsx
│       ├── BorderPanel.tsx
│       ├── TextPanel.tsx
│       └── CanvasPreview.tsx
├── locales/
│   ├── en.ts                      # Traducciones base (fuente de tipos)
│   └── es.ts                      # Traducciones ES verificadas en compilación
├── pages/
│   └── EditorPage.tsx             # Layout principal y metadatos nativos React 19
├── state/
│   └── editorReducer.ts           # Estado centralizado del editor
├── utils/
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
