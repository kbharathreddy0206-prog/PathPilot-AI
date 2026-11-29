import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or unauthorized. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached right now. Please wait a few seconds and try again.',
    };
  }
  return { status: 500, message: raw || 'AI request failed. Please try again.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Streaming ChatGPT/Gemini-style AI Career & Coding Mentor
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages = [], studentContext = {} } = req.body as {
        messages: Array<{ role: 'user' | 'assistant'; text: string }>;
        studentContext: Record<string, unknown>;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are PathPilot AI, an expert, friendly, deeply clear career coach and programming mentor for students — responding with the clarity, structure, and practical depth of Gemini / ChatGPT.

Student Profile Context:
- Name: ${studentContext.fullName || 'Student'}
- Education: ${studentContext.academicYear || ''} ${studentContext.degree || ''} ${studentContext.branch || ''} (${studentContext.college || 'College'})
- Target Career / Role: ${studentContext.targetCareer || 'Exploring tech careers'}
- Current Skills: ${Array.isArray(studentContext.skills) && studentContext.skills.length > 0 ? studentContext.skills.join(', ') : 'Starting from scratch'}
- Study Schedule: ${studentContext.hoursPerDay || 2} hrs/day, ${studentContext.daysPerWeek || 6} days/week, preferred time: ${studentContext.preferredStudySlot || 'Evening'}
- Completed Roadmap Topics: ${studentContext.completedTopics || 0}

Response Rules:
1. Give structured, crystal-clear answers using Markdown headings, bullet lists, numbered step-by-step plans, and clean fenced code blocks when teaching coding concepts.
2. When a student asks "where to start" (e.g., Python, C, Data Science, Web Dev), give an exact Day 1 / Week 1 to Mastery progression, including what compiler/IDE to install on laptop or phone, exact first commands, beginner exercises, and next steps.
3. Respect the student's actual study hours and preferred time window (e.g., if they study 2 hours in the evening, never schedule morning blocks).
4. Keep explanations encouraging, accurate, and directly actionable without filler fluff.`;

      const contents = messages.slice(-14).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      }));

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const stream = await ai.models.generateContentStream({
        model: MODEL,
        contents,
        config: { systemInstruction },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const { status, message } = formatErrorMessage(err);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      } else {
        res.status(status).json({ error: message });
      }
    }
  });

  // 2. Personalize Roadmap Timeline to Student's Exact Weekly Hours & Time Slot
  app.post('/api/ai/personalize-roadmap', async (req, res) => {
    try {
      const { roadmapTitle, milestones, hoursPerDay, daysPerWeek, timeSlot } = req.body as {
        roadmapTitle: string;
        milestones: string[];
        hoursPerDay: number;
        daysPerWeek: number;
        timeSlot: string;
      };

      const ai = getGeminiClient();
      const hrsPerWeek = Math.max(1, Number(hoursPerDay || 2) * Number(daysPerWeek || 6));

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Assign realistic week ranges (e.g. "Weeks 1-2") and a concise suggested practical activity for each of these ${milestones.length} milestones in the "${roadmapTitle}" roadmap for a student studying ${hoursPerDay || 2} hrs/day (${hrsPerWeek} hrs/week) strictly during ${timeSlot || 'Evening'} sessions:\n${milestones.map((m, i) => `${i + 1}. ${m}`).join('\n')}`,
        config: {
          systemInstruction:
            'Return a JSON array with the exact same length and order as the milestones provided. Each item has timeline and activity.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeline: { type: Type.STRING },
                activity: { type: Type.STRING },
              },
              required: ['timeline', 'activity'],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim());
      res.json({ schedule: parsed });
    } catch (err) {
      const { status, message } = formatErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Generate Beginning-to-End Learning Path & Role-Specific Projects
  app.post('/api/ai/role-projects', async (req, res) => {
    try {
      const { role, currentSkills = [], hoursPerDay = 2, timeSlot = 'Evening' } = req.body as {
        role: string;
        currentSkills: string[];
        hoursPerDay: number;
        timeSlot: string;
      };

      if (!role || !role.trim()) {
        res.status(400).json({ error: 'Target role is required.' });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Create a complete Beginning-to-End Learning Sequence and 4 progressive portfolio projects for a student pursuing the role: "${role.trim()}".
Current skills: ${currentSkills.join(', ') || 'Beginner starting from zero'}.
Daily commitment: ${hoursPerDay} hrs/day strictly in ${timeSlot}.
Include foundational languages first (for example, C Language -> Python -> SQL -> domain tools when appropriate) up to advanced production skills.`,
        config: {
          systemInstruction:
            'Return a clean JSON object with learningPath (5-6 ordered stages from absolute beginning to job-ready) and projects (4 projects from Beginner to Capstone, each with 4 actionable milestones).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roleTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              learningPath: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stage: { type: Type.STRING },
                    title: { type: Type.STRING },
                    topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    duration: { type: Type.STRING },
                    outcome: { type: Type.STRING },
                  },
                  required: ['stage', 'title', 'topics', 'duration', 'outcome'],
                },
              },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    level: { type: Type.STRING },
                    stageLabel: { type: Type.STRING },
                    problem: { type: Type.STRING },
                    stack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['name', 'level', 'stageLabel', 'problem', 'stack', 'milestones'],
                },
              },
            },
            required: ['roleTitle', 'summary', 'learningPath', 'projects'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Generate Technical Interview Question for Career Preparation
  app.post('/api/ai/interview', async (req, res) => {
    try {
      const { targetCareer, skills = [] } = req.body as {
        targetCareer: string;
        skills: string[];
      };

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Generate 1 realistic technical interview question for a student applying for a "${targetCareer || 'Software Engineering'}" role/internship (skills: ${skills.join(', ') || 'foundational programming'}). Provide:
1. The Interview Question
2. Why interviewers ask it
3. A structured 4-bullet model answer (with a short code snippet if helpful)
4. One follow-up question to prepare for.`,
        config: {
          systemInstruction: 'Format clearly in concise Markdown for a student preparing for interviews.',
        },
      });

      res.json({ question: response.text ?? '' });
    } catch (err) {
      const { status, message } = formatErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // Vite dev middleware or production static build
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathPilot AI server running on http://localhost:${PORT}`);
  });
}

startServer();
