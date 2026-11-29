import { z } from 'zod';
import type { EnabledLanguageCode } from './languages.ts';

export const COMPLAINT_CATEGORIES = [
  'road damage',
  'garbage',
  'water supply',
  'drainage',
  'streetlight',
  'public facility',
  'other',
] as const;

export type ComplaintCategoryValue = (typeof COMPLAINT_CATEGORIES)[number];
export type AppLanguage = EnabledLanguageCode;

export const ComplaintFieldsSchema = z.object({
  category: z.enum(COMPLAINT_CATEGORIES),
  title: z.string().trim().max(180),
  location: z.string().trim().max(240),
  landmark: z.string().trim().max(240),
  duration: z.string().trim().max(120),
  description: z.string().trim().max(1200),
  authoritySuggestion: z.string().trim().max(240),
});

export type ComplaintFields = z.infer<typeof ComplaintFieldsSchema>;

export const ConversationHistoryItemSchema = z.object({
  speaker: z.enum(['citizen', 'assistant']),
  text: z.string().trim().min(1).max(1200),
});

export type ConversationHistoryItem = z.infer<
  typeof ConversationHistoryItemSchema
>;

export const AiTurnRequestSchema = z
  .object({
    transcript: z.string().trim().min(1).max(1500),
    language: z.enum(['en', 'hi']).optional(),
    uiLanguage: z.enum(['en', 'hi']).optional(),
    speechLanguage: z.enum(['en', 'hi']).optional(),
    documentLanguage: z.enum(['en', 'hi']).optional(),
    currentFields: ComplaintFieldsSchema.optional(),
    previousExtractedFields: ComplaintFieldsSchema.optional(),
    history: z.array(ConversationHistoryItemSchema).max(20).optional(),
    conversationHistory: z.array(ConversationHistoryItemSchema).max(20).optional(),
  })
  .transform((data) => {
    const uiLang = data.uiLanguage ?? data.language ?? 'en';
    const docLang = data.documentLanguage ?? uiLang;
    const speechLang = data.speechLanguage ?? uiLang;
    const fields = data.previousExtractedFields ??
      data.currentFields ?? {
        category: 'other' as const,
        title: '',
        location: '',
        landmark: '',
        duration: '',
        description: '',
        authoritySuggestion: '',
      };
    const hist = data.conversationHistory ?? data.history ?? [];
    return {
      transcript: data.transcript,
      language: uiLang,
      uiLanguage: uiLang,
      speechLanguage: speechLang,
      documentLanguage: docLang,
      currentFields: fields,
      history: hist,
    };
  });

export type AiTurnRequest = z.infer<typeof AiTurnRequestSchema>;

export const AiTurnResponseSchema = z.object({
  assistantReply: z.string().trim().min(1).max(600),
  category: z.enum(COMPLAINT_CATEGORIES),
  title: z.string().trim().max(180),
  location: z.string().trim().max(240),
  landmark: z.string().trim().max(240),
  duration: z.string().trim().max(120),
  description: z.string().trim().max(1200),
  authoritySuggestion: z.string().trim().max(240),
  missingFields: z.array(z.string().trim().max(60)).max(6),
  readyForReview: z.boolean(),
});

export type AiTurnResponse = z.infer<typeof AiTurnResponseSchema>;

export const CreateComplaintRequestSchema = z
  .object({
    language: z.enum(['en', 'hi']),
    conversationLanguage: z.enum(['en', 'hi']).optional(),
    documentLanguage: z.enum(['en', 'hi']).optional(),
    category: z.enum(COMPLAINT_CATEGORIES),
    title: z.string().trim().min(2).max(180),
    location: z.string().trim().min(2).max(240),
    landmark: z.string().trim().max(240).default(''),
    duration: z.string().trim().max(120).default(''),
    description: z.string().trim().min(3).max(1200),
    authoritySuggestion: z.string().trim().max(240).default(''),
    photoPath: z.string().trim().max(400).nullable().optional(),
  })
  .strict();

export type CreateComplaintRequest = z.infer<typeof CreateComplaintRequestSchema>;

export interface SavedComplaintRecord {
  id: string;
  reference_code: string;
  user_id: string;
  language: AppLanguage;
  conversation_language?: AppLanguage;
  document_language?: AppLanguage;
  category: ComplaintCategoryValue;
  title: string;
  location: string;
  landmark: string;
  duration: string;
  description: string;
  suggested_authority: string;
  photo_path: string | null;
  status: 'draft' | 'confirmed';
  created_at: string;
  confirmed_at: string;
}
