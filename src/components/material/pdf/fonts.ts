import { Font } from "@react-pdf/renderer";

let registered = false;

/** Registrerar typsnitten för PDF-export. Filerna ligger i public/fonts. */
export function registerPdfFonts(origin: string) {
  if (registered) return;
  Font.register({
    family: "Inter",
    fonts: [
      { src: `${origin}/fonts/inter-latin-400-normal.woff`, fontWeight: 400 },
      { src: `${origin}/fonts/inter-latin-500-normal.woff`, fontWeight: 500 },
      { src: `${origin}/fonts/inter-latin-600-normal.woff`, fontWeight: 600 },
      { src: `${origin}/fonts/inter-latin-700-normal.woff`, fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Newsreader",
    fonts: [
      { src: `${origin}/fonts/newsreader-latin-400-normal.woff`, fontWeight: 400 },
      { src: `${origin}/fonts/newsreader-latin-400-italic.woff`, fontWeight: 400, fontStyle: "italic" },
      { src: `${origin}/fonts/newsreader-latin-500-normal.woff`, fontWeight: 500 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}

export const pdfColors = {
  ink: "#2B2B2B",
  muted: "#5C6B61",
  subtle: "#696e69",
  line: "#e4ded3",
  forest: "#0E3D29",
  forestLight: "#EDF3EC",
  canvas: "#F9F7F2",
  gold: "#75642f",
  goldLine: "#c9b98f",
};
