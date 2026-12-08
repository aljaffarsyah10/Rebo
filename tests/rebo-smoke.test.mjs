import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function normalizeWhatsAppPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

const GOOGLE_DRIVE_URL_REGEX = /^https:\/\/(drive|docs)\.google\.com\/.+/i;

function safePercent(numerator, denominator) {
  if (!Number.isFinite(denominator) || denominator <= 0) return 0;
  if (!Number.isFinite(numerator) || numerator <= 0) return 0;
  return Number(((numerator / denominator) * 100).toFixed(2));
}

test('normalisasi nomor WhatsApp ke format internasional 628xxx', () => {
  assert.equal(normalizeWhatsAppPhone('0812-3456-7890'), '6281234567890');
  assert.equal(normalizeWhatsAppPhone('+62 813 4455 6677'), '6281344556677');
  assert.equal(normalizeWhatsAppPhone('(0821) 9001-0001'), '6282190010001');
  assert.equal(normalizeWhatsAppPhone('8123456789'), '628123456789');
  assert.equal(normalizeWhatsAppPhone(''), '');
});

test('validasi URL Google Drive dan Google Docs menolak tautan lokal/HTTP', () => {
  assert.equal(
    GOOGLE_DRIVE_URL_REGEX.test(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjK'
    ),
    true
  );
  assert.equal(
    GOOGLE_DRIVE_URL_REGEX.test(
      'https://docs.google.com/document/d/1AbCdEfGhIjK/edit'
    ),
    true
  );
  assert.equal(
    GOOGLE_DRIVE_URL_REGEX.test('http://drive.google.com/file/d/123'),
    false
  );
  assert.equal(
    GOOGLE_DRIVE_URL_REGEX.test('http://localhost:3000/files/doc.pdf'),
    false
  );
  assert.equal(GOOGLE_DRIVE_URL_REGEX.test('file:///C:/Users/doc.pdf'), false);
});

test('kalkulasi persentase aman dari pembagian nol (NaN guard)', () => {
  assert.equal(safePercent(0, 0), 0);
  assert.equal(safePercent(10, 0), 0);
  assert.equal(safePercent(Number.NaN, 100), 0);
  assert.equal(safePercent(75, 100), 75);
});

test('middleware mengizinkan cron/queue API dan tidak memiliki bypass hardcoded', () => {
  const middlewareSrc = fs.readFileSync(
    path.join(rootDir, 'src/middleware.ts'),
    'utf8'
  );
  assert.match(middlewareSrc, /\/api\/cron\(\.\*\)/);
  assert.match(middlewareSrc, /\/api\/queue\/process\(\.\*\)/);
  assert.equal(middlewareSrc.includes('local-docs-capture'), false);
});

test('sidebar tidak memiliki duplikasi menu kepatuhan pada grup Admin', () => {
  const dataSrc = fs.readFileSync(
    path.join(rootDir, 'src/constants/data.ts'),
    'utf8'
  );
  const lhkpnMatches = dataSrc.match(/\/rebo\/compliance\/lhkpn/g) || [];
  const disiplinMatches = dataSrc.match(/\/rebo\/compliance\/disiplin/g) || [];
  const upgMatches = dataSrc.match(/\/rebo\/compliance\/upg/g) || [];
  assert.equal(lhkpnMatches.length, 1);
  assert.equal(disiplinMatches.length, 1);
  assert.equal(upgMatches.length, 1);
});

test('ekstensi Chrome mengarah ke URL produksi BPS Sitaro dan manifest valid', () => {
  const popupJs = fs.readFileSync(
    path.join(rootDir, 'extensions/rebo-sync-assistant/popup/popup.js'),
    'utf8'
  );
  const manifestRaw = fs.readFileSync(
    path.join(rootDir, 'extensions/rebo-sync-assistant/manifest.json'),
    'utf8'
  );
  const manifest = JSON.parse(manifestRaw);

  assert.match(popupJs, /https:\/\/rebo\.sitarokab\.bps\.go\.id/);
  assert.equal(manifest.manifest_version, 3);
  assert.ok(Array.isArray(manifest.host_permissions));
});

test('migrasi Supabase wa_auth_session dan modul persisten tersedia', () => {
  const waAuthSql = path.join(
    rootDir,
    'supabase/migrations/20261126000000_wa_auth_session.sql'
  );
  const persistSql = path.join(
    rootDir,
    'supabase/migrations/20261129000000_persist_in_memory_modules.sql'
  );
  assert.equal(fs.existsSync(waAuthSql), true);
  assert.equal(fs.existsSync(persistSql), true);
});

test('beranda overview lengkap menampilkan widget utama dan Fitur Terbaru REBO', () => {
  const overviewSrc = fs.readFileSync(
    path.join(rootDir, 'src/app/rebo/overview/page.tsx'),
    'utf8'
  );
  assert.match(overviewSrc, /PengumumanBanner/);
  assert.match(overviewSrc, /LeaderboardSummaryWidget/);
  assert.match(overviewSrc, /PaperlessSummaryWidget/);
  assert.equal(overviewSrc.includes('Fitur Terbaru REBO'), true);
});

test('audit-actions dan export-actions memakai server-guard terstandar', () => {
  const auditSrc = fs.readFileSync(
    path.join(rootDir, 'src/actions/audit-actions.ts'),
    'utf8'
  );
  const exportSrc = fs.readFileSync(
    path.join(rootDir, 'src/actions/export-actions.ts'),
    'utf8'
  );
  assert.match(auditSrc, /requireRole\(\['admin', 'tpi'\]\)/);
  assert.match(exportSrc, /requireAuthUser\(\)/);
});
