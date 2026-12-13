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
  drop_hint: "Drag & drop, click, or press Ctrl+V to paste (max 15 MB)",
  status_loaded: "Loaded",
  system_ready: "SYSTEM READY - UPLOAD, DROP, OR PASTE (CTRL+V) AN IMAGE",
  error_invalid_file:
    "Please select a valid raster image file (PNG, JPG, WebP, GIF, or AVIF). SVG files are not supported.",
  error_file_too_large:
    "The selected image is too large. Please choose a file under 15 MB.",
  error_load_failed:
    "Could not decode the selected image. The file may be corrupted.",
  error_clipboard_unsupported:
    "Your browser does not support copying images directly to the clipboard.",
  error_clipboard_failed: "Could not copy the image to the clipboard.",
  dismiss_error: "Dismiss error",

  // Filters & Adjustments
  filter_label: "Filter Preset",
  no_filter: "No Filter",
  gray_scale: "Black & White",
  sepia: "Sepia",
  vivid: "Vivid",
  vintage: "Vintage",
  cool: "Cool",
  warm: "Warm",
  invert: "Invert",
  contrast: "High Contrast",
  blur: "Soft Blur",
  fine_tune: "Fine-tune adjustments",
  reset_adjustments: "Reset",
  brightness: "Brightness",
  contrast_adj: "Contrast",
  saturation: "Saturation",
  blur_adj: "Blur",
  mirror: "Flip H",
  flip_v: "Flip V",

  // Shapes & Export
  shape: "Shape",
  export_size: "Export Size",
  export_format: "Format",
  circle: "Circle",
  squircle: "Rounded Square",
  square: "Square",
  chamfer: "Chamfered Frame",
  arch: "Arch",
  octagon: "Octagon",
  hexagon: "Hexagon",
  hexagonVertical: "Vertical Hexagon",
  pentagon: "Pentagon",
  diamond: "Rhombus",
  gem: "Diamond",
  gemFaceted: "Faceted Diamond",
  triangle: "Triangle",
  triangleInverted: "Inverted Triangle",
  star: "Star",
  shield: "Shield",
  heart: "Heart",
  badge: "Badge Seal",

  // Transformation & Background
  transformation: "TRANSFORMATION",
  auto_center: "Auto-Center",
  zoom: "Zoom",
  zoom_in: "Zoom in",
  zoom_out: "Zoom out",
  rotation: "Rotation",
  rotate_left_90: "Rotate -90°",
  rotate_right_90: "Rotate +90°",
  pos_h: "Horizontal Position",
  pos_v: "Vertical Position",
  background_label: "Inner Background",
  background_transparent: "Transparent",
  background_solid: "Solid Color",
  background_color: "Background Color",
  drag_to_pan_hint:
    "Tip: drag to move, scroll wheel to zoom toward cursor, double-click to center",

  // Border
  border: "Border",
  opacity: "Opacity",
  rotate_border: "Rotate Border",
  border_colors: "Border Colors",
  border_presets: "Quick Gradients",
  preset_indigo_pulse: "Indigo Pulse",
  preset_sunset: "Sunset",
  preset_cyber_neon: "Cyber Neon",
  preset_ocean: "Ocean",
  preset_gold: "Gold",
  preset_open_to_work: "Open To Work",
  preset_crimson: "Crimson",
  preset_monochrome: "Monochrome",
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
  file_name: "my_custom_avatar",

  // History, Preview & Export Actions
  undo: "Undo (Ctrl+Z)",
  redo: "Redo (Ctrl+Y)",
  canvas_aria_label:
    "Profile picture preview. Drag to move, use mouse wheel or plus and minus keys to zoom, double-click or press 0 to center.",
  canvas_toolbar_label: "Canvas quick actions",
  social_preview_title: "Social Size Preview",
  social_preview_dark: "Dark UI",
  social_preview_light: "Light UI",
  copy_clipboard: "COPY IMAGE",
  copied_clipboard: "COPIED!",
  download: "DOWNLOAD",
  footer: "2026",
  footer_open_source: "Open-source project on GitHub",
  footer_repo_link: "GitHub Repository",
  footer_report_bug: "Report a Bug",
  footer_suggest_feature: "Suggest an Improvement",
  footer_view_issues: "View Issues",
  footer_feedback_hint:
    "Found an issue or have an idea? Open an issue on GitHub to help improve PFP Maker.",

  // Language Selector
  language_selector_label: "Language selector",

  // SEO
  seo_description:
    "Create professional profile pictures for free. Add geometric borders, filters, and curved text to your avatars in seconds.",
  seo_feature1_title: "Total Privacy",
  seo_feature1_desc:
    "Your photos are processed locally in your browser. They are never uploaded to any server.",
  seo_feature2_title: "18 Geometric Shapes",
  seo_feature2_desc:
    "Choose from circles, squircles, arches, faceted diamonds, hexagons, shields, hearts, badges, and more to stand out on LinkedIn, Discord, or Instagram.",
  seo_feature3_title: "High-Quality Export",
  seo_feature3_desc:
    "Download or copy your avatars in PNG, WebP, or JPEG up to 1000x1000 pixels ready to use.",
} as const;

export type TranslationKeys = keyof typeof en;
