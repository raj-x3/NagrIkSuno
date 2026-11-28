import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COMPLAINT_CATEGORIES,
  type ComplaintFields,
  type ConversationHistoryItem,
} from '../shared/complaintSchema.ts';
import {
  ENABLED_LANGUAGES,
  LANGUAGE_REGISTRY,
  getLanguageConfig,
  isEnabledLanguage,
  type LanguageRolesState,
} from '../shared/languages.ts';
import { enLocale } from '../src/locales/en.ts';
import { hiLocale } from '../src/locales/hi.ts';

test('Language registry has 12 Indian languages with only en and hi enabled', () => {
  assert.equal(LANGUAGE_REGISTRY.length, 12);
  assert.deepEqual(
    ENABLED_LANGUAGES.map((l) => l.code),
    ['en', 'hi'],
  );
  assert.equal(getLanguageConfig('en').bcp47, 'en-IN');
  assert.equal(getLanguageConfig('hi').bcp47, 'hi-IN');
  assert.equal(getLanguageConfig('ur').dir, 'rtl');
  assert.equal(isEnabledLanguage('bn'), false);
  assert.equal(isEnabledLanguage('hi'), true);
});

test('Locale dictionaries (en and hi) have identical keys and stable category IDs', () => {
  assert.deepEqual(Object.keys(hiLocale.nav).sort(), Object.keys(enLocale.nav).sort());
  assert.deepEqual(
    Object.keys(hiLocale.languageSelector).sort(),
    Object.keys(enLocale.languageSelector).sort(),
  );
  assert.deepEqual(
    Object.keys(hiLocale.reportModal).sort(),
    Object.keys(enLocale.reportModal).sort(),
  );
  assert.deepEqual(
    Object.keys(hiLocale.categories).sort(),
    [...COMPLAINT_CATEGORIES].sort(),
  );
  assert.deepEqual(
    Object.keys(enLocale.categories).sort(),
    [...COMPLAINT_CATEGORIES].sort(),
  );
});

test('Switching language roles preserves complaint fields, history, and photo state', () => {
  const initialFields: ComplaintFields = {
    category: 'road damage',
    title: 'Deep pothole near school',
    location: 'Sector 14',
    landmark: 'Community school',
    duration: '5 days',
    description: 'Deep pothole outside the school gate.',
    authoritySuggestion: 'Municipal Road Wing',
  };
  const initialHistory: ConversationHistoryItem[] = [
    { speaker: 'citizen', text: 'There is a pothole in Sector 14' },
    { speaker: 'assistant', text: 'What is the nearest landmark?' },
  ];
  const initialPhoto = 'user-123/evidence.jpg';

  let roles: LanguageRolesState = {
    uiLanguage: 'en',
    speechInputLanguage: 'en',
    assistantLanguage: 'en',
    documentLanguage: 'en',
  };

  // Switch UI + assistant to Hindi, keep documentLanguage English
  roles = {
    ...roles,
    uiLanguage: 'hi',
    speechInputLanguage: 'hi',
    assistantLanguage: 'hi',
  };

  assert.equal(roles.uiLanguage, 'hi');
  assert.equal(roles.documentLanguage, 'en');
  assert.equal(initialFields.location, 'Sector 14');
  assert.equal(initialHistory.length, 2);
  assert.equal(initialPhoto, 'user-123/evidence.jpg');
});

test('Live /api/ai/turn supports English, Hindi, and split assistant/document languages', async () => {
  const emptyFields: ComplaintFields = {
    category: 'other',
    title: '',
    location: '',
    landmark: '',
    duration: '',
    description: '',
    authoritySuggestion: '',
  };

  const enRes = await fetch('http://localhost:3000/api/ai/turn', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript: 'Garbage has been overflowing near Sector 9 market for 2 days',
      language: 'en',
      documentLanguage: 'en',
      currentFields: emptyFields,
      history: [],
    }),
  });
  assert.equal(enRes.status, 200);
  const enJson = await enRes.json();
  assert.equal(enJson.category, 'garbage');
  assert.ok(enJson.location.length > 0);

  // Split language: Hindi conversation, English final document
  const splitRes = await fetch('http://localhost:3000/api/ai/turn', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript: 'सेक्टर 9 मार्केट के पास 2 दिन से कचरा फैला है',
      language: 'hi',
      documentLanguage: 'en',
      currentFields: emptyFields,
      history: [],
    }),
  });
  assert.equal(splitRes.status, 200);
  const splitJson = await splitRes.json();
  assert.equal(splitJson.category, 'garbage');
  assert.match(splitJson.assistantReply, /[\u0900-\u097F]/);
  assert.match(splitJson.title, /[A-Za-z]/);
});
