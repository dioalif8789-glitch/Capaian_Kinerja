import { KegiatanItem } from '../types';

export function formatRupiah(amount: number): string {
  if (isNaN(amount)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  if (isNaN(num)) return '0';
  return new Intl.NumberFormat('id-ID').format(num);
}

export function formatPercent(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.0%';
  return `${value.toFixed(1)}%`;
}

export function calculatePercent(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0) return 0;
  return Math.min(100, Math.max(0, (numerator / denominator) * 100));
}

export function calculateActualPercent(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0) return 0;
  return (numerator / denominator) * 100;
}

export function getStatusBadge(persenAnggaran: number, persenOutput: number): {
  label: string;
  color: string;
  bg: string;
  border: string;
} {
  const avg = (persenAnggaran + persenOutput) / 2;
  if (avg >= 85) {
    return {
      label: 'Sangat Baik',
      color: 'text-emerald-800',
      bg: 'bg-emerald-100',
      border: 'border-emerald-300',
    };
  } else if (avg >= 70) {
    return {
      label: 'Baik',
      color: 'text-blue-800',
      bg: 'bg-blue-100',
      border: 'border-blue-300',
    };
  } else if (avg >= 50) {
    return {
      label: 'Perlu Perhatian',
      color: 'text-amber-800',
      bg: 'bg-amber-100',
      border: 'border-amber-300',
    };
  } else {
    return {
      label: 'Kritis / Tertinggal',
      color: 'text-rose-800',
      bg: 'bg-rose-100',
      border: 'border-rose-300',
    };
  }
}

/**
 * Parses Google Spreadsheet URL to extract Sheet ID
 */
export function extractGoogleSheetId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

/**
 * Converts items to TSV (Tab Separated Values) for easy pasting directly into Google Sheets
 */
export function exportToGoogleSheetsTSV(items: KegiatanItem[]): string {
  const headers = [
    'Kode Kegiatan',
    'Nama Bidang',
    'Nama Kegiatan',
    'Pagu Awal (Rp)',
    'Pagu Setelah Revisi (Rp)',
    'Realisasi Anggaran (Rp)',
    '% Realisasi Anggaran',
    'Sisa Anggaran (Rp)',
    'Target Output',
    'Satuan',
    'Realisasi Target Output',
    '% Capaian Output',
    'Keterangan & Kendala',
    'Terakhir Diperbarui',
    'Admin Pengubah',
  ];

  const rows = items.map((item) => {
    const persenAnggaran = calculateActualPercent(item.realisasiAnggaran, item.paguSetelahRevisi || item.paguAwal);
    const sisa = (item.paguSetelahRevisi || item.paguAwal) - item.realisasiAnggaran;
    const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);

    return [
      item.kodeKegiatan,
      item.namaBidang,
      `"${item.namaKegiatan.replace(/"/g, '""')}"`,
      item.paguAwal,
      item.paguSetelahRevisi,
      item.realisasiAnggaran,
      persenAnggaran.toFixed(2) + '%',
      sisa,
      item.targetOutput,
      item.satuanTarget,
      item.realisasiTargetOutput,
      persenOutput.toFixed(2) + '%',
      `"${(item.keterangan + (item.kendala ? ' | Kendala: ' + item.kendala : '')).replace(/"/g, '""')}"`,
      item.lastUpdated,
      item.updatedBy,
    ].join('\t');
  });

  return [headers.join('\t'), ...rows].join('\n');
}

/**
 * Converts items to standard CSV string
 */
export function exportToCSV(items: KegiatanItem[]): string {
  const headers = [
    'Kode Kegiatan',
    'Nama Bidang',
    'Nama Kegiatan',
    'Pagu Awal',
    'Pagu Setelah Revisi',
    'Realisasi Anggaran',
    'Persen Realisasi Anggaran',
    'Sisa Anggaran',
    'Target Output',
    'Satuan',
    'Realisasi Target Output',
    'Persen Capaian Output',
    'Keterangan',
    'Kendala',
    'Terakhir Diperbarui',
    'Petugas',
  ];

  const rows = items.map((item) => {
    const persenAnggaran = calculateActualPercent(item.realisasiAnggaran, item.paguSetelahRevisi || item.paguAwal);
    const sisa = (item.paguSetelahRevisi || item.paguAwal) - item.realisasiAnggaran;
    const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);

    return [
      `"${item.kodeKegiatan}"`,
      `"${item.namaBidang}"`,
      `"${item.namaKegiatan.replace(/"/g, '""')}"`,
      item.paguAwal,
      item.paguSetelahRevisi,
      item.realisasiAnggaran,
      `"${persenAnggaran.toFixed(2)}%"`,
      sisa,
      item.targetOutput,
      `"${item.satuanTarget}"`,
      item.realisasiTargetOutput,
      `"${persenOutput.toFixed(2)}%"`,
      `"${(item.keterangan || '').replace(/"/g, '""')}"`,
      `"${(item.kendala || '').replace(/"/g, '""')}"`,
      `"${item.lastUpdated}"`,
      `"${item.updatedBy}"`,
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Parses pasted CSV / TSV text or Google Sheets rows
 */
export function parseSpreadsheetText(rawText: string, currentUser: string): KegiatanItem[] {
  const lines = rawText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const items: KegiatanItem[] = [];
  const startIndex = lines[0].toLowerCase().includes('kode') || lines[0].toLowerCase().includes('kegiatan') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Detect delimiter: tab or comma or semicolon
    let parts: string[] = [];
    if (line.includes('\t')) {
      parts = line.split('\t');
    } else if (line.includes(';')) {
      parts = line.split(';');
    } else {
      // Basic CSV split with quotes handled
      const regex = /(?:^|,)("(?:[^"]|"")*"|[^,]*)/g;
      const matches: string[] = [];
      let match;
      while ((match = regex.exec(line)) !== null) {
        let val = match[1] || '';
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.slice(1, -1).replace(/""/g, '"');
        }
        matches.push(val.trim());
        if (regex.lastIndex >= line.length) break;
      }
      parts = matches;
    }

    if (parts.length >= 7) {
      const kode = parts[0]?.trim() || `005.01.WA.1066.${String(i).padStart(3, '0')}`;
      const bidangRaw = parts[1]?.trim() || 'Pembinaan';
      const namaKegiatan = parts[2]?.trim() || 'Kegiatan Operasional';
      const paguAwal = cleanNumber(parts[3]) || 100000000;
      const paguRevisi = cleanNumber(parts[4]) || paguAwal;
      const realisasi = cleanNumber(parts[5]) || 0;
      const targetOutput = cleanNumber(parts[7] || parts[6]) || 10;
      const satuan = parts[8]?.trim() || 'Laporan';
      const realisasiOutput = cleanNumber(parts[9] || parts[7]) || 0;
      const keterangan = parts[10]?.trim() || 'Diimpor dari Google Spreadsheet';

      // Map bidang safely
      let namaBidang: KegiatanItem['namaBidang'] = 'Pembinaan';
      const bLower = bidangRaw.toLowerCase();
      if (bLower.includes('intel')) namaBidang = 'Intelijen';
      else if (bLower.includes('pidum') || bLower.includes('umum')) namaBidang = 'Tindak Pidana Umum';
      else if (bLower.includes('pidsus') || bLower.includes('khusus')) namaBidang = 'Tindak Pidana Khusus';
      else if (bLower.includes('datun') || bLower.includes('perdata')) namaBidang = 'Perdata dan Tata Usaha Negara';
      else if (bLower.includes('pb3r') || bLower.includes('bukti') || bLower.includes('rampasan'))
        namaBidang = 'Pengelolaan Barang Bukti & Barang Rampasan';

      items.push({
        id: `import-${Date.now()}-${i}`,
        kodeKegiatan: kode,
        namaBidang,
        namaKegiatan,
        paguAwal,
        paguSetelahRevisi: paguRevisi,
        realisasiAnggaran: realisasi,
        targetOutput: Math.max(1, targetOutput),
        satuanTarget: satuan,
        realisasiTargetOutput: realisasiOutput,
        keterangan,
        triwulanTarget: 'Tahunan',
        lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
        updatedBy: `${currentUser} (Sync Spreadsheet)`,
      });
    }
  }

  return items;
}

function cleanNumber(val: any): number {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const str = String(val).replace(/Rp|\.|,/g, (match) => (match === ',' ? '.' : '')).replace(/[^0-9.-]/g, '');
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}
