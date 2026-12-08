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
  ink: "#1c1f1d",
  muted: "#5b605c",
  subtle: "#868b86",
  line: "#e4ded3",
  forest: "#1f3a2e",
  forestLight: "#eef3ef",
  canvas: "#fbf9f4",
  gold: "#8a7647",
  goldLine: "#c9b98f",
};
