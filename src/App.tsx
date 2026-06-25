import { useState, useRef, useEffect } from "react";
import { 
  Coffee, 
  Heart, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  RotateCcw, 
  Palette, 
  Type, 
  Image as ImageIcon, 
  FileText, 
  Layout, 
  Instagram, 
  Smartphone, 
  Sparkle, 
  MapPin, 
  SlidersHorizontal, 
  ArrowRight,
  BookOpen,
  Tag,
  ChevronRight,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PostConfig, FontStyle, LayoutStyle, BorderStyle, ColorPalette, GeneratedCaption } from "./types";

const COFFEE_IMAGE_PATH = "/src/assets/images/coffee_cup_1782289775560.jpg";

// Predefined exquisite color palettes for a premium, cozy café vibe
const PALETTES: ColorPalette[] = [
  {
    id: "warm-latte",
    name: "Warm Latte (Classic)",
    bg: "bg-[#FDFBF7]",
    cardBg: "bg-[#F5EFE6]",
    text: "text-[#3F2305]",
    accent: "#783F04",
    accentBg: "bg-[#783F04]",
    accentText: "text-[#FDFBF7]",
    mutedText: "text-[#6F4E37]",
  },
  {
    id: "mocha-dark",
    name: "Mocha Dark (Elegant)",
    bg: "bg-[#1A120B]",
    cardBg: "bg-[#2C1E11]",
    text: "text-[#F5EFE6]",
    accent: "#D5B496",
    accentBg: "bg-[#D5B496]",
    accentText: "text-[#1A120B]",
    mutedText: "text-[#AF9B89]",
  },
  {
    id: "creamy-matcha",
    name: "Creamy Matcha (Earthy)",
    bg: "bg-[#F3F4ED]",
    cardBg: "bg-[#E5E7EB]",
    text: "text-[#2B3A2C]",
    accent: "#556B2F",
    accentBg: "bg-[#82954B]",
    accentText: "text-[#FDFBF7]",
    mutedText: "text-[#6A7B5F]",
  },
  {
    id: "cozy-honey",
    name: "Cozy Honey (Warm)",
    bg: "bg-[#FFFDF0]",
    cardBg: "bg-[#FDF6CD]",
    text: "text-[#2B1B17]",
    accent: "#D28D2B",
    accentBg: "bg-[#D28D2B]",
    accentText: "text-[#FFFDF0]",
    mutedText: "text-[#825A2C]",
  },
  {
    id: "vintage-velvet",
    name: "Rose Velvet (Romantic)",
    bg: "bg-[#FAF3F0]",
    cardBg: "bg-[#F1DEC9]",
    text: "text-[#4A2E2B]",
    accent: "#9E473C",
    accentBg: "bg-[#9E473C]",
    accentText: "text-[#FAF3F0]",
    mutedText: "text-[#B88E8D]",
  },
];

const DEFAULT_CONFIG: PostConfig = {
  cafeName: "The Roast & Ripple",
  headline: "Freshly Brewed Happiness",
  subheading: "Buy 1 Get 1 Free This Weekend",
  promoDetails: "Offer valid on all espresso beverages. Sat & Sun, 8 AM - 4 PM.",
  ctaText: "Show this post at checkout to redeem",
  fontStyle: "serif",
  layoutStyle: "minimal",
  borderStyle: "elegant",
  imageBrightness: 85,
  imageBlur: 0,
  showOverlay: true,
  selectedPaletteId: "warm-latte",
  customLogoIcon: "coffee",
};

export default function App() {
  const [config, setConfig] = useState<PostConfig>(DEFAULT_CONFIG);
  const [format, setFormat] = useState<"square" | "story">("square"); // square: 1:1, story: 9:16
  const [activeTab, setActiveTab] = useState<"text" | "design" | "ai">("text");
  
  // AI State
  const [aiTone, setAiTone] = useState<string>("Warm & Cozy");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCaptions, setGeneratedCaptions] = useState<GeneratedCaption[]>([]);
  const [selectedCaptionIndex, setSelectedCaptionIndex] = useState<number>(0);
  const [aiError, setAiError] = useState<string | null>(null);
  
  // Feedback states
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [copiedHashtags, setCopiedHashtags] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);

  const activePalette = PALETTES.find(p => p.id === config.selectedPaletteId) || PALETTES[0];

  // Auto-generate initial captions once on mount
  useEffect(() => {
    generateInitialCaptions();
  }, []);

  const generateInitialCaptions = async () => {
    setIsGenerating(true);
    setAiError(null);
    try {
      const response = await fetch("/api/generate-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cafeName: config.cafeName,
          headline: config.headline,
          subheading: config.subheading,
          promoDetails: config.promoDetails,
          tone: aiTone,
        }),
      });
      const data = await response.json();
      if (data.captions && data.captions.length > 0) {
        setGeneratedCaptions(data.captions);
        setSelectedCaptionIndex(0);
      } else if (data.error) {
        setAiError(data.error);
      }
    } catch (err: any) {
      console.error(err);
      setAiError("Failed to connect to the generator. Make sure your GEMINI_API_KEY is configured.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = (text: string, type: "caption" | "hashtags") => {
    navigator.clipboard.writeText(text);
    if (type === "caption") {
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    } else {
      setCopiedHashtags(true);
      setTimeout(() => setCopiedHashtags(false), 2000);
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  // HTML canvas export handler (high-quality download)
  const handleDownload = async () => {
    setExporting(true);
    
    // Create an offscreen canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setExporting(false);
      return;
    }

    // Set resolutions: Square (1080x1080) or Story (1080x1920)
    const width = 1080;
    const height = format === "square" ? 1080 : 1920;
    canvas.width = width;
    canvas.height = height;

    // Load the background coffee cup image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = COFFEE_IMAGE_PATH;

    img.onload = () => {
      // 1. Draw solid background based on the palette
      ctx.fillStyle = activePalette.id === "mocha-dark" ? "#1A120B" : "#FDFBF7";
      ctx.fillRect(0, 0, width, height);

      // Helper values
      const pad = 60;
      const innerW = width - pad * 2;
      const innerH = height - pad * 2;

      // 2. Render Image based on Layout style
      const drawImageCover = (x: number, y: number, w: number, h: number, brightnessVal: number, blurVal: number) => {
        ctx.save();
        
        // Draw image keeping ratio (cover effect)
        const imgRatio = img.width / img.height;
        const targetRatio = w / h;
        let sWidth = img.width;
        let sHeight = img.height;
        let sx = 0;
        let sy = 0;

        if (imgRatio > targetRatio) {
          sWidth = img.height * targetRatio;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / targetRatio;
          sy = (img.height - sHeight) / 2;
        }

        ctx.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);

        // Filters (brightness & overlay)
        ctx.fillStyle = `rgba(0, 0, 0, ${1 - brightnessVal / 100})`;
        ctx.fillRect(x, y, w, h);

        if (config.showOverlay) {
          // Subtle warm tint matching theme
          ctx.fillStyle = activePalette.id === "creamy-matcha" 
            ? "rgba(85, 107, 47, 0.15)" 
            : activePalette.id === "vintage-velvet"
            ? "rgba(158, 71, 60, 0.12)"
            : "rgba(120, 63, 4, 0.12)";
          ctx.fillRect(x, y, w, h);
        }

        ctx.restore();
      };

      // 3. Setup Fonts
      const headingFont = config.fontStyle === "serif" 
        ? "italic 700 64px 'Playfair Display', Georgia, serif" 
        : config.fontStyle === "display"
        ? "bold 64px 'Space Grotesk', sans-serif"
        : "bold 60px 'Inter', sans-serif";

      const bodyFont = "500 24px 'Inter', sans-serif";
      const subheadingFont = config.fontStyle === "serif" 
        ? "italic 600 36px 'Playfair Display', Georgia, serif" 
        : "600 34px 'Space Grotesk', sans-serif";

      const logoFont = "bold 26px 'Space Grotesk', sans-serif";

      // 4. Implement layout drawings
      if (config.layoutStyle === "minimal") {
        // Full Image Cover
        drawImageCover(0, 0, width, height, config.imageBrightness, config.imageBlur);

        // Overlay text
        ctx.textAlign = "center";
        
        // Draw elegant border if selected
        if (config.borderStyle !== "none") {
          ctx.strokeStyle = activePalette.id === "mocha-dark" ? "#D5B496" : "#FAF3F0";
          ctx.lineWidth = config.borderStyle === "double" ? 4 : 2;
          ctx.strokeRect(pad, pad, innerW, innerH);
          if (config.borderStyle === "double") {
            ctx.strokeRect(pad + 10, pad + 10, innerW - 20, innerH - 20);
          }
        }

        // Cafe Name/Logo
        ctx.fillStyle = "#FFFFFF";
        ctx.font = logoFont;
        ctx.fillText(config.cafeName.toUpperCase(), width / 2, pad + 80);

        // Simple star or flower separator below logo
        ctx.fillStyle = activePalette.accent;
        ctx.font = "24px sans-serif";
        ctx.fillText("✦  ✦  ✦", width / 2, pad + 130);

        // Headline & sub text positioned at bottom
        ctx.fillStyle = "#FFFFFF";
        ctx.font = headingFont;
        wrapAndDrawText(ctx, `“${config.headline}”`, width / 2, height / 2 - 20, 900, 76);

        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#D5B496" : "#FDFBF7";
        ctx.font = subheadingFont;
        wrapAndDrawText(ctx, config.subheading, width / 2, height / 2 + 140, 900, 48);

        // CTA Banner
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(width / 2 - 400, height - 190, 800, 80);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.strokeRect(width / 2 - 400, height - 190, 800, 80);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 20px 'Inter', sans-serif";
        ctx.fillText(config.ctaText.toUpperCase(), width / 2, height - 142);

      } else if (config.layoutStyle === "editorial") {
        // Inner Image Inset
        const borderPadding = 120;
        const imgH = height * 0.45;
        
        // Background card fill
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#2C1E11" : "#FAF6F0";
        ctx.fillRect(0, 0, width, height);

        // Elegant frame
        ctx.strokeStyle = activePalette.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(40, 40, width - 80, height - 80);

        // Draw Inset Image
        drawImageCover(80, 80, width - 160, imgH, config.imageBrightness, config.imageBlur);

        // Editorial Content below Image
        ctx.textAlign = "center";
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#F5EFE6" : "#3F2305";

        // Cafe Brand
        ctx.font = "italic 32px 'Playfair Display', serif";
        ctx.fillText(config.cafeName, width / 2, imgH + 160);

        // Headline
        ctx.font = headingFont;
        wrapAndDrawText(ctx, config.headline, width / 2, imgH + 240, 850, 72);

        // Divider
        ctx.strokeStyle = activePalette.accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 150, imgH + 340);
        ctx.lineTo(width / 2 + 150, imgH + 340);
        ctx.stroke();

        // Subheading
        ctx.font = subheadingFont;
        ctx.fillStyle = activePalette.accent;
        wrapAndDrawText(ctx, config.subheading, width / 2, imgH + 400, 850, 46);

        // CTA
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#AF9B89" : "#6F4E37";
        ctx.font = "italic 22px 'Playfair Display', serif";
        ctx.fillText(config.ctaText, width / 2, height - 120);

      } else if (config.layoutStyle === "split") {
        // Split Layout: Top Solid Solid, Bottom Image
        const splitY = height * 0.45;

        // Top Solid Block
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#2C1E11" : "#F5EFE6";
        ctx.fillRect(0, 0, width, splitY);

        // Draw Image Bottom
        drawImageCover(0, splitY, width, height - splitY, config.imageBrightness, config.imageBlur);

        // Draw top content
        ctx.textAlign = "center";
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#F5EFE6" : "#3F2305";

        // Cafe Brand
        ctx.font = logoFont;
        ctx.fillText(config.cafeName.toUpperCase(), width / 2, 70);

        // Headline
        ctx.font = headingFont;
        wrapAndDrawText(ctx, config.headline, width / 2, 160, 900, 72);

        // Accent badge for subheading on the image overlap
        ctx.fillStyle = activePalette.accent;
        const badgeW = 700;
        const badgeH = 80;
        ctx.fillRect(width / 2 - badgeW / 2, splitY - badgeH / 2, badgeW, badgeH);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 24px 'Space Grotesk', sans-serif";
        ctx.fillText(config.subheading.toUpperCase(), width / 2, splitY + 8);

        // CTA centered at bottom
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 20px 'Inter', sans-serif";
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = 4;
        ctx.fillText(config.ctaText.toUpperCase(), width / 2, height - 80);
        ctx.shadowBlur = 0; // reset shadow

      } else if (config.layoutStyle === "polaroid") {
        // Polaroid Style Card
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#221A15" : "#FAF8F5";
        ctx.fillRect(0, 0, width, height);

        // Subtle polaroid drop shadows
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#2E241F" : "#F3EFE9";
        ctx.fillRect(80, 80, width - 160, height - 200);

        // Main Image Frame
        const pImgH = height * 0.52;
        drawImageCover(120, 120, width - 240, pImgH, config.imageBrightness, config.imageBlur);

        // Polaroid handwritten-style captions at bottom
        ctx.textAlign = "center";
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#FAF8F5" : "#3F2305";

        // Handwritten-vibe headline
        ctx.font = "italic 48px 'Playfair Display', serif";
        wrapAndDrawText(ctx, config.headline, width / 2, pImgH + 200, 800, 56);

        // Subtitle/Offer
        ctx.font = "italic 30px 'Playfair Display', serif";
        ctx.fillStyle = activePalette.accent;
        ctx.fillText(config.subheading, width / 2, pImgH + 280);

        // Mini Brand Label in corner
        ctx.textAlign = "right";
        ctx.font = "bold 18px 'Space Grotesk', sans-serif";
        ctx.fillStyle = activePalette.id === "mocha-dark" ? "#AF9B89" : "#8C7A6B";
        ctx.fillText(`☕  ${config.cafeName.toUpperCase()}`, width - 120, height - 70);
      }

      // 5. Trigger download
      const filename = `coffee_shop_promo_${format}_${Date.now()}.jpg`;
      const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      link.click();

      setExporting(false);
    };

    img.onerror = () => {
      alert("Failed to load coffee cup image background for export.");
      setExporting(false);
    };
  };

  // Helper function to handle word wrapping on canvas
  const wrapAndDrawText = (
    ctx: CanvasRenderingContext2D, 
    text: string, 
    x: number, 
    y: number, 
    maxWidth: number, 
    lineHeight: number
  ) => {
    const words = text.split(" ");
    let line = "";
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + " ";
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  };

  return (
    <div className={`min-h-screen ${activePalette.bg} ${activePalette.text} font-sans transition-all duration-300`}>
      {/* Visual Header */}
      <header className="border-b border-stone-200/60 backdrop-blur-md sticky top-0 z-50 bg-white/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-950 text-amber-100 shadow-sm">
              <Coffee className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold tracking-tight text-stone-900 flex items-center gap-2">
                Café Promotion Customizer
                <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-mono font-medium">Full Stack v2</span>
              </h1>
              <p className="text-xs text-stone-500">Design gorgeous social posts & generate captions using Gemini AI</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Config
            </button>
            <span className="h-5 w-[1px] bg-stone-200"></span>
            <div className="flex items-center gap-1 text-[11px] font-mono bg-stone-100 px-2.5 py-1 rounded-md text-stone-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
              LIVE PREVIEW READY
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL - CONTROLS & CAPTIONS */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Nav Tabs */}
            <div className="bg-white p-1.5 rounded-xl shadow-sm border border-stone-200/50 flex gap-1">
              <button
                onClick={() => setActiveTab("text")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === "text" 
                    ? "bg-amber-950 text-white shadow-sm" 
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-950"
                }`}
              >
                <Type className="w-4 h-4" />
                Text & Content
              </button>
              <button
                onClick={() => setActiveTab("design")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === "design" 
                    ? "bg-amber-950 text-white shadow-sm" 
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-950"
                }`}
              >
                <Palette className="w-4 h-4" />
                Aesthetics & Layout
              </button>
              <button
                onClick={() => setActiveTab("ai")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all relative ${
                  activeTab === "ai" 
                    ? "bg-amber-950 text-white shadow-sm" 
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-950"
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                AI Social Caption
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              </button>
            </div>

            {/* Content Windows */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200/50 min-h-[420px] transition-all">
              <AnimatePresence mode="wait">
                
                {/* TAB 1: TEXT & CONTENT */}
                {activeTab === "text" && (
                  <motion.div
                    key="text-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-stone-900 mb-1">Cafe Details & Copy</h3>
                      <p className="text-xs text-stone-500">Write the copy and headlines for your promotion overlay.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1.5">Cafe Brand Name</label>
                        <input
                          type="text"
                          value={config.cafeName}
                          onChange={(e) => setConfig({ ...config, cafeName: e.target.value })}
                          className="w-full text-sm border border-stone-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-amber-900/10 focus:border-amber-900 outline-none text-stone-900 font-medium"
                          placeholder="e.g., Cozy Mug Café"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1.5">Call To Action Text</label>
                        <input
                          type="text"
                          value={config.ctaText}
                          onChange={(e) => setConfig({ ...config, ctaText: e.target.value })}
                          className="w-full text-sm border border-stone-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-amber-900/10 focus:border-amber-900 outline-none text-stone-900"
                          placeholder="e.g., Show this post to barista"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1.5">Main Post Headline</label>
                      <input
                        type="text"
                        value={config.headline}
                        onChange={(e) => setConfig({ ...config, headline: e.target.value })}
                        className="w-full text-sm border border-stone-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-amber-900/10 focus:border-amber-900 outline-none text-stone-900 font-semibold"
                        placeholder="e.g., Freshly Brewed Happiness"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1.5">Subheading / Primary Promo Offer</label>
                      <input
                        type="text"
                        value={config.subheading}
                        onChange={(e) => setConfig({ ...config, subheading: e.target.value })}
                        className="w-full text-sm border border-stone-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-amber-900/10 focus:border-amber-900 outline-none text-stone-900"
                        placeholder="e.g., Buy 1 Get 1 Free This Weekend"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 mb-1.5">Additional Promotion Details (For captions/fine print)</label>
                      <textarea
                        value={config.promoDetails}
                        onChange={(e) => setConfig({ ...config, promoDetails: e.target.value })}
                        rows={3}
                        className="w-full text-sm border border-stone-200 rounded-lg px-3.5 py-2 focus:ring-2 focus:ring-amber-900/10 focus:border-amber-900 outline-none text-stone-900 leading-relaxed"
                        placeholder="e.g., Offer valid on all size drinks. Saturday and Sunday only."
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-100/60 flex items-start gap-2.5">
                      <Sparkle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-semibold text-amber-900">Cozy Design Tip</h4>
                        <p className="text-[11px] text-amber-800/85 mt-0.5 leading-relaxed">
                          Keep your main headline short and catchy! Serifs look spectacular for relaxed words like "Happiness" and "Warm", while display fonts command attention.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 2: DESIGN & AESTHETICS */}
                {activeTab === "design" && (
                  <motion.div
                    key="design-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-6"
                  >
                    {/* Layout Selector */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400 mb-2">1. Select Creative Layout</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: "minimal", name: "Classic Overlay", desc: "Full overlay text over warm steam" },
                          { id: "editorial", name: "Editorial Cover", desc: "High-end magazine border design" },
                          { id: "split", name: "Modern Split-Screen", desc: "Solid layout on top, photo below" },
                          { id: "polaroid", name: "Retro Polaroid", desc: "Warm nostalgic border frame" }
                        ].map((item) => (
                          <button
                            key={item.id}
                            onClick={() => setConfig({ ...config, layoutStyle: item.id as LayoutStyle })}
                            className={`p-3.5 rounded-xl border text-left transition-all ${
                              config.layoutStyle === item.id 
                                ? "border-amber-900 bg-amber-50/40 shadow-sm" 
                                : "border-stone-200 hover:border-stone-300 bg-white"
                            }`}
                          >
                            <span className="block text-xs font-bold text-stone-900">{item.name}</span>
                            <span className="block text-[10px] text-stone-500 mt-1">{item.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Palette Selector */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400 mb-2">2. Visual Color Theme</h4>
                      <div className="flex flex-wrap gap-2">
                        {PALETTES.map((palette) => (
                          <button
                            key={palette.id}
                            onClick={() => setConfig({ ...config, selectedPaletteId: palette.id })}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all ${
                              config.selectedPaletteId === palette.id
                                ? "border-stone-900 bg-stone-900 text-white"
                                : "border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700"
                            }`}
                          >
                            <span className="flex gap-1">
                              <span className="w-2.5 h-2.5 rounded-full border border-stone-300" style={{ backgroundColor: palette.accent }}></span>
                            </span>
                            {palette.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Typography Style Selector */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400 mb-2">3. Typography Style</h4>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: "serif", name: "Elegant Serif", fontClass: "font-serif" },
                          { id: "display", name: "Tech Display", fontClass: "font-display" },
                          { id: "sans", name: "Modern Sans", fontClass: "font-sans" },
                        ].map((font) => (
                          <button
                            key={font.id}
                            onClick={() => setConfig({ ...config, fontStyle: font.id as FontStyle })}
                            className={`py-2 px-3 rounded-lg border text-center transition-all ${
                              config.fontStyle === font.id
                                ? "border-amber-900 bg-amber-50/20 text-amber-950 font-semibold"
                                : "border-stone-200 hover:border-stone-300 text-stone-600"
                            }`}
                          >
                            <span className={`block text-xs ${font.fontClass}`}>Aa</span>
                            <span className="text-[10px] mt-0.5 block font-normal text-stone-500">{font.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Image Settings */}
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400 mb-3">4. Graphic Fine-Tuning</h4>
                      
                      <div className="space-y-4 bg-stone-50/50 p-4 rounded-xl border border-stone-200/40">
                        {/* Brightness */}
                        <div>
                          <div className="flex justify-between text-xs text-stone-600 mb-1">
                            <span>Image Contrast / Brightness</span>
                            <span className="font-mono">{config.imageBrightness}%</span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="100"
                            value={config.imageBrightness}
                            onChange={(e) => setConfig({ ...config, imageBrightness: Number(e.target.value) })}
                            className="w-full accent-amber-950"
                          />
                        </div>

                        {/* Border style */}
                        <div>
                          <span className="block text-xs text-stone-600 mb-1.5">Geometric Border Accent</span>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              { id: "none", label: "No Border" },
                              { id: "thin", label: "Classic Single" },
                              { id: "double", label: "Grand Double" },
                            ].map((b) => (
                              <button
                                key={b.id}
                                onClick={() => setConfig({ ...config, borderStyle: b.id as BorderStyle })}
                                className={`text-[10px] py-1 px-2.5 rounded-md border text-center ${
                                  config.borderStyle === b.id
                                    ? "bg-amber-950 text-white border-amber-950"
                                    : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
                                }`}
                              >
                                {b.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Extra checkboxes */}
                        <div className="flex flex-wrap gap-4 pt-1.5 border-t border-stone-200/50">
                          <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-600 select-none">
                            <input
                              type="checkbox"
                              checked={config.showOverlay}
                              onChange={(e) => setConfig({ ...config, showOverlay: e.target.checked })}
                              className="rounded border-stone-300 text-amber-900 focus:ring-amber-900"
                            />
                            Apply Soft Coziness Overlay Tint
                          </label>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 3: AI CAPTION GENERATOR */}
                {activeTab === "ai" && (
                  <motion.div
                    key="ai-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-5"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-sm font-semibold text-stone-900 mb-1 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-600" />
                          Gemini AI Social Writer
                        </h3>
                        <p className="text-xs text-stone-500">Generate high-converting boutique social captions based on your current promo values.</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200/60">
                      <span className="text-xs text-stone-500 flex items-center gap-1 shrink-0 py-1">Choose AI Tone Vibe:</span>
                      {["Warm & Cozy", "Energetic Vibe", "Witty & Playful", "Sophisticated", "Minimalist"].map((tone) => (
                        <button
                          key={tone}
                          onClick={() => setAiTone(tone)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                            aiTone === tone
                              ? "bg-amber-950 text-white shadow-sm"
                              : "bg-white hover:bg-stone-100 text-stone-700 border border-stone-200"
                          }`}
                        >
                          {tone}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={generateInitialCaptions}
                      disabled={isGenerating}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-amber-950 text-white font-bold rounded-xl text-xs hover:bg-amber-900 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Brewing Perfect Copy with Gemini...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Generate Custom Copy / Instagram Descriptions
                        </>
                      )}
                    </button>

                    {aiError && (
                      <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-100">
                        {aiError}
                      </div>
                    )}

                    {/* Captions Display */}
                    {generatedCaptions.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-stone-400">Generated Options ({generatedCaptions.length})</h4>
                          <div className="flex gap-1.5">
                            {generatedCaptions.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setSelectedCaptionIndex(idx)}
                                className={`w-6 h-6 rounded-md text-[11px] font-bold ${
                                  selectedCaptionIndex === idx
                                    ? "bg-amber-950 text-white"
                                    : "bg-stone-100 hover:bg-stone-200 text-stone-600"
                                }`}
                              >
                                {idx + 1}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bg-amber-50/20 rounded-xl p-4 border border-amber-900/10 space-y-3">
                          <p className="text-xs text-stone-700 italic font-medium">
                            “ {generatedCaptions[selectedCaptionIndex]?.marketingSlogan} ”
                          </p>
                          <div className="h-[1px] bg-stone-200/50"></div>
                          <p className="text-xs text-stone-600 whitespace-pre-wrap leading-relaxed">
                            {generatedCaptions[selectedCaptionIndex]?.captionText}
                          </p>
                          <div className="text-xs text-amber-900/80 font-mono">
                            {generatedCaptions[selectedCaptionIndex]?.hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(" ")}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleCopyText(generatedCaptions[selectedCaptionIndex].captionText, "caption")}
                            className="flex items-center justify-center gap-1.5 py-2 border border-stone-200 hover:border-stone-300 text-stone-700 rounded-lg text-xs font-semibold bg-stone-50/50 transition-colors"
                          >
                            {copiedCaption ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedCaption ? "Copied Caption!" : "Copy Caption"}
                          </button>
                          <button
                            onClick={() => handleCopyText(generatedCaptions[selectedCaptionIndex].hashtags.join(" "), "hashtags")}
                            className="flex items-center justify-center gap-1.5 py-2 border border-stone-200 hover:border-stone-300 text-stone-700 rounded-lg text-xs font-semibold bg-stone-50/50 transition-colors"
                          >
                            {copiedHashtags ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedHashtags ? "Copied Hashtags!" : "Copy Hashtags"}
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </div>

          {/* RIGHT PANEL - INSTAGRAM POST PREVIEW & DOWNLOAD */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Format toggle (Feed vs Story) */}
            <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-stone-200/50 shadow-sm">
              <span className="text-xs font-bold text-stone-900">Render Aspect Ratio</span>
              <div className="flex gap-1 bg-stone-100 p-1 rounded-lg">
                <button
                  onClick={() => setFormat("square")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    format === "square" 
                      ? "bg-white text-stone-900 shadow-sm" 
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Layout className="w-3.5 h-3.5" />
                  Square Feed (1:1)
                </button>
                <button
                  onClick={() => setFormat("story")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    format === "story" 
                      ? "bg-white text-stone-900 shadow-sm" 
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Stories (9:16)
                </button>
              </div>
            </div>

            {/* Simulated Instagram Post Window */}
            <div className="bg-white rounded-3xl overflow-hidden border border-stone-200/50 shadow-lg">
              
              {/* Insta Header */}
              <div className="px-4 py-3 flex justify-between items-center border-b border-stone-100 bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-950 flex items-center justify-center text-amber-100 font-mono text-sm font-bold">
                    {config.cafeName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-stone-950 flex items-center gap-1">
                      {config.cafeName}
                      <Check className="w-3 h-3 text-sky-500 fill-sky-500" />
                    </div>
                    <div className="text-[10px] text-stone-500 flex items-center gap-0.5">
                      <MapPin className="w-2.5 h-2.5 inline text-stone-400" />
                      Premium Cozy Café Atmosphere
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full"></div>
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full"></div>
                  <div className="w-1.5 h-1.5 bg-stone-400 rounded-full"></div>
                </div>
              </div>

              {/* POST CONTAINER WITH ASPECT RATIO CONTROLLER */}
              <div className="bg-stone-50 p-4 flex justify-center items-center">
                <div 
                  className={`w-full max-w-sm rounded-2xl overflow-hidden shadow-md relative border border-stone-200/40 select-none transition-all duration-300 ${
                    format === "square" ? "aspect-square" : "aspect-[9/16]"
                  }`}
                >
                  {/* CANVAS RENDER VIEWPORT */}
                  <div className={`w-full h-full relative flex flex-col justify-between overflow-hidden bg-[#FAF6F0] text-[#3F2305] ${activePalette.text}`}>
                    
                    {/* FULL BACKGROUND PHOTO IN MINIMAL STYLE */}
                    {config.layoutStyle === "minimal" && (
                      <>
                        {/* Background coffee cup image */}
                        <img 
                          src={COFFEE_IMAGE_PATH} 
                          alt="Premium Coffee" 
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover select-none transition-all duration-300 pointer-events-none"
                          style={{
                            filter: `brightness(${config.imageBrightness}%) blur(${config.imageBlur}px)`
                          }}
                        />

                        {/* Theme tint Overlay overlay */}
                        {config.showOverlay && (
                          <div className={`absolute inset-0 pointer-events-none mix-blend-multiply opacity-25 ${
                            activePalette.id === "creamy-matcha" 
                              ? "bg-emerald-950" 
                              : activePalette.id === "vintage-velvet"
                              ? "bg-rose-950"
                              : "bg-amber-950"
                          }`} />
                        )}

                        {/* Geometric border accent */}
                        {config.borderStyle !== "none" && (
                          <div className={`absolute inset-4 border pointer-events-none z-10 ${
                            config.borderStyle === "double" ? "border-double border-4" : "border-thin border-1"
                          } ${
                            activePalette.id === "mocha-dark" ? "border-[#D5B496]/50" : "border-white/50"
                          }`} />
                        )}

                        {/* Top Accent Cafe Label */}
                        <div className="relative z-10 pt-8 px-6 text-center">
                          <p className={`text-[10px] font-mono tracking-[0.25em] text-white/90 drop-shadow-sm font-semibold flex items-center justify-center gap-1.5`}>
                            <Coffee className="w-3.5 h-3.5" />
                            {config.cafeName.toUpperCase()}
                          </p>
                          <div className="w-8 h-[1px] bg-white/40 mx-auto mt-2"></div>
                        </div>

                        {/* Bottom Text and details */}
                        <div className="relative z-10 pb-8 px-6 text-center space-y-4">
                          <h2 className={`text-2xl font-bold tracking-tight text-white leading-tight drop-shadow-md px-1 ${
                            config.fontStyle === "serif" ? "font-serif italic" : config.fontStyle === "display" ? "font-display" : "font-sans"
                          }`}>
                            “{config.headline}”
                          </h2>
                          <p className={`text-xs font-semibold text-white/95 px-2.5 py-1 inline-block rounded-md tracking-wide ${activePalette.accentBg} ${activePalette.accentText} shadow-sm`}>
                            {config.subheading}
                          </p>
                          
                          {/* Premium CTA banner inside the image */}
                          <div className="pt-2">
                            <div className="py-2.5 px-3 bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl">
                              <span className="block text-[9px] font-mono uppercase tracking-widest text-white/80">{config.ctaText}</span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {/* EDITORIAL COVER DESIGN STYLE */}
                    {config.layoutStyle === "editorial" && (
                      <div className={`w-full h-full flex flex-col justify-between p-5 relative ${activePalette.id === "mocha-dark" ? "bg-[#1C130D]" : "bg-[#FAF7F2]"} border-4 border-amber-950/10`}>
                        {/* Decorative editorial outer border */}
                        <div className="absolute inset-2 border border-stone-200/40 pointer-events-none" />

                        {/* Image section */}
                        <div className="relative w-full h-[45%] overflow-hidden rounded-xl bg-stone-200 border border-stone-300/30">
                          <img 
                            src={COFFEE_IMAGE_PATH} 
                            alt="Boutique Coffee" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            style={{
                              filter: `brightness(${config.imageBrightness}%)`
                            }}
                          />
                        </div>

                        {/* Bottom Magazine-style typography content */}
                        <div className="flex flex-col items-center text-center space-y-2 pb-2">
                          <span className={`text-[10px] font-mono tracking-[0.3em] font-bold ${activePalette.id === "mocha-dark" ? "text-stone-400" : "text-stone-500"}`}>
                            {config.cafeName.toUpperCase()}
                          </span>
                          
                          <h2 className={`text-xl font-bold tracking-tight text-stone-900 ${
                            config.fontStyle === "serif" ? "font-serif italic text-2xl" : config.fontStyle === "display" ? "font-display" : "font-sans"
                          } ${activePalette.text}`}>
                            {config.headline}
                          </h2>

                          <div className="w-12 h-[1px] bg-amber-950/20 my-1" />

                          <p className={`text-xs font-semibold tracking-wide text-amber-950 px-3 py-1 rounded-full ${activePalette.id === "mocha-dark" ? "bg-amber-900/10 text-[#D5B496]" : "bg-amber-100/40 text-amber-900"}`}>
                            {config.subheading}
                          </p>

                          <div className="pt-2 text-[9px] font-mono uppercase tracking-widest text-stone-400">
                            {config.ctaText}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MODERN SPLIT LAYOUT STYLE */}
                    {config.layoutStyle === "split" && (
                      <div className="w-full h-full flex flex-col justify-between">
                        {/* Top Solid Banner with clean typography */}
                        <div className={`p-5 text-center flex flex-col justify-center items-center space-y-2.5 h-[48%] ${
                          activePalette.id === "mocha-dark" ? "bg-[#291B10]" : "bg-[#F5EFE6]"
                        }`}>
                          <span className="text-[9px] font-mono tracking-[0.25em] text-amber-900/60 font-bold uppercase">
                            ☕ {config.cafeName}
                          </span>
                          
                          <h2 className={`text-lg font-bold tracking-tight leading-tight text-stone-900 ${
                            config.fontStyle === "serif" ? "font-serif italic text-xl" : config.fontStyle === "display" ? "font-display text-lg" : "font-sans"
                          } ${activePalette.text}`}>
                            {config.headline}
                          </h2>
                          
                          {/* Accent Pill */}
                          <div className={`text-[10px] font-bold tracking-wider px-3.5 py-1 text-white uppercase rounded-full ${activePalette.accentBg} shadow-sm`}>
                            {config.subheading}
                          </div>
                        </div>

                        {/* Bottom Image Area */}
                        <div className="h-[52%] w-full relative overflow-hidden">
                          <img 
                            src={COFFEE_IMAGE_PATH} 
                            alt="Premium Cup" 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            style={{ filter: `brightness(${config.imageBrightness}%)` }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                          
                          <span className="absolute bottom-4 left-0 right-0 text-center text-[10px] font-mono text-white/90 drop-shadow-md font-bold uppercase">
                            {config.ctaText}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* RETRO POLAROID LOOK */}
                    {config.layoutStyle === "polaroid" && (
                      <div className={`w-full h-full p-4 flex flex-col justify-between ${
                        activePalette.id === "mocha-dark" ? "bg-[#201712]" : "bg-[#FCFAF7]"
                      } border border-stone-200/40`}>
                        
                        {/* Polaroid White Photo frame */}
                        <div className={`p-2 pb-4 shadow-sm rounded-lg flex flex-col h-[75%] ${
                          activePalette.id === "mocha-dark" ? "bg-[#2F2117] text-white" : "bg-[#FAF7F2] text-stone-950"
                        }`}>
                          {/* Inner photo inside polaroid frame */}
                          <div className="w-full h-[85%] overflow-hidden rounded-md relative border border-stone-200/20">
                            <img 
                              src={COFFEE_IMAGE_PATH} 
                              alt="Polaroid Cup" 
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              style={{ filter: `brightness(${config.imageBrightness}%)` }}
                            />
                          </div>
                          
                          {/* Mini handwritten-style title inside photo border */}
                          <div className="text-center pt-2.5 font-serif italic text-xs text-stone-500 tracking-wide font-medium">
                            Cozy Moments, 2026
                          </div>
                        </div>

                        {/* Lower text block */}
                        <div className="text-center pb-2.5 flex flex-col items-center">
                          <h2 className="text-sm font-semibold tracking-tight text-stone-900 italic font-serif">
                            “{config.headline}”
                          </h2>
                          <p className="text-[10px] text-amber-700/80 font-bold mt-1">
                            ★ {config.subheading}
                          </p>
                          <span className="text-[8px] uppercase tracking-widest text-stone-400 mt-2 font-mono">
                            {config.ctaText}
                          </span>
                        </div>

                      </div>
                    )}

                  </div>
                </div>
              </div>

              {/* Insta Interaction Bar */}
              <div className="px-4 py-3 border-t border-stone-100 bg-white">
                <div className="flex justify-between items-center text-stone-700 mb-2">
                  <div className="flex gap-4 items-center">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500 cursor-pointer hover:scale-110 transition-transform" />
                    <MessageSquare className="w-5 h-5 text-stone-700" />
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-3.316 3 3 0 000 3.316zm0 0a3 3 0 100 3.316 3 3 0 000-3.316z"></path></svg>
                  </div>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path></svg>
                </div>
                
                {/* Insta Likes & Description */}
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-stone-900">Liked by specialty_coffee and 1,842 others</div>
                  <div>
                    <span className="font-bold text-stone-950 mr-1.5">{config.cafeName}</span>
                    <span className="text-stone-700">
                      {generatedCaptions[selectedCaptionIndex]?.captionText || "Customize your promotion and click Generate Social Caption to write creative, high-converting copy instantly!"}
                    </span>
                    <span className="text-stone-400 block mt-1 cursor-pointer hover:underline text-[10px]">View all 18 comments</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Direct Export Action Center */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-500 font-medium">Ready to post on Instagram?</span>
                <span className="text-amber-800 font-mono font-bold">{format.toUpperCase()} JPG</span>
              </div>

              <button
                onClick={handleDownload}
                disabled={exporting}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-amber-950 hover:bg-amber-900 active:scale-[0.99] text-white font-bold rounded-xl text-xs tracking-wider shadow-md transition-all disabled:opacity-50"
              >
                {exporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Preparing High-Res Render...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    DOWNLOAD EXQUISITE POST IMAGE
                  </>
                )}
              </button>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/40">
                <div className="flex gap-2 items-center">
                  <div className="p-1 rounded bg-amber-100 text-amber-900 shrink-0">
                    <Sparkle className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] text-stone-600 font-medium leading-normal">
                    This exports a pristine 1080x1080px (Square) or 1080x1920px (Story) photograph layout featuring real lattea art and warm café aesthetics.
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Cozy Footer */}
      <footer className="mt-20 border-t border-stone-200/60 py-8 bg-white text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Cafe Promotion Customizer. Powered by Gemini 3.5 Social Copywriter.</p>
          <div className="flex gap-4">
            <span className="hover:text-stone-800 transition-colors cursor-pointer">Privacy</span>
            <span className="hover:text-stone-800 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-stone-800 transition-colors cursor-pointer text-amber-900 font-medium">Boutique Cafe Kit</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
