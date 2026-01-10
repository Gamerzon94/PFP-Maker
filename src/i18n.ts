import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const defaultTranslations = {
    title: "Profile Picture Maker",
    subtitle: "Create custom avatars with geometric borders",
    editor_title: "Upload an image and use the different filters to generate your profile picture",
    upload_btn: "UPLOAD IMAGE",
    no_filter: "No Filter",
    gray_scale: "Black and White",
    sepia: "Sepia",
    invert: "Invert",
    contrast: "Contrast",
    blur: "Blur",
    shape: "Shape",
    circle: "Circle",
    square: "Square",
    triangle: "Triangle",
    resolution: "RESOLUTION",
    zoom: "ZOOM",
    pos_h: "HORIZONTAL POSITION",
    pos_v: "VERTICAL POSITION",
    border: "BORDER",
    font_size: "FONT SIZE",
    download: "DOWNLOAD RESULT",
    filters: "IMAGE FILTERS",
    text_style: "TEXT STYLE",
    text_top: "TOP TEXT",
    text_bottom: "BOTTOM TEXT",
    footer: "2026"
} as const;

const resources = {
    en: { translation: defaultTranslations },
    es: {
        translation: {
            title: "Profile Picture Maker",
            subtitle: "Crea avatares personalizados con bordes geométricos",
            editor_title: "Sube una imagen y utiliza los distintos filtros para generar tu foto de perfil",
            upload_btn: "SUBIR IMAGEN",
            no_filter: "Sin Filtro",
            gray_scale: "Blanco y Negro",
            sepia: "Sepia",
            invert: "Invertir",
            contrast: "Contraste",
            blur: "Desenfoque",
            shape: "Forma",
            circle: "Circulo",
            square: "Cuadrado",
            triangle: "Triangulo",
            resolution: "RESOLUCIÓN",
            zoom: "ZOOM",
            pos_h: "POSICIÓN HORIZONTAL",
            pos_v: "POSICIÓN VERTICAL",
            border: "BORDE",
            font_size: "TAMAÑO DE FUENTE",
            download: "DESCARGAR RESULTADO",
            filters: "FILTROS DE IMAGEN",
            text_style: "ESTILO DE TEXTO",
            text_top: "TEXTO SUPERIOR",
            text_bottom: "TEXTO INFERIOR",
            footer: "2026"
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