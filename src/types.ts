export type FontStyle = "sans" | "serif" | "display" | "handwritten";
export type LayoutStyle = "minimal" | "editorial" | "split" | "polaroid";
export type BorderStyle = "none" | "thin" | "double" | "elegant";

export interface ColorPalette {
  id: string;
  name: string;
  bg: string;          // Tailwind bg class
  cardBg: string;      // Tailwind bg class for cards
  text: string;        // Tailwind text color class
  accent: string;      // Accent hex color
  accentBg: string;    // Accent background Tailwind class
  accentText: string;  // Accent text color Tailwind class
  mutedText: string;   // Muted text color class
}

export interface PostConfig {
  cafeName: string;
  headline: string;
  subheading: string;
  promoDetails: string;
  ctaText: string;
  fontStyle: FontStyle;
  layoutStyle: LayoutStyle;
  borderStyle: BorderStyle;
  imageBrightness: number; // 0 to 100
  imageBlur: number;       // 0 to 20
  showOverlay: boolean;
  selectedPaletteId: string;
  customLogoIcon: string;  // e.g., 'coffee', 'cup', 'heart', 'sparkles'
}

export interface GeneratedCaption {
  captionText: string;
  hashtags: string[];
  marketingSlogan: string;
}
