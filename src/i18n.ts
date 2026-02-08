import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const defaultTranslations = {
    // Títulos y General
    title: "Profile Picture Maker",
    title1: "Profile Picture",
    title2: "Maker",
    subtitle: "Create custom avatars with geometric borders",
    editor_title: "Upload an image and use the different filters to generate your profile picture",
    reset_btn: "TOTAL RESET",

    // Carga de Archivos
    upload_btn: "UPLOAD IMAGE",
    change_image: "Change Image",
    select_file: "Select File",
    status_loaded: "Loaded",
    system_ready: "SYSTEM READY - UPLOAD AN IMAGE",
    error_invalid_file: "Please select a valid image file (jpg, png, webp, etc.)",

    // Filtros e Imagen
    no_filter: "No Filter",
    gray_scale: "Black and White",
    sepia: "Sepia",
    invert: "Invert",
    contrast: "Contrast",
    blur: "Blur",
    mirror: "Mirror",

    // Formas
    shape: "Shape",
    circle: "Circle",
    square: "Square",
    triangle: "Triangle",
    triangleInverted: "Inverted Triangle",
    pentagon: "Pentagon",
    hexagon: "Hexagon",
    star: "Star",

    // Transformación
    transformation: "TRANSFORMATION",
    auto_center: "Auto-Center",
    zoom: "Zoom",
    pos_h: "Horizontal Position",
    pos_v: "Vertical Position",

    // Borde
    border: "Border",
    opacity: "Opacity",
    rotate_border: "Rotate Border",

    // Mensajes y Texto
    messages: "MESSAGES",
    text_top_placeholder: "Top text...",
    text_bottom_placeholder: "Bottom text...",
    select_font: "Select Font",
    font_size: "Font Size",
    text_opacity: "Text Opacity",
    font_color: "Font Color",
    text_outline_color: "Text Outline Color",
    outline_width: "Outline Width",
    file_name: "my_custom_avatar.png",

    // Botones Finales
    download: "DOWNLOAD RESULT",
    footer: "2026",

    // SEO
    seo_description: "Create professional profile pictures for free. Add geometric borders, filters, and curved text to your avatars in seconds.",
    seo_feature1_title: "Total Privacy",
    seo_feature1_desc: "Your photos are processed locally in your browser. They are never uploaded to any server.",
    seo_feature2_title: "Geometric Shapes",
    seo_feature2_desc: "Choose between circles, hexagons, or pentagons to stand out on LinkedIn, Discord, or Instagram.",
    seo_feature3_title: "High-Quality Export",
    seo_feature3_desc: "Download your images in resolutions up to 1000x1000 pixels ready to use.",
} as const;

const resources = {
    en: { translation: defaultTranslations },
    es: {
        translation: {
            title: "Profile Picture Maker",
            title1: "Profile Picture",
            title2: "Maker",
            subtitle: "Crea avatares personalizados con bordes geométricos",
            editor_title: "Sube una imagen y utiliza los distintos filtros para generar tu foto de perfil",
            reset_btn: "RESET TOTAL",
            upload_btn: "SUBIR IMAGEN",
            change_image: "Cambiar Imagen",
            select_file: "Seleccionar Archivo",
            status_loaded: "Cargado",
            system_ready: "SISTEMA LISTO - CARGUE UNA IMAGEN",
            error_invalid_file: "Por favor, selecciona un archivo de imagen válido (jpg, png, webp, etc.)",
            no_filter: "Sin Filtro",
            gray_scale: "Blanco y Negro",
            sepia: "Sepia",
            invert: "Invertir",
            contrast: "Contraste",
            blur: "Desenfoque",
            mirror: "Espejo",
            shape: "Forma",
            circle: "Círculo",
            square: "Cuadrado",
            triangle: "Triángulo",
            triangleInverted: "Triángulo Invertido",
            pentagon: "Pentágono",
            hexagon: "Hexágono",
            star: "Estrella",
            transformation: "TRANSFORMACIÓN",
            auto_center: "Auto-Centrar",
            zoom: "Zoom",
            pos_h: "Posición Horizontal",
            pos_v: "Posición Vertical",
            border: "Borde",
            opacity: "Opacidad",
            rotate_border: "Rotar Borde",
            messages: "MENSAJES",
            text_top_placeholder: "Arriba...",
            text_bottom_placeholder: "Abajo...",
            select_font: "Seleccionar Tipografía",
            font_size: "Tamaño Fuente",
            text_opacity: "Opacidad Texto",
            font_color: "Color Fuente",
            text_outline_color: "Color Borde Letra",
            outline_width: "Grosor Borde Letra",
            file_name: "mi_avatar_custom.png",
            download: "DESCARGAR RESULTADO",
            footer: "2026",
            seo_description: "Crea fotos de perfil profesionales gratis. Añade bordes geométricos, filtros y texto curvo a tus avatares en segundos.",
            seo_feature1_title: "Privacidad Total",
            seo_feature1_desc: "Tus fotos se procesan localmente en tu navegador. Nunca se suben a ningún servidor.",
            seo_feature2_title: "Formatos Geométricos",
            seo_feature2_desc: "Elige entre círculos, hexágonos o pentágonos para destacar en LinkedIn, Discord o Instagram.",
            seo_feature3_title: "Exportación en Alta Calidad",
            seo_feature3_desc: "Descarga tus imágenes en resoluciones de hasta 1000x1000 píxeles listas para usar.",
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        interpolation: { escapeValue: false }
    });

export default i18n;