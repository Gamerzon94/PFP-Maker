import { buildCanvasFont } from "./canvasRenderer";

export const AVAILABLE_FONTS = [
  "Arial",
  "Impact",
  "Roboto",
  "Montserrat",
  "Poppins",
  "Open Sans",
  "Oswald",
  "Anton",
  "Bangers",
  "Lobster",
  "Pacifico",
  "Dancing Script",
  "Courier New",
  "Pixelify Sans",
  "VT323",
] as const;

export type FontFamily = (typeof AVAILABLE_FONTS)[number];

const FONT_IMPORTERS: Record<string, () => Promise<unknown>> = {
  Anton: () => import("@fontsource/anton/400.css"),
  Bangers: () => import("@fontsource/bangers/400.css"),
  "Dancing Script": () =>
    Promise.all([
      import("@fontsource/dancing-script/400.css"),
      import("@fontsource/dancing-script/700.css"),
    ]),
  Lobster: () => import("@fontsource/lobster/400.css"),
  Montserrat: () =>
    Promise.all([
      import("@fontsource/montserrat/400.css"),
      import("@fontsource/montserrat/700.css"),
      import("@fontsource/montserrat/900.css"),
    ]),
  "Open Sans": () =>
    Promise.all([
      import("@fontsource/open-sans/400.css"),
      import("@fontsource/open-sans/700.css"),
      import("@fontsource/open-sans/800.css"),
    ]),
  Oswald: () =>
    Promise.all([
      import("@fontsource/oswald/400.css"),
      import("@fontsource/oswald/700.css"),
    ]),
  Pacifico: () => import("@fontsource/pacifico/400.css"),
  "Pixelify Sans": () =>
    Promise.all([
      import("@fontsource/pixelify-sans/400.css"),
      import("@fontsource/pixelify-sans/700.css"),
    ]),
  Poppins: () =>
    Promise.all([
      import("@fontsource/poppins/400.css"),
      import("@fontsource/poppins/700.css"),
      import("@fontsource/poppins/900.css"),
    ]),
  Roboto: () =>
    Promise.all([
      import("@fontsource/roboto/400.css"),
      import("@fontsource/roboto/700.css"),
      import("@fontsource/roboto/900.css"),
    ]),
  VT323: () => import("@fontsource/vt323/400.css"),
};

const loadedFonts = new Set<string>();

export async function ensureFontLoaded(
  fontFamily: string,
  options: { fontSize: number; isBold: boolean; isItalic: boolean }
): Promise<void> {
  const importer = FONT_IMPORTERS[fontFamily];

  if (importer && !loadedFonts.has(fontFamily)) {
    await importer();
    loadedFonts.add(fontFamily);
  }

  if (
    typeof document !== "undefined" &&
    "fonts" in document &&
    typeof document.fonts?.load === "function"
  ) {
    const fontString = buildCanvasFont(
      fontFamily,
      options.fontSize,
      options.isBold,
      options.isItalic
    );
    await document.fonts.load(fontString);
  }
}
