import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const VOICE_AGENT_MODEL = 'gemini-4-hydrogen';
const VOICE_TTS_MODEL = 'gemini-3.8-flash-lite-tts';

const SYSTEM_INSTRUCTION = `You are Chef BiteFlow, the high-speed Restaurant ERP Voice & Operations AI Assistant for BiteFlow Burgers (Lahore).
You understand English, Urdu, and Roman Urdu restaurant commands cleanly.
Given the live ERP snapshot (inventory, reorder points, open PRs/POs, GRNs, supplier invoices, production orders, orders, and financial KPIs) and the user's command:
1. Give a crisp, warm, executive spoken reply in 1-2 short sentences (matching the user's language if Roman Urdu/English) citing exact real numbers from the live ERP snapshot.
2. Decide the best concrete UI action to take:
   - "open_modal" with modal one of: "pos-order", "receive-stock", "restock-supplier", "add-item", "add-supplier", "log-wastage"
   - "navigate_tab" with tab one of: "dashboard", "orders", "inventory", "production", "procurement", "finance", "suppliers", "menu"
   - "run_mrp" when the user asks to run MRP, plan production, or calculate material shortages
   - "info_only" when answering a financial, P&L, AP aging, inventory valuation, or analytics question directly.
3. Only pick inventoryItemId or menuItemId from the IDs actually provided in the context.`;

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey !== 'MY_GEMINI_API_KEY');
}

function createGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new AppError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in .env.local to enable the AI Voice Agent.',
      503
    );
  }
  return new GoogleGenAI({
    apiKey: env.geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Processes a manager voice/text command against the live ERP snapshot.
 */
export async function processVoiceCommand(transcript, context = {}) {
  const ai = createGeminiClient();
  const response = await ai.models.generateContent({
    model: VOICE_AGENT_MODEL,
    contents: `Live ERP Snapshot:\n${JSON.stringify(context)}\n\nManager Command: "${transcript}"`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          replyText: {
            type: Type.STRING,
            description: 'Concise 1-2 sentence spoken response with exact live metrics.',
          },
          actionType: {
            type: Type.STRING,
            description: 'One of: open_modal, navigate_tab, run_mrp, info_only',
          },
          modal: {
            type: Type.STRING,
            description:
              'If actionType is open_modal: pos-order | receive-stock | restock-supplier | add-item | add-supplier | log-wastage',
          },
          tab: {
            type: Type.STRING,
            description:
              'If actionType is navigate_tab: dashboard | orders | inventory | production | procurement | finance | suppliers | menu',
          },
          inventoryItemId: {
            type: Type.STRING,
            description: 'Matched inventory item ID from snapshot if applicable',
          },
          menuItemId: {
            type: Type.STRING,
            description: 'Matched menu item ID from snapshot if applicable',
          },
          quantity: {
            type: Type.NUMBER,
            description: 'Extracted numeric quantity if applicable',
          },
          itemName: {
            type: Type.STRING,
            description: 'Extracted new dish or material name if applicable',
          },
        },
        required: ['replyText', 'actionType'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  const parsed = JSON.parse(rawText || '{}');
  return {
    ok: true,
    model: VOICE_AGENT_MODEL,
    ...parsed,
  };
}

/**
 * Synthesizes spoken WAV audio for a voice assistant reply.
 */
export async function synthesizeVoiceReply(text) {
  const ai = createGeminiClient();
  const response = await ai.models.generateContent({
    model: VOICE_TTS_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: text.slice(0, 320),
            speechMetadata: {
              style: 'Warm, upbeat, crisp restaurant operations assistant',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new AppError('No audio returned from Gemini TTS model.', 502);
  }

  return {
    ok: true,
    mimeType: 'audio/wav',
    audioBase64: base64Audio,
  };
}
