import 'dotenv/config';
import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  AiTurnRequestSchema,
  AiTurnResponseSchema,
  COMPLAINT_CATEGORIES,
  CreateComplaintRequestSchema,
  type AiTurnResponse,
} from '../shared/complaintSchema.ts';

const PORT = Number(process.env.PORT || 3001);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

const aiClient = GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: GEMINI_API_KEY })
  : null;

const supabaseAdmin: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

interface ApiErrorBody {
  errorCode: string;
  messageEn: string;
  messageHi: string;
}

function sendError(
  res: Response,
  status: number,
  errorCode: string,
  messageEn: string,
  messageHi: string,
) {
  const body: ApiErrorBody = { errorCode, messageEn, messageHi };
  return res.status(status).json(body);
}

// In-memory sliding-window rate limiter
function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      return sendError(
        res,
        429,
        'RATE_LIMITED',
        'Too many requests. Please wait a moment and try again.',
        'बहुत अधिक अनुरोध। कृपया एक क्षण प्रतीक्षा करें और पुनः प्रयास करें।',
      );
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

const aiRateLimiter = createRateLimiter(30, 60_000);
const complaintsRateLimiter = createRateLimiter(60, 60_000);

async function requireCitizenUser(req: Request, res: Response) {
  if (!supabaseAdmin) {
    sendError(
      res,
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Database is not configured on the server yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.',
      'सर्वर पर डेटाबेस कॉन्फ़िगर नहीं है। कृपया .env में SUPABASE_URL और SUPABASE_SERVICE_ROLE_KEY जोड़ें।',
    );
    return null;
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  if (!token) {
    sendError(
      res,
      401,
      'AUTH_REQUIRED',
      'Anonymous citizen session token is required.',
      'नागरिक सत्र टोकन आवश्यक है। कृपया पृष्ठ रीफ़्रेश करें और पुनः प्रयास करें।',
    );
    return null;
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    sendError(
      res,
      401,
      'INVALID_SESSION',
      'Your citizen session expired. Please refresh and try again.',
      'आपका सत्र समाप्त हो गया है। कृपया पुनः प्रयास करें।',
    );
    return null;
  }

  return data.user;
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NS-${year}-${suffix}`;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(aiClient),
    geminiModel: GEMINI_MODEL,
    supabaseConfigured: Boolean(supabaseAdmin),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/ai/turn', aiRateLimiter, async (req, res) => {
  if (!aiClient) {
    return sendError(
      res,
      503,
      'GEMINI_NOT_CONFIGURED',
      'AI assistant is not configured. Add GEMINI_API_KEY in server .env.',
      'AI सहायक कॉन्फ़िगर नहीं है। कृपया सर्वर .env में GEMINI_API_KEY जोड़ें।',
    );
  }

  const parsed = AiTurnRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'INVALID_AI_REQUEST',
      'Please provide a valid complaint message and language.',
      'कृपया एक मान्य शिकायत संदेश और भाषा प्रदान करें।',
    );
  }

  const { transcript, language, currentFields, history } = parsed.data;

  const targetLangLabel =
    language === 'hi'
      ? 'Hindi (clear, respectful Devanagari script)'
      : 'English (clear, polite Indian civic tone)';

  const systemInstruction = `You are NagrikSuno, a calm, helpful civic-reporting assistant for Indian citizens.
Your job is to extract structured complaint details from the citizen's spoken or typed message and ask ONE concise follow-up question if critical details are still missing.

CRITICAL RULES:
1. Respond ONLY in ${targetLangLabel} for assistantReply, title, and authoritySuggestion (and translate/keep description clean in the citizen's language).
2. NEVER invent, guess, or fabricate an address, sector, street name, landmark, or duration. If the citizen did not state a field, leave it as "" (empty string) or preserve the existing non-empty value from currentFields.
3. Preserve all already-known non-empty values in currentFields unless the citizen explicitly corrects them.
4. "category" MUST be exactly one of: ${COMPLAINT_CATEGORIES.join(', ')}.
5. Ask at most ONE concise follow-up question at a time in assistantReply. Priority of missing fields:
   - First: location (where is the issue?)
   - Second: landmark (nearest park, school, temple, crossing, etc.)
   - Optional: duration (how long has it been unresolved?)
6. Set "readyForReview" to true when category, description, and location are all non-empty (and either landmark is known or you have already asked for details). When readyForReview is true, set assistantReply to a brief confirmation inviting the citizen to review and submit their draft.`;

  const prompt = JSON.stringify({
    selectedLanguage: language,
    currentFields,
    conversationHistory: history.slice(-10),
    latestCitizenMessage: transcript,
  });

  try {
    const response = await aiClient.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            assistantReply: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: [...COMPLAINT_CATEGORIES],
            },
            title: { type: Type.STRING },
            location: { type: Type.STRING },
            landmark: { type: Type.STRING },
            duration: { type: Type.STRING },
            description: { type: Type.STRING },
            authoritySuggestion: { type: Type.STRING },
            missingFields: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            readyForReview: { type: Type.BOOLEAN },
          },
          required: [
            'assistantReply',
            'category',
            'title',
            'location',
            'landmark',
            'duration',
            'description',
            'authoritySuggestion',
            'missingFields',
            'readyForReview',
          ],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return sendError(
        res,
        502,
        'AI_EMPTY_RESPONSE',
        'AI could not process that message. Please try again or edit fields manually.',
        'AI उस संदेश को संसाधित नहीं कर सका। कृपया पुनः प्रयास करें या फ़ील्ड स्वयं भरें।',
      );
    }

    const rawJson = JSON.parse(rawText);
    const validated = AiTurnResponseSchema.safeParse(rawJson);
    if (!validated.success) {
      return sendError(
        res,
        502,
        'AI_SCHEMA_MISMATCH',
        'AI returned an unexpected format. Please try again.',
        'AI से अप्रत्याशित प्रारूप प्राप्त हुआ। कृपया पुनः प्रयास करें।',
      );
    }

    // Never lose previously extracted fields if the model returned empty strings
    const merged: AiTurnResponse = {
      ...validated.data,
      title: validated.data.title || currentFields.title,
      location: validated.data.location || currentFields.location,
      landmark: validated.data.landmark || currentFields.landmark,
      duration: validated.data.duration || currentFields.duration,
      description: validated.data.description || currentFields.description,
      authoritySuggestion:
        validated.data.authoritySuggestion || currentFields.authoritySuggestion,
    };

    return res.json(merged);
  } catch (err) {
    console.error('[api/ai/turn] error:', err);
    return sendError(
      res,
      502,
      'AI_PROVIDER_ERROR',
      'Could not reach the AI assistant right now. You can still fill or edit fields manually.',
      'अभी AI सहायक से संपर्क नहीं हो सका। आप फिर भी विवरण स्वयं भर या संपादित कर सकते हैं।',
    );
  }
});

app.post('/api/complaints', complaintsRateLimiter, async (req, res) => {
  const user = await requireCitizenUser(req, res);
  if (!user || !supabaseAdmin) return;

  const parsed = CreateComplaintRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'INVALID_COMPLAINT_DATA',
      'Please provide a valid title, location, and description before confirming.',
      'पुष्टि करने से पहले कृपया मान्य शीर्षक, स्थान और विवरण भरें।',
    );
  }

  const input = parsed.data;
  const nowIso = new Date().toISOString();

  // Retry up to 3 times on the tiny chance of a reference_code collision
  for (let attempt = 0; attempt < 3; attempt++) {
    const referenceCode = generateReferenceCode();
    const { data, error } = await supabaseAdmin
      .from('complaints')
      .insert({
        reference_code: referenceCode,
        user_id: user.id,
        language: input.language,
        category: input.category,
        title: input.title,
        location: input.location,
        landmark: input.landmark,
        duration: input.duration,
        description: input.description,
        suggested_authority: input.authoritySuggestion,
        photo_path: input.photoPath ?? null,
        status: 'confirmed',
        confirmed_at: nowIso,
      })
      .select()
      .single();

    if (!error && data) {
      return res.status(201).json({ complaint: data });
    }

    if (error?.code !== '23505') {
      console.error('[api/complaints POST] Supabase error:', error);
      return sendError(
        res,
        500,
        'DB_INSERT_FAILED',
        'Could not save your complaint right now. Please try again.',
        'आपकी शिकायत अभी सहेजी नहीं जा सकी। कृपया पुनः प्रयास करें।',
      );
    }
  }

  return sendError(
    res,
    500,
    'REFERENCE_GENERATION_FAILED',
    'Could not generate a unique complaint reference. Please retry.',
    'अद्वितीय संदर्भ संख्या नहीं बन सकी। कृपया पुनः प्रयास करें।',
  );
});

app.get('/api/complaints', complaintsRateLimiter, async (req, res) => {
  const user = await requireCitizenUser(req, res);
  if (!user || !supabaseAdmin) return;

  const { data, error } = await supabaseAdmin
    .from('complaints')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('[api/complaints GET] Supabase error:', error);
    return sendError(
      res,
      500,
      'DB_READ_FAILED',
      'Could not load your saved complaints.',
      'आपकी सहेजी गई शिकायतें लोड नहीं हो सकीं।',
    );
  }

  return res.json({ complaints: data ?? [] });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && err.type === 'entity.too.large') {
    return sendError(
      res,
      413,
      'PAYLOAD_TOO_LARGE',
      'Request payload exceeds the allowed size limit.',
      'अनुरोध का आकार अनुमत सीमा से अधिक है।',
    );
  }
  console.error('[server] unhandled error:', err);
  return sendError(
    res,
    500,
    'INTERNAL_SERVER_ERROR',
    'Something went wrong on the server.',
    'सर्वर पर कुछ गड़बड़ हो गई।',
  );
});

app.listen(PORT, () => {
  console.log(
    `[nagriksuno-api] listening on http://localhost:${PORT} (Gemini: ${Boolean(aiClient)}, Model: ${GEMINI_MODEL}, Supabase: ${Boolean(supabaseAdmin)})`,
  );
});
