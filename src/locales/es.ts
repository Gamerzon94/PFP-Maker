import type { TranslationKeys } from "./en";

export const es = {
  // Títulos y General
  title: "Profile Picture Maker",
  title1: "Profile Picture",
  title2: "Maker",
  subtitle: "Crea avatares personalizados con bordes geométricos",
  editor_title:
    "Sube una imagen y utiliza los distintos filtros para generar tu foto de perfil",
  reset_btn: "RESET TOTAL",

  // Carga de Archivos
  upload_btn: "SUBIR IMAGEN",
  change_image: "Cambiar Imagen",
  select_file: "Seleccionar Archivo",
  drop_hint: "o arrastra y suelta aquí (PNG, JPG, WebP, GIF, AVIF • máx. 15 MB)",
  status_loaded: "Cargado",
  system_ready: "SISTEMA LISTO - CARGUE UNA IMAGEN",
  error_invalid_file:
    "Por favor, selecciona una imagen raster válida (PNG, JPG, WebP, GIF o AVIF). No se admiten archivos SVG.",
  error_file_too_large:
    "La imagen seleccionada es demasiado grande. Elige un archivo menor a 15 MB.",
  error_load_failed:
    "No se pudo decodificar la imagen seleccionada. El archivo podría estar dañado.",
  dismiss_error: "Cerrar error",

  // Filtros e Imagen
  filter_label: "Filtro de Imagen",
  no_filter: "Sin Filtro",
  gray_scale: "Blanco y Negro",
  sepia: "Sepia",
  invert: "Invertir",
  contrast: "Contraste",
  blur: "Desenfoque",
  mirror: "Espejo",

  // Formas y Tamaño
  shape: "Forma",
  export_size: "Tamaño de Exportación",
  circle: "Círculo",
  square: "Cuadrado",
  triangle: "Triángulo",
  triangleInverted: "Triángulo Invertido",
  pentagon: "Pentágono",
  hexagon: "Hexágono",
  star: "Estrella",

  // Transformación
  transformation: "TRANSFORMACIÓN",
  auto_center: "Auto-Centrar",
  zoom: "Zoom",
  pos_h: "Posición Horizontal",
  pos_v: "Posición Vertical",
  drag_to_pan_hint:
    "Tip: arrastra directamente sobre la vista previa para mover la imagen",

  // Borde
  border: "Borde",
  opacity: "Opacidad",
  rotate_border: "Rotar Borde",
  border_colors: "Colores del Borde",
  color_stop: "Color del borde",
  remove_color: "Eliminar color",
  add_color: "Añadir color",

  // Mensajes y Texto
  messages: "MENSAJES",
  text_top_label: "Texto superior",
  text_bottom_label: "Texto inferior",
  text_top_placeholder: "Arriba...",
  text_bottom_placeholder: "Abajo...",
  select_font: "Seleccionar Tipografía",
  font_size: "Tamaño Fuente",
  text_opacity: "Opacidad Texto",
  font_color: "Color Fuente",
  text_outline_color: "Color Borde Letra",
  outline_width: "Grosor Borde Letra",
  bold: "Negrita",
  italic: "Cursiva",
  file_name: "mi_avatar_custom.png",

  // Previsualización y Descarga
  canvas_aria_label: "Vista previa de la foto de perfil",
  download: "DESCARGAR RESULTADO",
  footer: "2026",

  // Selector de Idioma
  language_selector_label: "Selector de idioma",

  // SEO
  seo_description:
    "Crea fotos de perfil profesionales gratis. Añade bordes geométricos, filtros y texto curvo a tus avatares en segundos.",
  seo_feature1_title: "Privacidad Total",
  seo_feature1_desc:
    "Tus fotos se procesan localmente en tu navegador. Nunca se suben a ningún servidor.",
  seo_feature2_title: "Formatos Geométricos",
  seo_feature2_desc:
    "Elige entre círculos, hexágonos, pentágonos o estrellas para destacar en LinkedIn, Discord o Instagram.",
  seo_feature3_title: "Exportación en Alta Calidad",
  seo_feature3_desc:
    "Descarga tus imágenes en resoluciones de hasta 1000x1000 píxeles listas para usar.",
} as const satisfies Record<TranslationKeys, string>;
