# 📸 PFP Maker - Professional Profile Picture Editor

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=TypeScript)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=Vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4.1-06B6D4?logo=tailwind-css)

**PFP Maker** es una aplicación web moderna y totalmente *client-side* diseñada para crear fotos de perfil profesionales. Permite a los usuarios subir imágenes, aplicar filtros, y enmarcarlas en formas geométricas complejas con texto curvo o alineado automáticamente a los bordes.

## ✨ Características Principales

* **📐 Formas Geométricas:** Soporte para Círculo, Cuadrado, Triángulo (Normal e Invertido), Pentágono y Hexágono.
* **🎨 Editor de Bordes:** Control total sobre el grosor, opacidad y gradientes de color personalizados (soporte multicolor).
* **✍️ Texto Inteligente:**
    * **Círculos:** Texto curvo automático siguiendo el radio.
    * **Polígonos:** Algoritmos matemáticos (`Math.sin`, `Math.cos`) para alinear el texto perfectamente a los lados inclinados o planos de cada figura.
* **🖼️ Filtros de Imagen:** Escala de grises, Sepia, Invertir, Desenfoque y Contraste CSS nativo.
* **🌍 Internacionalización (i18n):** Soporte completo para Español e Inglés con detección automática.
* **🚀 SEO & Performance:** Optimizado con `react-helmet-async`, `sitemap.xml` y `robots.txt` configurado para proteger contra scraping de IA.
* **🔒 Privacidad Total:** Procesamiento 100% en el navegador. Las imágenes nunca se suben a un servidor.

## 🛠️ Tech Stack

* **Core:** React 19, TypeScript 5.9, Vite 7.
* **Compilador:** SWC (vía `@vitejs/plugin-react-swc`) para una compilación ultrarrápida.
* **Estilos:** Tailwind CSS 4 (con PostCSS).
* **Calidad de Código:** ESLint 9 (Flat Config) + TypeScript-ESLint.
* **Lógica:** Canvas API (2D Context) para renderizado de gráficos y texto.
* **Utilidades:**
    * `react-i18next` + `Browser Language Detector`: Manejo de idiomas y detección automática.
    * `react-helmet-async`: Gestión de SEO y Meta Tags.

## 🚀 Instalación y Uso

Este proyecto utiliza `.npmrc` para manejar dependencias heredadas automáticamente.

1.  **Clonar el repositorio**
    ```bash
    git clone [https://github.com/Gamerzon94/PFP-Maker.git](https://github.com/Gamerzon94/PFP-Maker.git)
    cd PFP-Maker
    ```

2.  **Instalar dependencias**
    ```bash
    npm install
    # Nota: Si falla, usar: npm install --legacy-peer-deps
    ```

3.  **Correr el servidor de desarrollo**
    ```bash
    npm run dev
    ```

4.  **Verificar calidad de código (Linting)**
    ```bash
    npm run lint
    ```

5.  **Construir para producción**
    ```bash
    npm run build
    ```

## 📂 Estructura del Proyecto

```text
src/
├── components/
│   ├── ImageEditor.tsx    # Lógica principal del Canvas y controles
│   └── LanguageSelector.tsx
├── pages/
│   └── EditorPage.tsx     # Layout principal y Providers
├── i18n.ts                # Configuración de traducciones (ES/EN)
└── main.tsx               # Punto de entrada
public/
├── robots.txt             # Configuración anti-bot IA
├── sitemap.xml            # Mapa del sitio para Google
└── site.webmanifest       # Configuración PWA
```

## 🤖 SEO y Robots

El proyecto cuenta con una estrategia de SEO técnica y ética mediante la configuración de `robots.txt`:
* **✅ Indexación Selectiva:** Permite el rastreo a buscadores legítimos (Google, Bing) para asegurar la visibilidad en resultados de búsqueda.
* **🛡️ Protección contra IA:** Bloquea explícitamente bots de entrenamiento de Inteligencia Artificial y Scraping (como GPTBot, CCBot, Google-Extended) para proteger la privacidad de la herramienta y optimizar el consumo de recursos.

## 📄 Licencia

Este proyecto está licenciado bajo la **Apache License, Version 2.0.** Puedes usar, modificar y distribuir este software bajo los términos y condiciones de dicha licencia. Consulta el archivo en la raíz del repositorio para más detalles.

## 
Desarrollado por **Adrián Gómez Anríquez • [Gamerzon94](https://github.com/Gamerzon94)**