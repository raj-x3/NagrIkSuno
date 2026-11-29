import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { COMPLAINT_CATEGORIES } from '../shared/complaintSchema.ts';
import { enLocale } from '../src/locales/en.ts';
import { hiLocale } from '../src/locales/hi.ts';

const ALLOWED_IDENTICAL_STRINGS = new Set([
  'card-01',
  'card-02',
  'card-03',
  'card-04',
  'card-05',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  'home',
  'discover',
  'capture',
  'voice',
  'organise',
  'review',
  'saved',
  'roads',
  'garbage',
  'water',
  'drainage',
  'streetlights',
  'facilities',
  'unreported-gap',
  'swachhata-volume',
  'disposal-days',
  'local-bodies',
  '%',
  '+',
  // Deliberate language-specific example quotes inside IndiaWideSection preview tabs
  'There is a large pothole outside my building in Sector 14 near the community park.',
  'सेक्टर 14 में कम्युनिटी पार्क के पास सड़क पर एक बड़ा गड्ढा है, पाँच दिनों से ठीक नहीं हुआ।',
  'Sector 14 mein community park ke paas road par bada pothole hai, paanch din se aisa hi hai.',
]);

const VARIABLE_LENGTH_ARRAYS = new Set(['locale.hero.morphWords']);

function compareLocaleTrees(
  enNode: unknown,
  hiNode: unknown,
  keyPath: string,
  errors: string[],
): void {
  if (typeof enNode === 'string') {
    if (typeof hiNode !== 'string') {
      errors.push(`${keyPath}: expected string in hiLocale, got ${typeof hiNode}`);
      return;
    }
    if (hiNode.trim().length === 0) {
      errors.push(`${keyPath}: empty translation in hiLocale`);
      return;
    }
    if (enNode === hiNode && !ALLOWED_IDENTICAL_STRINGS.has(enNode)) {
      errors.push(`${keyPath}: hiLocale matches enLocale verbatim ("${enNode}")`);
    }
    return;
  }

  if (typeof enNode === 'boolean') {
    if (typeof hiNode !== 'boolean') {
      errors.push(`${keyPath}: expected boolean in hiLocale`);
    }
    return;
  }

  if (Array.isArray(enNode)) {
    if (!Array.isArray(hiNode)) {
      errors.push(`${keyPath}: expected array in hiLocale`);
      return;
    }
    if (VARIABLE_LENGTH_ARRAYS.has(keyPath)) {
      if (hiNode.length === 0) {
        errors.push(`${keyPath}: empty array in hiLocale`);
      }
      return;
    }
    if (enNode.length !== hiNode.length) {
      errors.push(
        `${keyPath}: array length mismatch (en=${enNode.length}, hi=${hiNode.length})`,
      );
      return;
    }
    enNode.forEach((item, idx) =>
      compareLocaleTrees(item, hiNode[idx], `${keyPath}[${idx}]`, errors),
    );
    return;
  }

  if (enNode && typeof enNode === 'object') {
    if (!hiNode || typeof hiNode !== 'object' || Array.isArray(hiNode)) {
      errors.push(`${keyPath}: expected object in hiLocale`);
      return;
    }
    const enObj = enNode as Record<string, unknown>;
    const hiObj = hiNode as Record<string, unknown>;
    const enKeys = Object.keys(enObj).sort();
    const hiKeys = Object.keys(hiObj).sort();

    for (const k of enKeys) {
      if (!(k in hiObj)) {
        errors.push(`${keyPath}.${k}: missing in hiLocale`);
      } else {
        compareLocaleTrees(enObj[k], hiObj[k], `${keyPath}.${k}`, errors);
      }
    }
    for (const k of hiKeys) {
      if (!(k in enObj)) {
        errors.push(`${keyPath}.${k}: extra key in hiLocale not present in enLocale`);
      }
    }
  }
}

function collectTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsxFiles(full));
    } else if (entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results.sort();
}

test('All enLocale keys exist in hiLocale with non-empty, non-English-fallback values', () => {
  const errors: string[] = [];
  compareLocaleTrees(enLocale, hiLocale, 'locale', errors);
  assert.deepEqual(errors, []);
  assert.deepEqual(
    Object.keys(hiLocale.categories).sort(),
    [...COMPLAINT_CATEGORIES].sort(),
  );
});

test('All TSX components avoid hardcoded user-facing English JSX attributes (aria-label, placeholder, alt)', () => {
  const componentsDir = path.resolve(process.cwd(), 'src/components');
  const files = collectTsxFiles(componentsDir);
  assert.ok(files.length >= 20, `Expected >=20 component files, found ${files.length}`);

  const hardcodedAttrRegex = /\b(aria-label|placeholder|alt)="([A-Za-z][^"]{2,})"/g;
  const findings: string[] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(process.cwd(), file);
    for (const match of content.matchAll(hardcodedAttrRegex)) {
      findings.push(`${rel}: ${match[0]}`);
    }
  }

  assert.deepEqual(findings, []);
});
