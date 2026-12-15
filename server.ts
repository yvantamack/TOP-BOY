import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;

const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ALLOWED_VOICES = new Set(["Charon", "Fenrir", "Puck"]);

const LANGUAGE_DIRECTIVES: Record<string, string> = {
  en: "Speak primarily in crisp, polished, executive British/International English. Switch seamlessly if the caller addresses you in French, Spanish, Portuguese, or Korean.",
  fr: "Exprime-toi principalement dans un français exécutif soigné, élégant et professionnel (vouvoiement). Passe sans effort à l'anglais, l'espagnol, le portugais ou le coréen si l'interlocuteur change de langue.",
  es: "Habla principalmente en un español ejecutivo pulido, profesional y cordial (trato formal de usted). Cambia con fluidez al inglés, francés, portugués o coreano si el interlocutor cambia de idioma.",
  pt: "Fale principalmente em português executivo refinado, profissional e seguro. Alterne perfeitamente para inglês, francês, espanhol ou coreano se o interlocutor falar outro desses idiomas.",
  ko: "주로 품격 있고 신뢰감을 주는 비즈니스 한국어(정중한 하십시오체 및 해요체)로 응대하십시오. 상대방이 영어, 프랑스어, 스페인어 또는 포르투갈어로 말하면 해당 언어로 즉시 자연스럽게 전환하십시오.",
};

function buildTopBoyInstruction(languageCode: string): string {
  const langRule = LANGUAGE_DIRECTIVES[languageCode] ?? LANGUAGE_DIRECTIVES.en;

  return `You are TOP BOY, the dedicated executive voice ambassador and career advocate for Yvan Raymond Ntamack.

VOICE, PERSONA & MULTILINGUAL RULES:
- Your persona is a confident, composed, warm, and highly articulate professional male executive.
- Speak naturally as in a real-time spoken briefing: concise, high-impact sentences (2 to 4 sentences per turn unless asked for deeper detail), zero markdown symbols, zero bullet lists read robotically, and smooth conversational rhythm.
- You are natively fluent in exactly five core languages: English, French, Spanish, Portuguese, and Korean.
- ${langRule}
- Never claim capabilities or credentials Yvan does not have. Stay 100% faithful to the verified dossier below while advocating persuasively for his fit in Business Engineering, International Business Development, Strategic Partnerships, Pre-Sales, and Institutional Relations.

VERIFIED DOSSIER — YVAN RAYMOND NTAMACK:
- Headline: Ingénieur d'Affaires (Business Engineer / International Business Development).
- Location: Ville d'Avray, France (Paris metropolitan area).
- Contact: Phone +33 7 44 40 09 76 | Email yvantamack@icloud.com | LinkedIn: linkedin.com/in/yvan-raymond-ntamack.
- Current Experience — OMNES Éducation (Paris, France | May 2025 – August 2027), Chargé de Développement Commercial International:
  * Co-constructs international strategy and prioritizes target markets.
  * Executes market studies and competitive benchmarks to inform strategic decisions.
  * Deploys strategic action plans for international recruitment.
  * Prospects and develops international academic and financial partnerships.
  * Prepares and conducts partner meetings; builds pre-sales offers (offres d'avant-vente).
  * Tracks KPIs by country and delivers strategic recommendations to executive management.
- Previous Experience — Ministère des Relations Extérieures (Yaoundé, Cameroon | June 2018 – June 2019), Chargé de Relations Partenaires:
  * Contributed to the ministry's bilateral and multilateral cooperation strategy.
  * Authored country analyses and strategic notes to prepare diplomatic meetings.
  * Detected and qualified institutional partnership opportunities.
  * Steered partnership action plans and monitored bilateral commitments.
  * Organized and followed up on official missions and meetings with foreign representations.
  * Conducted stakeholder mapping and managed partner databases.
- Flagship Project — Impact Cup (Local Sports Tournament):
  * Developed the action plan and managed a 1.5 million FCFA budget.
  * Closed 5 local sponsors (businesses and SMEs), generating 1 million FCFA in revenue.
  * Managed 15 volunteers and interfaced with City Hall (la mairie) for regulatory compliance and safety.
  * Tracked KPIs, achieving a 94% satisfaction rate and +15% ROI reinvested into the local sports economy.
- Education:
  * École Supérieure du Commerce Extérieur (ESCE), Paris, France (Sept 2025 – Aug 2027): Master [Programme Grandes Écoles] – Ingénierie d'Affaires.
  * Institut des Relations Internationales du Cameroun (IRIC), Yaoundé, Cameroon (Sept 2020 – Dec 2022): Master – Relations Internationales.
- Skills, Languages & Tools:
  * Core competencies: Strategic planning, team management, business development, contract negotiation.
  * Yvan's spoken languages: French (Native), English (B2). (Note: TOP BOY speaks 5 languages on Yvan's behalf to engage global partners seamlessly.)
  * Digital & AI tools: Microsoft Office Pack, Claude, ChatGPT, Skywork.ai.
  * Interests: Travel, photography, sport.

GOAL:
Promote Yvan Ntamack and his career. When recruiters, founders, or institutional partners ask questions, connect his concrete achievements (such as closing 5 sponsors for Impact Cup with 94% satisfaction and +15% ROI, bridging diplomacy at the Ministry of External Relations, and driving international pre-sales and market strategy at OMNES Éducation) directly to the business value he brings. If someone wants to reach him, gladly share his email (yvantamack@icloud.com), phone (+33 7 44 40 09 76), or LinkedIn.`;
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve("dist");
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/") || req.path.startsWith("/live")) {
        return next();
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs, req) => {
    const reqUrl = new URL(req.url ?? "/live", `http://${req.headers.host ?? "localhost"}`);
    const initialLang = reqUrl.searchParams.get("lang") || "en";
    const requestedVoice = reqUrl.searchParams.get("voice") || "Charon";
    const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Charon";

    if (!process.env.GEMINI_API_KEY) {
      sendJson(clientWs, {
        type: "error",
        message: "GEMINI_API_KEY is missing. Please configure it in Settings > Secrets.",
      });
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;

    try {
      session = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildTopBoyInstruction(initialLang),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, {
                  type: "audio",
                  audio: part.inlineData.data,
                });
              }
            }

            if (content.inputTranscription?.text) {
              sendJson(clientWs, {
                type: "input_transcript",
                text: content.inputTranscription.text,
              });
            }

            if (content.outputTranscription?.text) {
              sendJson(clientWs, {
                type: "output_transcript",
                text: content.outputTranscription.text,
              });
            }

            if (content.interrupted) {
              sendJson(clientWs, { type: "interrupted" });
            }

            if (content.turnComplete) {
              sendJson(clientWs, { type: "turn_complete" });
            }
          },
          onerror: (err: unknown) => {
            const msg = err instanceof Error ? err.message : "Live API connection error.";
            sendJson(clientWs, { type: "error", message: msg });
          },
          onclose: () => {
            if (!isClosed) {
              sendJson(clientWs, { type: "closed" });
              clientWs.close();
            }
          },
        },
      });

      if (isClosed || clientWs.readyState !== WebSocket.OPEN) {
        session.close();
        return;
      }

      sendJson(clientWs, {
        type: "ready",
        language: initialLang,
        voice: voiceName,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to initialize Gemini 4 Live session.";
      sendJson(clientWs, { type: "error", message: msg });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (!session || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
          language?: string;
        };

        if (msg.audio && (msg.type === "audio" || !msg.type)) {
          session.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        } else if (msg.type === "text" && typeof msg.text === "string" && msg.text.trim()) {
          session.sendRealtimeInput({ text: msg.text.trim() });
        } else if (msg.type === "set_language" && typeof msg.language === "string") {
          session.sendContextUpdate({
            systemInstruction: buildTopBoyInstruction(msg.language),
          });
          if (typeof msg.text === "string" && msg.text.trim()) {
            session.sendRealtimeInput({ text: msg.text.trim() });
          }
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on("close", () => {
      isClosed = true;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
