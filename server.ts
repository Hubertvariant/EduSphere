import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Server-side Translation Endpoint proxying Gemini API safely
app.post('/api/translate', async (req, res) => {
  try {
    const { text, targetLang } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({ error: 'Text and targetLang are required parameters.' });
    }

    const langName = targetLang === 'en' ? 'English' : targetLang === 'pt' ? 'Portuguese' : targetLang;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are a professional educational translator for school communication. Translate the following school message exactly into ${langName}. Preserve the polite tone. Return ONLY the translated text, with no wrappers, markdown, prefix, or explanations. Text: "${text}"`,
    });

    const translatedText = response.text?.trim() || text;
    res.json({ translatedText });
  } catch (error: any) {
    console.error('Translation server error:', error);
    res.status(500).json({ error: 'Failed to translate message via Gemini.', details: error.message });
  }
});

async function startServer() {
  // Vite dev server integration or static server
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DojoConnect server running on port ${PORT}`);
  });
}

startServer();
