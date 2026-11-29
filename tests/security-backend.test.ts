import 'dotenv/config';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '@supabase/supabase-js';
import { uploadEvidencePhoto } from '../src/lib/supabase.ts';

const API_BASE = 'http://localhost:3001';
const PROXY_BASE = 'http://localhost:3000';

test('Health and readiness endpoints return safe status without secrets', async () => {
  const healthRes = await fetch(`${API_BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
  assert.equal(healthRes.headers.get('x-powered-by'), null);

  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.status, 'alive');
  assert.equal(typeof health.supabaseConfigured, 'boolean');
  assert.equal(typeof health.geminiConfigured, 'boolean');

  const readyRes = await fetch(`${PROXY_BASE}/api/ready`);
  assert.equal(readyRes.status, 200);
  const ready = await readyRes.json();
  assert.equal(ready.ok, true);
  assert.equal(ready.status, 'ready');
  assert.equal(ready.dependencies.supabaseReachable, true);
});

test('CORS rejects untrusted origins and allows localhost:3000', async () => {
  const blocked = await fetch(`${API_BASE}/api/health`, {
    headers: { Origin: 'https://evil-attacker.example' },
  });
  assert.equal(blocked.status, 403);

  const allowed = await fetch(`${API_BASE}/api/health`, {
    headers: { Origin: 'http://localhost:3000' },
  });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3000');
});

test('Protected endpoints reject missing, malformed, and invalid JWTs with 401', async () => {
  const missing = await fetch(`${API_BASE}/api/complaints`);
  assert.equal(missing.status, 401);

  const malformed = await fetch(`${API_BASE}/api/complaints`, {
    headers: { Authorization: 'Basic abc123' },
  });
  assert.equal(malformed.status, 401);

  const invalid = await fetch(`${API_BASE}/api/complaints`, {
    headers: { Authorization: 'Bearer not.a.real.jwt' },
  });
  assert.equal(invalid.status, 401);

  const postMissing = await fetch(`${API_BASE}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Test' }),
  });
  assert.equal(postMissing.status, 401);
});

test('Malformed JSON and invalid AI input return 400 cleanly without stack traces', async () => {
  const badJson = await fetch(`${API_BASE}/api/ai/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(badJson.status, 400);
  const badJsonBody = await badJson.json();
  assert.equal(badJsonBody.errorCode, 'INVALID_JSON');

  const emptyAi = await fetch(`${API_BASE}/api/ai/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: '   ', uiLanguage: 'en' }),
  });
  assert.equal(emptyAi.status, 400);
  const emptyAiBody = await emptyAi.json();
  assert.equal(emptyAiBody.errorCode, 'INVALID_AI_REQUEST');
});

test('Upload helper validates MIME type and size before upload', async () => {
  const htmlFile = new File(['<script>alert(1)</script>'], 'evil.html', {
    type: 'text/html',
  });
  await assert.rejects(
    () => uploadEvidencePhoto(htmlFile, '00000000-0000-0000-0000-000000000001'),
    /Unsupported image format/,
  );

  const bigBytes = new Uint8Array(5 * 1024 * 1024 + 10);
  const bigFile = new File([bigBytes], 'huge.jpg', { type: 'image/jpeg' });
  await assert.rejects(
    () => uploadEvidencePhoto(bigFile, '00000000-0000-0000-0000-000000000001'),
    /under 5 MB/,
  );
});

test('End-to-end anonymous auth, mass-assignment block, photoPath ownership, and cross-user RLS isolation', async () => {
  const url = process.env.SUPABASE_URL!;
  const anon = process.env.SUPABASE_ANON_KEY!;
  assert.ok(url && anon, 'SUPABASE_URL and SUPABASE_ANON_KEY must be set');

  const sbA = createClient(url, anon, { auth: { persistSession: false } });
  const sbB = createClient(url, anon, { auth: { persistSession: false } });

  const authA = await sbA.auth.signInAnonymously();
  const authB = await sbB.auth.signInAnonymously();
  assert.ok(authA.data.session?.access_token && authA.data.user?.id);
  assert.ok(authB.data.session?.access_token && authB.data.user?.id);

  const tokA = authA.data.session.access_token;
  const uidA = authA.data.user.id;
  const tokB = authB.data.session.access_token;
  const uidB = authB.data.user.id;
  assert.notEqual(uidA, uidB);

  // Mass-assignment attempt (trying to inject user_id or status) must be rejected 400
  const massAssignRes = await fetch(`${API_BASE}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokA}` },
    body: JSON.stringify({
      language: 'en',
      category: 'road damage',
      title: 'Mass assign test',
      location: 'Sector 1',
      description: 'Testing strict schema',
      user_id: uidB,
    }),
  });
  assert.equal(massAssignRes.status, 400);

  // Cross-user / traversal photoPath attempt must be rejected 400
  const traversalRes = await fetch(`${API_BASE}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokA}` },
    body: JSON.stringify({
      language: 'en',
      category: 'road damage',
      title: 'Traversal test',
      location: 'Sector 1',
      description: 'Testing photoPath ownership',
      photoPath: `${uidB}/stolen.jpg`,
    }),
  });
  assert.equal(traversalRes.status, 400);
  const traversalJson = await traversalRes.json();
  assert.equal(traversalJson.errorCode, 'INVALID_PHOTO_PATH');

  // Legitimate creation by Citizen A & Citizen B
  const createA = await fetch(`${API_BASE}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokA}` },
    body: JSON.stringify({
      language: 'en',
      category: 'road damage',
      title: 'Security test complaint A',
      location: 'Sector 14',
      description: 'Verified citizen A complaint',
    }),
  });
  assert.equal(createA.status, 201);
  const recA = (await createA.json()).complaint;
  assert.equal(recA.user_id, uidA);

  const createB = await fetch(`${API_BASE}/api/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokB}` },
    body: JSON.stringify({
      language: 'en',
      category: 'garbage',
      title: 'Security test complaint B',
      location: 'Sector 9',
      description: 'Verified citizen B complaint',
    }),
  });
  assert.equal(createB.status, 201);
  const recB = (await createB.json()).complaint;
  assert.equal(recB.user_id, uidB);

  // API retrieval isolation
  const listA = await fetch(`${PROXY_BASE}/api/complaints`, {
    headers: { Authorization: `Bearer ${tokA}` },
  });
  assert.equal(listA.status, 200);
  const listAJson = await listA.json();
  const idsA = (listAJson.complaints as Array<{ id: string }>).map((c) => c.id);
  assert.ok(idsA.includes(recA.id));
  assert.ok(!idsA.includes(recB.id));

  // Direct Supabase RLS isolation
  const directCrossRead = await sbA
    .from('complaints')
    .select('id')
    .eq('id', recB.id);
  assert.equal(directCrossRead.data?.length ?? 0, 0);

  // Direct Supabase Storage cross-user upload block
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  );
  const storageCross = await sbA.storage
    .from('complaint-evidence')
    .upload(`${uidB}/blocked.png`, pngBytes, { contentType: 'image/png' });
  assert.ok(storageCross.error, 'Cross-user storage upload must be blocked by RLS');
});
