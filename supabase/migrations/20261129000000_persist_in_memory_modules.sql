-- ==============================================================================
-- REBO V2: Persist In-Memory Modules in Supabase PostgreSQL
-- Migration Date: 2026-11-29
-- Tables:
--   - public.rebo_budget_items
--   - public.rebo_disiplin_summary
--   - public.rebo_disiplin_pembinaan
--   - public.rebo_lhkpn_records
--   - public.rebo_fasilitas_difabel
--   - public.rebo_backup_history
--   - public.rebo_backup_config
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Table: rebo_budget_items
CREATE TABLE IF NOT EXISTS public.rebo_budget_items (
    id TEXT PRIMARY KEY,
    kode_mak TEXT NOT NULL,
    nama_kegiatan TEXT NOT NULL,
    pilar_id INTEGER NOT NULL,
    pagu_anggaran_rp BIGINT NOT NULL DEFAULT 0,
    realisasi_anggaran_rp BIGINT NOT NULL DEFAULT 0,
    sisa_anggaran_rp BIGINT NOT NULL DEFAULT 0,
    persentase_penyerapan NUMERIC(6, 2) NOT NULL DEFAULT 0,
    status_pelaksanaan TEXT NOT NULL DEFAULT 'TERENCANA',
    tanggal_kegiatan TEXT NOT NULL,
    no_spj_atau_bukti TEXT NOT NULL DEFAULT '-',
    keterangan TEXT NOT NULL DEFAULT '',
    tahun INTEGER NOT NULL DEFAULT 2026,
    penanggung_jawab TEXT NOT NULL DEFAULT 'Tim Kerja ZI BPS Sitaro',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rebo_budget_items_tahun ON public.rebo_budget_items(tahun);
CREATE INDEX IF NOT EXISTS idx_rebo_budget_items_pilar ON public.rebo_budget_items(pilar_id);

DROP TRIGGER IF EXISTS trg_rebo_budget_items_updated_at ON public.rebo_budget_items;
CREATE TRIGGER trg_rebo_budget_items_updated_at
    BEFORE UPDATE ON public.rebo_budget_items
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Table: rebo_disiplin_summary
CREATE TABLE IF NOT EXISTS public.rebo_disiplin_summary (
    tahun INTEGER PRIMARY KEY,
    total_asn INTEGER NOT NULL DEFAULT 0,
    hukuman_ringan_count INTEGER NOT NULL DEFAULT 0,
    hukuman_sedang_count INTEGER NOT NULL DEFAULT 0,
    hukuman_berat_count INTEGER NOT NULL DEFAULT 0,
    pelanggaran_kode_etik_count INTEGER NOT NULL DEFAULT 0,
    status_nihil_hukuman_sedang_berat BOOLEAN NOT NULL DEFAULT true,
    persentase_kepatuhan_presensi NUMERIC(5, 2) NOT NULL DEFAULT 100,
    nomor_surat_keterangan_nihil TEXT NOT NULL,
    tanggal_surat_keterangan TEXT NOT NULL,
    pejabat_penandatangan TEXT NOT NULL,
    jabatan_penandatangan TEXT NOT NULL,
    nip_penandatangan TEXT NOT NULL,
    file_sk_nihil_url TEXT,
    catatan_audit TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_rebo_disiplin_summary_updated_at ON public.rebo_disiplin_summary;
CREATE TRIGGER trg_rebo_disiplin_summary_updated_at
    BEFORE UPDATE ON public.rebo_disiplin_summary
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Table: rebo_disiplin_pembinaan
CREATE TABLE IF NOT EXISTS public.rebo_disiplin_pembinaan (
    id TEXT PRIMARY KEY,
    tanggal TEXT NOT NULL,
    kategori TEXT NOT NULL,
    judul TEXT NOT NULL,
    deskripsi TEXT NOT NULL DEFAULT '',
    tindak_lanjut TEXT NOT NULL DEFAULT '',
    nomor_dokumen TEXT NOT NULL,
    lampiran_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rebo_disiplin_pembinaan_tanggal ON public.rebo_disiplin_pembinaan(tanggal DESC);

-- 4. Table: rebo_lhkpn_records
CREATE TABLE IF NOT EXISTS public.rebo_lhkpn_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    nama_pegawai TEXT NOT NULL,
    nip TEXT NOT NULL,
    jabatan TEXT NOT NULL,
    tipe_laporan TEXT NOT NULL,
    tahun_pelaporan INTEGER NOT NULL DEFAULT 2026,
    status TEXT NOT NULL DEFAULT 'BELUM_LAPOR',
    tanggal_lapor TEXT,
    nomor_tanda_terima TEXT,
    bukti_tanda_terima_url TEXT,
    no_whatsapp TEXT NOT NULL DEFAULT '',
    reminder_count INTEGER NOT NULL DEFAULT 0,
    last_reminder_sent_at TIMESTAMPTZ,
    catatan_verifikasi TEXT,
    verified_at TIMESTAMPTZ,
    verified_by TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rebo_lhkpn_records_tahun ON public.rebo_lhkpn_records(tahun_pelaporan);
CREATE INDEX IF NOT EXISTS idx_rebo_lhkpn_records_status ON public.rebo_lhkpn_records(status);

DROP TRIGGER IF EXISTS trg_rebo_lhkpn_records_updated_at ON public.rebo_lhkpn_records;
CREATE TRIGGER trg_rebo_lhkpn_records_updated_at
    BEFORE UPDATE ON public.rebo_lhkpn_records
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Table: rebo_fasilitas_difabel
CREATE TABLE IF NOT EXISTS public.rebo_fasilitas_difabel (
    id TEXT PRIMARY KEY,
    nama_fasilitas TEXT NOT NULL,
    kategori TEXT NOT NULL,
    kondisi TEXT NOT NULL DEFAULT 'SANGAT_BAIK',
    lokasi_spesifik TEXT NOT NULL,
    deskripsi TEXT NOT NULL DEFAULT '',
    standar_regulasi TEXT NOT NULL,
    foto_dokumentasi_url TEXT NOT NULL,
    is_tersedia BOOLEAN NOT NULL DEFAULT true,
    terakhir_diperiksa TEXT NOT NULL,
    petugas_pemeriksa TEXT NOT NULL,
    spesifikasi_teknis TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rebo_fasilitas_difabel_kategori ON public.rebo_fasilitas_difabel(kategori);

DROP TRIGGER IF EXISTS trg_rebo_fasilitas_difabel_updated_at ON public.rebo_fasilitas_difabel;
CREATE TRIGGER trg_rebo_fasilitas_difabel_updated_at
    BEFORE UPDATE ON public.rebo_fasilitas_difabel
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Table: rebo_backup_history
CREATE TABLE IF NOT EXISTS public.rebo_backup_history (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    storage_destination TEXT NOT NULL,
    size_bytes BIGINT NOT NULL DEFAULT 0,
    checksum_sha256 TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'SUCCESS',
    total_records INTEGER NOT NULL DEFAULT 0,
    tables_included TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_automated BOOLEAN NOT NULL DEFAULT false,
    storage_path TEXT,
    notes TEXT,
    environment TEXT DEFAULT 'production'
);

CREATE INDEX IF NOT EXISTS idx_rebo_backup_history_created_at ON public.rebo_backup_history(created_at DESC);

-- 7. Table: rebo_backup_config
CREATE TABLE IF NOT EXISTS public.rebo_backup_config (
    id TEXT PRIMARY KEY DEFAULT 'default',
    enabled BOOLEAN NOT NULL DEFAULT true,
    frequency TEXT NOT NULL DEFAULT 'DAILY',
    target_destination TEXT NOT NULL DEFAULT 'GOOGLE_CLOUD_STORAGE',
    auto_prune_days INTEGER NOT NULL DEFAULT 30,
    backup_time TEXT NOT NULL DEFAULT '02:00',
    retention_copies INTEGER NOT NULL DEFAULT 14,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    notify_on_failure BOOLEAN NOT NULL DEFAULT true,
    notification_email TEXT NOT NULL DEFAULT '',
    gcs_bucket_name TEXT,
    s3_bucket_name TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_rebo_backup_config_updated_at ON public.rebo_backup_config;
CREATE TRIGGER trg_rebo_backup_config_updated_at
    BEFORE UPDATE ON public.rebo_backup_config
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Row Level Security (RLS) & Policies
ALTER TABLE public.rebo_budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_disiplin_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_disiplin_pembinaan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_lhkpn_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_fasilitas_difabel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_backup_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rebo_backup_config ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN SELECT unnest(ARRAY[
        'rebo_budget_items',
        'rebo_disiplin_summary',
        'rebo_disiplin_pembinaan',
        'rebo_lhkpn_records',
        'rebo_fasilitas_difabel',
        'rebo_backup_history',
        'rebo_backup_config'
    ]) LOOP
        EXECUTE format('DROP POLICY IF EXISTS "allow_all_on_%s" ON public.%I', tbl, tbl);
        EXECUTE format('CREATE POLICY "allow_all_on_%s" ON public.%I FOR ALL USING (true) WITH CHECK (true)', tbl, tbl);
    END LOOP;
END $$;
