import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface AskTutorRequestBody {
  questionText?: string;
  concept?: string;
  formula?: string;
  stepNumber?: number;
  stepExpression?: string;
  stepOperation?: string;
  stepRule?: string;
  finalAnswer?: string;
  mode?: string;
  userPrompt?: string;
  history?: Array<{ role: string; text: string }>;
}

const MODE_GUIDANCE: Record<string, string> = {
  simple: 'Explain in crystal-clear everyday school language (Class 1-8 appropriate) with zero intimidating jargon.',
  visual: 'Describe a concrete visual intuition (balance scale, rectangular tile area, fraction slices, or number-line jumps).',
  deep: 'Explain the underlying mathematical axiom or theorem that guarantees this step works in all cases.',
  examination: 'Show exactly how to present this step cleanly in a DAV/CBSE/NCERT school exam to protect step marks.',
  alternative: 'Show an alternative valid solving route or mental check without contradicting the core concept.',
  example: 'Provide a closely related parallel numerical example with clear steps and its verified answer.',
};

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/tutor/ask', async (req, res) => {
    const body = (req.body ?? {}) as AskTutorRequestBody;
    const userPrompt = String(body.userPrompt ?? '').trim();
    const questionText = String(body.questionText ?? '').trim();

    if (!userPrompt || !questionText) {
      res.status(400).json({ error: 'Both questionText and userPrompt are required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini tutor service requires GEMINI_API_KEY configured on the server.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const modeKey = String(body.mode ?? 'simple').toLowerCase();
      const modeInstruction = MODE_GUIDANCE[modeKey] ?? MODE_GUIDANCE.simple;
      const historyLines = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .map((h) => `${h.role === 'student' ? 'Student' : 'Tutor'}: ${String(h.text).slice(0, 400)}`)
            .join('\n')
        : '';

      const stepContext = body.stepNumber
        ? `Focused Step #${body.stepNumber}: "${body.stepExpression ?? ''}"\nOperation: ${body.stepOperation ?? ''}\nRule Used: ${body.stepRule ?? ''}`
        : 'Focused on overall problem reasoning.';

      const promptInput = [
        `Textbook Problem: ${questionText}`,
        `Concept: ${body.concept ?? 'School Mathematics'}`,
        `Formula / Theorem: ${body.formula ?? 'N/A'}`,
        `Verified Final Answer: ${body.finalAnswer ?? 'N/A'}`,
        stepContext,
        `Requested Explanation Mode (${modeKey}): ${modeInstruction}`,
        historyLines ? `Recent Conversation:\n${historyLines}` : '',
        `Student Question: ${userPrompt}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptInput,
        system_instruction:
          'You are a patient, mathematically rigorous DAV & NCERT school mathematics tutor (Classes 1-8). Focus strictly on WHY each step works, preserve exact signs/units/operations, avoid inventing outside textbook page citations, and keep your answer concise, clear, and encouraging.',
        store: false,
      });

      const answerText = (interaction.output_text ?? '').trim();
      if (!answerText) {
        res.status(502).json({ error: 'Tutor model returned an empty response.' });
        return;
      }

      res.json({ answer: answerText });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream tutor request failed.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Mathematics Lab 2.0 server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
