export const en = {
  // Titles and General
  title: "Profile Picture Maker",
  title1: "Profile Picture",
  title2: "Maker",
  subtitle: "Create custom avatars with geometric borders",
  editor_title:
    "Upload an image and use the different filters to generate your profile picture",
  reset_btn: "TOTAL RESET",

  // File Upload
  upload_btn: "UPLOAD IMAGE",
  change_image: "Change Image",
  select_file: "Select File",
  drop_hint: "or drag & drop here (PNG, JPG, WebP, GIF, AVIF • max 15 MB)",
  status_loaded: "Loaded",
  system_ready: "SYSTEM READY - UPLOAD AN IMAGE",
  error_invalid_file:
    "Please select a valid raster image file (PNG, JPG, WebP, GIF, or AVIF). SVG files are not supported.",
  error_file_too_large:
    "The selected image is too large. Please choose a file under 15 MB.",
  error_load_failed:
    "Could not decode the selected image. The file may be corrupted.",
  dismiss_error: "Dismiss error",

  // Filters and Image
  filter_label: "Image Filter",
  no_filter: "No Filter",
  gray_scale: "Black and White",
  sepia: "Sepia",
  invert: "Invert",
  contrast: "Contrast",
  blur: "Blur",
  mirror: "Mirror",

  // Shapes & Size
  shape: "Shape",
  export_size: "Export Size",
  circle: "Circle",
  square: "Square",
  triangle: "Triangle",
  triangleInverted: "Inverted Triangle",
  pentagon: "Pentagon",
  hexagon: "Hexagon",
  star: "Star",

  // Transformation
  transformation: "TRANSFORMATION",
  auto_center: "Auto-Center",
  zoom: "Zoom",
  pos_h: "Horizontal Position",
  pos_v: "Vertical Position",
  drag_to_pan_hint: "Tip: drag directly on the preview to reposition the image",

  // Border
  border: "Border",
  opacity: "Opacity",
  rotate_border: "Rotate Border",
  border_colors: "Border Colors",
  color_stop: "Border color",
  remove_color: "Remove color",
  add_color: "Add color",

  // Messages and Text
  messages: "MESSAGES",
  text_top_label: "Top text",
  text_bottom_label: "Bottom text",
  text_top_placeholder: "Top text...",
  text_bottom_placeholder: "Bottom text...",
  select_font: "Select Font",
  font_size: "Font Size",
  text_opacity: "Text Opacity",
  font_color: "Font Color",
  text_outline_color: "Text Outline Color",
  outline_width: "Outline Width",
  bold: "Bold",
  italic: "Italic",
  file_name: "my_custom_avatar.png",

  // Preview & Download
  canvas_aria_label: "Profile picture preview",
  download: "DOWNLOAD RESULT",
  footer: "2026",

  // Language Selector
  language_selector_label: "Language selector",

  // SEO
  seo_description:
    "Create professional profile pictures for free. Add geometric borders, filters, and curved text to your avatars in seconds.",
  seo_feature1_title: "Total Privacy",
  seo_feature1_desc:
    "Your photos are processed locally in your browser. They are never uploaded to any server.",
  seo_feature2_title: "Geometric Shapes",
  seo_feature2_desc:
    "Choose between circles, hexagons, pentagons, or stars to stand out on LinkedIn, Discord, or Instagram.",
  seo_feature3_title: "High-Quality Export",
  seo_feature3_desc:
    "Download your images in resolutions up to 1000x1000 pixels ready to use.",
} as const;

export type TranslationKeys = keyof typeof en;
