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
  drop_hint: "Arrastra y suelta, haz clic o pega con Ctrl+V (máx. 15 MB)",
  status_loaded: "Cargado",
  system_ready: "SISTEMA LISTO - SUBE, ARRASTRA O PEGA (CTRL+V) UNA IMAGEN",
  error_invalid_file:
    "Por favor, selecciona una imagen raster válida (PNG, JPG, WebP, GIF o AVIF). No se admiten archivos SVG.",
  error_file_too_large:
    "La imagen seleccionada es demasiado grande. Elige un archivo menor a 15 MB.",
  error_load_failed:
    "No se pudo decodificar la imagen seleccionada. El archivo podría estar dañado.",
  error_clipboard_unsupported:
    "Tu navegador no admite copiar imágenes directamente al portapapeles.",
  error_clipboard_failed: "No se pudo copiar la imagen al portapapeles.",
  dismiss_error: "Cerrar error",

  // Filtros y Ajustes
  filter_label: "Preset de Filtro",
  no_filter: "Sin Filtro",
  gray_scale: "Blanco y Negro",
  sepia: "Sepia",
  vivid: "Vívido",
  vintage: "Vintage",
  cool: "Frío",
  warm: "Cálido",
  invert: "Invertir",
  contrast: "Alto Contraste",
  blur: "Desenfoque Suave",
  fine_tune: "Ajustes finos",
  reset_adjustments: "Restablecer",
  brightness: "Brillo",
  contrast_adj: "Contraste",
  saturation: "Saturación",
  blur_adj: "Desenfoque",
  mirror: "Voltear H",
  flip_v: "Voltear V",

  // Formas y Exportación
  shape: "Forma",
  export_size: "Tamaño",
  export_format: "Formato",
  circle: "Círculo",
  squircle: "Cuadrado Redondeado",
  square: "Cuadrado",
  chamfer: "Marco Biselado",
  arch: "Arco",
  octagon: "Octágono",
  hexagon: "Hexágono",
  hexagonVertical: "Hexágono Vertical",
  pentagon: "Pentágono",
  diamond: "Rombo",
  gem: "Diamante",
  gemFaceted: "Diamante Facetado",
  triangle: "Triángulo",
  triangleInverted: "Triángulo Invertido",
  star: "Estrella",
  shield: "Escudo",
  heart: "Corazón",
  badge: "Sello / Insignia",

  // Transformación y Fondo
  transformation: "TRANSFORMACIÓN",
  auto_center: "Auto-Centrar",
  zoom: "Zoom",
  zoom_in: "Acercar",
  zoom_out: "Alejar",
  rotation: "Rotación",
  rotate_left_90: "Rotar -90°",
  rotate_right_90: "Rotar +90°",
  pos_h: "Posición Horizontal",
  pos_v: "Posición Vertical",
  background_label: "Fondo Interior",
  background_transparent: "Transparente",
  background_solid: "Color Sólido",
  background_color: "Color de Fondo",
  drag_to_pan_hint:
    "Tip: arrastra para mover, usa la ruedita para hacer zoom al cursor, doble clic para centrar",

  // Borde
  border: "Borde",
  opacity: "Opacidad",
  rotate_border: "Rotar Borde",
  border_colors: "Colores del Borde",
  border_presets: "Gradientes Rápidos",
  preset_indigo_pulse: "Índigo Pulso",
  preset_sunset: "Atardecer",
  preset_cyber_neon: "Cyber Neón",
  preset_ocean: "Océano",
  preset_gold: "Dorado",
  preset_open_to_work: "Open To Work",
  preset_crimson: "Carmesí",
  preset_monochrome: "Monocromo",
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
  file_name: "mi_avatar_custom",

  // Historial, Previsualización y Exportación
  undo: "Deshacer (Ctrl+Z)",
  redo: "Rehacer (Ctrl+Y)",
  canvas_aria_label:
    "Vista previa de la foto de perfil. Arrastra para mover, usa la ruedita o las teclas más y menos para zoom, doble clic o 0 para centrar.",
  canvas_toolbar_label: "Acciones rápidas del lienzo",
  social_preview_title: "Vista en Tamaños de Redes",
  social_preview_dark: "Modo Oscuro",
  social_preview_light: "Modo Claro",
  copy_clipboard: "COPIAR IMAGEN",
  copied_clipboard: "¡COPIADO!",
  download: "DESCARGAR",
  footer: "2026",
  footer_open_source: "Proyecto de código abierto en GitHub",
  footer_repo_link: "Repositorio en GitHub",
  footer_report_bug: "Reportar un Bug",
  footer_suggest_feature: "Proponer una Mejora",
  footer_view_issues: "Ver Issues",
  footer_feedback_hint:
    "¿Encontraste un fallo o tienes una idea? Abre un issue en GitHub para ayudar a mejorar PFP Maker.",

  // Selector de Idioma
  language_selector_label: "Selector de idioma",

  // SEO
  seo_description:
    "Crea fotos de perfil profesionales gratis. Añade bordes geométricos, filtros y texto curvo a tus avatares en segundos.",
  seo_feature1_title: "Privacidad Total",
  seo_feature1_desc:
    "Tus fotos se procesan localmente en tu navegador. Nunca se suben a ningún servidor.",
  seo_feature2_title: "18 Formas Geométricas",
  seo_feature2_desc:
    "Elige entre círculos, squircles, arcos, diamantes facetados, hexágonos, escudos, corazones, sellos y más para destacar en LinkedIn, Discord o Instagram.",
  seo_feature3_title: "Exportación en Alta Calidad",
  seo_feature3_desc:
    "Descarga o copia tus avatares en PNG, WebP o JPEG hasta 1000x1000 píxeles listos para usar.",
} as const satisfies Record<TranslationKeys, string>;
