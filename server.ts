import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Gemini Caption Generation
  app.post("/api/generate-captions", async (req, res) => {
    try {
      const { cafeName, headline, subheading, promoDetails, tone } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not configured. Please set it in the Secrets panel."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `You are a professional social media marketing expert for high-end boutique coffee shops.
Please write 3 engaging, premium Instagram captions for our upcoming promotion.

Here are the details:
- Café Name: ${cafeName || "Our Coffee Shop"}
- Main Headline: "${headline || "Freshly Brewed Happiness"}"
- Subheading / Promotion: "${subheading || "Buy 1 Get 1 Free This Weekend"}"
- Additional Promo Details: "${promoDetails || "Available all day Saturday and Sunday"}"
- Preferred Tone: "${tone || "Warm & Cozy"}"

Your output must be in JSON format matching this schema:
{
  "captions": [
    {
      "captionText": "string - The main body of the caption. Use line breaks, appealing formatting, emojis, and a strong call-to-action.",
      "hashtags": ["string - relevant hashtags, including coffee, local coffee, and the custom theme"],
      "marketingSlogan": "string - a short, punchy marketing phrase under 50 characters"
    }
  ]
}

Ensure the captions are highly engaging, speak directly to coffee lovers, highlight the warm and cozy aesthetic, and invite them to visit. Return ONLY the valid JSON, no markdown code blocks or extra text outside of the JSON structure.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const textOutput = response.text || "{}";
      const result = JSON.parse(textOutput.trim());
      res.json(result);
    } catch (error: any) {
      console.error("Error calling Gemini API:", error);
      res.status(500).json({ error: error.message || "Failed to generate captions" });
    }
  });

  // Serve static assets from `/src/assets` if requested or accessible.
  app.use("/assets", express.static(path.join(process.cwd(), "src/assets")));
  app.use("/src/assets", express.static(path.join(process.cwd(), "src/assets")));

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
