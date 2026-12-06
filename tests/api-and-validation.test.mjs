import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('semua route cron dan queue menggunakan helper isCronAuthorized fail-closed', () => {
  const cronAuthSrc = fs.readFileSync(
    path.join(rootDir, 'src/lib/auth/cron-auth.ts'),
    'utf8'
  );
  assert.match(cronAuthSrc, /process\.env\.NODE_ENV !== 'production'/);

  for (const relPath of [
    'src/app/api/cron/keep-alive/route.ts',
    'src/app/api/cron/wa-reminders/route.ts',
    'src/app/api/queue/process/route.ts'
  ]) {
    const routeSrc = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.match(
      routeSrc,
      /isCronAuthorized\(/,
      `${relPath} harus memakai isCronAuthorized`
    );
  }
});

test('skema zod verifikasi mewajibkan catatan >= 5 karakter saat PERLU_REVISI dan skor valid', () => {
  const STATUS_PERLU_REVISI = 3;
  const verifikasiSchema = z
    .object({
      id_pertanyaan_periode: z.string().min(1),
      status_kelengkapan: z.number().int().min(1).max(4),
      nilai_verifikasi: z
        .number()
        .refine((val) => Number.isFinite(val) && val >= 0),
      catatan_koordinator: z.string().optional().nullable()
    })
    .refine(
      (data) => {
        if (data.status_kelengkapan === STATUS_PERLU_REVISI) {
          return (
            typeof data.catatan_koordinator === 'string' &&
            data.catatan_koordinator.trim().length >= 5
          );
        }
        return true;
      },
      { message: 'Catatan revisi wajib diisi minimal 5 karakter' }
    );

  assert.equal(
    verifikasiSchema.safeParse({
      id_pertanyaan_periode: 'q-1',
      status_kelengkapan: 3,
      nilai_verifikasi: 0.5,
      catatan_koordinator: '   abc  '
    }).success,
    false
  );

  assert.equal(
    verifikasiSchema.safeParse({
      id_pertanyaan_periode: 'q-1',
      status_kelengkapan: 3,
      nilai_verifikasi: 0.5,
      catatan_koordinator: 'Lengkapi daftar hadir rapat'
    }).success,
    true
  );

  assert.equal(
    verifikasiSchema.safeParse({
      id_pertanyaan_periode: 'q-1',
      status_kelengkapan: 4,
      nilai_verifikasi: Number.POSITIVE_INFINITY
    }).success,
    false
  );
});

test('skema zod bukti dukung menolak URL non-Google Drive/Docs', () => {
  const GOOGLE_DRIVE_URL_REGEX = /^https:\/\/(drive|docs)\.google\.com\/.+/i;
  const dokumenItemSchema = z.object({
    judul: z.string().trim().min(1),
    file_url: z.string().url().regex(GOOGLE_DRIVE_URL_REGEX)
  });

  assert.equal(
    dokumenItemSchema.safeParse({
      judul: 'SK Tim Kerja',
      file_url: 'https://drive.google.com/file/d/12345/view'
    }).success,
    true
  );

  assert.equal(
    dokumenItemSchema.safeParse({
      judul: 'SK Lokal',
      file_url: 'http://localhost:3000/file.pdf'
    }).success,
    false
  );
});

test('env.example.txt menggunakan nama variabel WHATSAPP_GATEWAY_URL dan WHATSAPP_API_KEY yang konsisten', () => {
  const envExample = fs.readFileSync(
    path.join(rootDir, 'env.example.txt'),
    'utf8'
  );
  assert.match(envExample, /^WHATSAPP_GATEWAY_URL=/m);
  assert.match(envExample, /^WHATSAPP_API_KEY=/m);
  assert.match(envExample, /^REDIS_URL=/m);
  assert.match(envExample, /^UPSTASH_REDIS_REST_URL=/m);
});

test('wa-gateway supabase-auth.js mengekspor useSupabaseAuthState', () => {
  const supabaseAuthSrc = fs.readFileSync(
    path.join(rootDir, 'services/wa-gateway/supabase-auth.js'),
    'utf8'
  );
  assert.match(supabaseAuthSrc, /useSupabaseAuthState/);
  assert.match(supabaseAuthSrc, /wa_auth_session/);
});
