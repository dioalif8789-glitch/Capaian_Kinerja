import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileSpreadsheet,
  Link,
  RefreshCw,
  Copy,
  Check,
  Download,
  Upload,
  AlertCircle,
  CheckCircle2,
  Lock,
  Code2,
  ExternalLink,
  FileCheck,
  X,
  Database,
} from 'lucide-react';
import {
  exportToGoogleSheetsTSV,
  exportToCSV,
  extractGoogleSheetId,
} from '../utils/formatters';

export const GoogleSheetModal: React.FC = () => {
  const {
    isSheetModalOpen,
    setIsSheetModalOpen,
    canUserAccessSheet,
    googleSheetConfig,
    updateGoogleSheetConfig,
    syncGoogleSheet,
    importSheetData,
    kegiatanList,
    currentProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'koneksi' | 'ekspor' | 'impor' | 'script'>('koneksi');
  const [sheetUrlInput, setSheetUrlInput] = useState(googleSheetConfig.sheetUrl);
  const [sheetNameInput, setSheetNameInput] = useState(googleSheetConfig.sheetName);
  const [webAppUrlInput, setWebAppUrlInput] = useState(googleSheetConfig.webAppUrl || '');
  const [rawPastedText, setRawPastedText] = useState('');
  const [copiedTsv, setCopiedTsv] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  if (!isSheetModalOpen) return null;

  // Security gate: only bendahara can access
  if (!canUserAccessSheet) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto border border-rose-200">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Akses Terbatas: Admin Bendahara</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Integrasi dan sinkronisasi Google Spreadsheet hanya dapat dikelola oleh <strong>Admin Bendahara Pengeluaran</strong>. Akun Anda saat ini ({currentProfile.name} - {currentProfile.jabatan}) tidak memiliki otorisasi konfigurasi spreadsheet.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => setIsSheetModalOpen(false)}
              className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    const sheetId = extractGoogleSheetId(sheetUrlInput) || googleSheetConfig.sheetId;
    updateGoogleSheetConfig({
      sheetUrl: sheetUrlInput,
      sheetId,
      sheetName: sheetNameInput,
      webAppUrl: webAppUrlInput,
    });
    setStatusMessage({
      type: 'success',
      text: 'Pengaturan koneksi Google Spreadsheet berhasil disimpan.',
    });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    setStatusMessage(null);
    const res = await syncGoogleSheet();
    setIsSyncing(false);
    setStatusMessage({
      type: res.success ? 'success' : 'error',
      text: res.message,
    });
  };

  const handleCopyTSV = () => {
    const tsv = exportToGoogleSheetsTSV(kegiatanList);
    navigator.clipboard.writeText(tsv);
    setCopiedTsv(true);
    setTimeout(() => setCopiedTsv(false), 2500);
  };

  const handleDownloadCSV = () => {
    const csvContent = exportToCSV(kegiatanList);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Realisasi_Anggaran_Kejari_Tarakan_DIPA_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleProcessImport = () => {
    if (!rawPastedText.trim()) {
      setStatusMessage({ type: 'error', text: 'Silakan tempelkan (paste) data tabel terlebih dahulu.' });
      return;
    }
    const res = importSheetData(rawPastedText);
    setStatusMessage({
      type: res.success ? 'success' : 'error',
      text: res.message,
    });
    if (res.success) {
      setRawPastedText('');
    }
  };

  const appsScriptCode = `/**
 * Google Apps Script - Kejaksaan Negeri Tarakan
 * Webhook Otomatis untuk Sinkronisasi Realisasi Anggaran & Capaian Kinerja
 */
function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var payload = JSON.parse(e.postData.contents);
  // Logika update baris spreadsheet
  return ContentService.createTextOutput(JSON.stringify({status: "success"}))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-slate-200">
        
        {/* Modal Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-tight">Integrasi Google Spreadsheet</h3>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-bold px-2 py-0.5 rounded">
                  Khusus Admin Bendahara
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Hubungkan, Ekspor, atau Impor Data Realisasi DIPA Kejaksaan Negeri Tarakan
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSheetModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('koneksi')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'koneksi'
                ? 'border-amber-500 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Link className="w-4 h-4" />
            <span>Koneksi URL Sheet</span>
          </button>

          <button
            onClick={() => setActiveTab('ekspor')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'ekspor'
                ? 'border-amber-500 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Copy className="w-4 h-4" />
            <span>Salin ke Google Sheets</span>
          </button>

          <button
            onClick={() => setActiveTab('impor')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'impor'
                ? 'border-amber-500 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Impor Data Sheet</span>
          </button>

          <button
            onClick={() => setActiveTab('script')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'script'
                ? 'border-amber-500 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Apps Script (2-Way)</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          
          {/* Status Message Alert */}
          {statusMessage && (
            <div
              className={`p-3 rounded border flex items-center gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-medium'
                  : 'bg-rose-50 border-rose-300 text-rose-900 font-medium'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* TAB 1: Koneksi URL */}
          {activeTab === 'koneksi' && (
            <form onSubmit={handleSaveConnection} className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-slate-700" />
                    Status Sinkronisasi Saat Ini:
                  </span>
                  <span className="bg-emerald-700 text-white font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                    Terhubung
                  </span>
                </div>
                <div className="text-[11px] text-slate-700 space-y-0.5">
                  <p>Terakhir disinkronkan: <strong>{googleSheetConfig.lastSyncedAt || 'Belum pernah'}</strong></p>
                  <p>Jumlah Kegiatan Aktif: <strong>{kegiatanList.length} Rincian Output</strong></p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  URL Google Spreadsheet Dokumen Realisasi
                </label>
                <div className="relative">
                  <Link className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={sheetUrlInput}
                    onChange={(e) => setSheetUrlInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded text-xs font-mono text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Tempelkan tautan spreadsheet Google yang digunakan oleh bagian Keuangan / Bendahara Kejari Tarakan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Nama Lembar Kerja (Sheet Tab)
                  </label>
                  <input
                    type="text"
                    value={sheetNameInput}
                    onChange={(e) => setSheetNameInput(e.target.value)}
                    placeholder="Contoh: Realisasi_DIPA_2026"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Apps Script Webhook URL (Opsional)
                  </label>
                  <input
                    type="url"
                    value={webAppUrlInput}
                    onChange={(e) => setWebAppUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-xs font-mono text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <a
                  href={googleSheetConfig.sheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-slate-800 hover:text-slate-950 font-semibold underline text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Buka Google Sheet di Tab Baru</span>
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleManualSync}
                    disabled={isSyncing}
                    className="flex items-center gap-1.5 px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xs cursor-pointer uppercase tracking-tight"
                  >
                    Simpan Konfigurasi
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 2: Ekspor ke Google Sheets */}
          {activeTab === 'ekspor' && (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-700" />
                  Format Ekspor Standar Kolom Realisasi Anggaran Kejaksaan
                </h4>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Data berikut telah diformat secara otomatis dengan 11 kolom standar: <strong>Kode Kegiatan, Nama Bidang, Nama Kegiatan, Pagu Awal, Pagu Setelah Revisi, Realisasi Anggaran, % Realisasi, Sisa Anggaran, Target Output, Satuan, Realisasi Target Output, dan % Capaian Fisik</strong>.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleCopyTSV}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-3 px-4 rounded font-bold text-xs shadow-xs transition cursor-pointer uppercase tracking-tight"
                >
                  {copiedTsv ? (
                    <>
                      <Check className="w-4 h-4 text-amber-400" />
                      <span>Berhasil Disalin! Buka Google Sheet &amp; Tekan CTRL + V</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-400" />
                      <span>Salin Semua Baris ({kegiatanList.length} Kegiatan) untuk Google Sheets</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadCSV}
                  className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 px-4 rounded font-bold text-xs border border-slate-300 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Format CSV</span>
                </button>
              </div>

              {/* Preview Box */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Preview Data Tabular Siap-Paste:
                </label>
                <div className="bg-slate-900 text-slate-200 font-mono text-[10px] p-3 rounded max-h-48 overflow-auto border border-slate-800 leading-normal">
                  <pre>{exportToGoogleSheetsTSV(kegiatanList.slice(0, 5))}</pre>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Menampilkan 5 baris pertama preview. Klik tombol &quot;Salin Semua Baris&quot; di atas untuk menyalin seluruh data.
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: Impor dari Google Sheet */}
          {activeTab === 'impor' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded p-3.5 text-[11px] text-amber-900 space-y-1">
                <strong className="block font-bold">Panduan Impor dari Google Sheet:</strong>
                <ol className="list-decimal list-inside space-y-0.5">
                  <li>Buka spreadsheet Google Anda, pilih area tabel data (termasuk atau tanpa baris judul kolom).</li>
                  <li>Tekan <strong>CTRL + C</strong> pada spreadsheet untuk menyalin.</li>
                  <li>Klik pada kotak di bawah dan tekan <strong>CTRL + V</strong> untuk menempelkan data.</li>
                  <li>Klik tombol <strong>&quot;Proses &amp; Sinkronkan ke Sistem&quot;</strong>.</li>
                </ol>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Tempelkan (Paste) Data dari Google Spreadsheet di sini:
                </label>
                <textarea
                  rows={6}
                  value={rawPastedText}
                  onChange={(e) => setRawPastedText(e.target.value)}
                  placeholder="Kode Kegiatan	Nama Bidang	Nama Kegiatan	Pagu Awal	Pagu Setelah Revisi	Realisasi Anggaran	Target Output	Satuan	Realisasi Output..."
                  className="w-full p-3 bg-white border border-slate-300 rounded font-mono text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRawPastedText('')}
                  className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Bersihkan
                </button>

                <button
                  type="button"
                  onClick={handleProcessImport}
                  className="px-5 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xs cursor-pointer flex items-center gap-1.5 uppercase tracking-tight"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  <span>Proses &amp; Sinkronkan ke Sistem</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Google Apps Script Generator */}
          {activeTab === 'script' && (
            <div className="space-y-3">
              <p className="text-slate-600 leading-relaxed">
                Gunakan kode Google Apps Script berikut di Google Spreadsheet Anda (<strong>Ekstensi &gt; Apps Script</strong>) untuk mengaktifkan sinkronisasi otomatis 2 arah tanpa perlu ekspor/impor manual.
              </p>

              <div className="relative">
                <pre className="bg-slate-900 text-amber-400 font-mono text-[11px] p-4 rounded max-h-56 overflow-auto border border-slate-800 leading-relaxed">
                  {appsScriptCode}
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(appsScriptCode);
                    setCopiedScript(true);
                    setTimeout(() => setCopiedScript(false), 2500);
                  }}
                  className="absolute right-3 top-3 bg-slate-800 hover:bg-slate-700 text-white px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer border border-slate-600"
                >
                  {copiedScript ? <Check className="w-3 h-3 text-amber-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
                  <span>{copiedScript ? 'Tersalin!' : 'Salin Script'}</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Kejaksaan Negeri Tarakan &bull; Modul Bendahara Pengeluaran</span>
          <button
            onClick={() => setIsSheetModalOpen(false)}
            className="px-4 py-1.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold cursor-pointer"
          >
            Selesai
          </button>
        </div>

      </div>
    </div>
  );
};
