import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KegiatanItem, BidangType } from '../types';
import { BIDANG_LIST } from '../data/initialData';
import {
  formatRupiah,
  formatPercent,
  calculateActualPercent,
  getStatusBadge,
  exportToCSV,
  exportToGoogleSheetsTSV,
} from '../utils/formatters';
import {
  Search,
  Filter,
  Edit3,
  Trash2,
  Lock,
  PlusCircle,
  FileSpreadsheet,
  Download,
  Copy,
  Check,
  Zap,
  ArrowUpDown,
  AlertTriangle,
  Info,
  Calendar,
  Printer,
  FileText,
  TrendingUp,
  Target,
  Building2,
  ChevronRight,
} from 'lucide-react';
import { downloadDipaPdf } from '../utils/pdfGenerator';

export const KegiatanTable: React.FC = () => {
  const {
    filteredKegiatanList,
    searchQuery,
    setSearchQuery,
    selectedBidang,
    setSelectedBidang,
    selectedTriwulan,
    setSelectedTriwulan,
    selectedStatusFilter,
    setSelectedStatusFilter,
    setEditingKegiatan,
    setIsAddModalOpen,
    deleteKegiatan,
    quickUpdateRealisasi,
    canUserEditItem,
    currentProfile,
    setIsSheetModalOpen,
    canUserAccessSheet,
    setIsPrintViewOpen,
  } = useApp();

  // Quick edit state for fast realisasi update
  const [quickEditItem, setQuickEditItem] = useState<KegiatanItem | null>(null);
  const [quickRealisasiAnggaran, setQuickRealisasiAnggaran] = useState<number>(0);
  const [quickRealisasiOutput, setQuickRealisasiOutput] = useState<number>(0);
  const [quickKeterangan, setQuickKeterangan] = useState<string>('');
  const [copiedToast, setCopiedToast] = useState(false);
  const [pdfDownloading, setPdfDownloading] = useState(false);

  // In-app Delete Item Confirmation
  const [itemToDelete, setItemToDelete] = useState<KegiatanItem | null>(null);

  // Sorting
  const [sortField, setSortField] = useState<keyof KegiatanItem>('kodeKegiatan');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof KegiatanItem) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedList = [...filteredKegiatanList].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (typeof valA === 'string') {
      return sortOrder === 'asc'
        ? (valA as string).localeCompare(valB as string)
        : (valB as string).localeCompare(valA as string);
    }
    if (typeof valA === 'number') {
      return sortOrder === 'asc'
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    }
    return 0;
  });

  const openQuickUpdate = (item: KegiatanItem) => {
    setQuickEditItem(item);
    setQuickRealisasiAnggaran(item.realisasiAnggaran);
    setQuickRealisasiOutput(item.realisasiTargetOutput);
    setQuickKeterangan(item.keterangan || '');
  };

  const handleSaveQuickUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditItem) return;
    quickUpdateRealisasi(
      quickEditItem.id,
      Number(quickRealisasiAnggaran),
      Number(quickRealisasiOutput),
      quickKeterangan
    );
    setQuickEditItem(null);
  };

  const handleCopyToClipboard = () => {
    const tsv = exportToGoogleSheetsTSV(filteredKegiatanList);
    navigator.clipboard.writeText(tsv);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const handleDownloadCSV = () => {
    const csvContent = exportToCSV(filteredKegiatanList);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Realisasi_Anggaran_Kejari_Tarakan_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadDirectPDF = () => {
    try {
      setPdfDownloading(true);
      const fileNameBidang =
        selectedBidang !== 'Semua Bidang' && selectedBidang !== 'Semua'
          ? `_${selectedBidang.replace(/\s+/g, '_')}`
          : '_Semua_Bidang';
      const filename = `Laporan_DIPA_Kejari_Tarakan${fileNameBidang}_${new Date().toISOString().slice(0, 10)}.pdf`;

      const paguRevisiTot = summaryTotals.paguRevisi;
      const realisasiTot = summaryTotals.realisasi;
      const sisaTot = paguRevisiTot - realisasiTot;
      const persenReal = paguRevisiTot > 0 ? (realisasiTot / paguRevisiTot) * 100 : 0;
      const persenOut =
        summaryTotals.targetOutput > 0
          ? (summaryTotals.realisasiOutput / summaryTotals.targetOutput) * 100
          : 0;

      downloadDipaPdf(
        {
          kegiatanList: sortedList,
          totalPaguAwal: summaryTotals.paguAwal,
          totalPaguRevisi: paguRevisiTot,
          totalRealisasiAnggaran: realisasiTot,
          totalSisaAnggaran: sisaTot,
          persentaseRealisasiKeseluruhan: persenReal,
          rataRataCapaianOutputKeseluruhan: persenOut,
          filteredBidang: selectedBidang !== 'Semua' && selectedBidang !== 'Semua Bidang' ? selectedBidang : undefined,
        },
        filename
      );
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setPdfDownloading(false);
    }
  };

  // Calculate filtered totals for footer
  const summaryTotals = filteredKegiatanList.reduce(
    (acc, k) => {
      acc.paguAwal += k.paguAwal || 0;
      const paguAktif = k.paguSetelahRevisi || k.paguAwal || 0;
      acc.paguRevisi += paguAktif;
      acc.realisasi += k.realisasiAnggaran || 0;
      acc.targetOutput += k.targetOutput || 0;
      acc.realisasiOutput += k.realisasiTargetOutput || 0;
      return acc;
    },
    { paguAwal: 0, paguRevisi: 0, realisasi: 0, targetOutput: 0, realisasiOutput: 0 }
  );

  const totalSisa = summaryTotals.paguRevisi - summaryTotals.realisasi;
  const persenRealisasiTotal =
    summaryTotals.paguRevisi > 0
      ? (summaryTotals.realisasi / summaryTotals.paguRevisi) * 100
      : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
      
      {/* Table Control Bar: Search, Quick Actions & Filter Tabs */}
      <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50 space-y-3">
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode kegiatan, bidang, uraian..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden font-medium text-slate-900"
            />
          </div>

          {/* Quick Actions & Filters */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            
            {/* Filter Triwulan */}
            <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedTriwulan}
                onChange={(e) => setSelectedTriwulan(e.target.value)}
                className="bg-transparent border-none text-xs font-semibold focus:outline-hidden cursor-pointer"
              >
                <option value="Semua">Semua TW</option>
                <option value="TW I">TW I</option>
                <option value="TW II">TW II</option>
                <option value="TW III">TW III</option>
                <option value="TW IV">TW IV</option>
                <option value="Tahunan">Tahunan</option>
              </select>
            </div>

            {/* Filter Status Capaian */}
            <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="bg-transparent border-none text-xs font-semibold focus:outline-hidden cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                <option value="Sangat Baik">Sangat Baik (≥85%)</option>
                <option value="Baik">Baik (70-84%)</option>
                <option value="Perlu Perhatian">Perlu Perhatian (50-69%)</option>
                <option value="Kritis">Kritis (&lt;50%)</option>
              </select>
            </div>

            {/* Export & Copy Buttons */}
            <button
              onClick={handleDownloadDirectPDF}
              disabled={pdfDownloading}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs uppercase tracking-tight"
              title="Unduh Laporan Format PDF Resmi Lengkap"
            >
              <Download className="w-3.5 h-3.5 text-slate-950" />
              <span>{pdfDownloading ? 'PDF...' : 'PDF'}</span>
            </button>

            <button
              onClick={() => setIsPrintViewOpen(true)}
              className="flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shadow-2xs"
              title="Buka Pratinjau Cetak & Pengaturan Laporan Resmi"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Cetak</span>
            </button>

            <button
              onClick={handleCopyToClipboard}
              className="flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shadow-2xs"
              title="Salin Data Tabular untuk langsung di-Paste ke Google Sheet"
            >
              {copiedToast ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden md:inline">Sheets</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadCSV}
              className="hidden lg:flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shadow-2xs"
              title="Unduh CSV Format Standar"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
              <span>CSV</span>
            </button>

            {currentProfile.role !== 'pimpinan' && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1 bg-slate-900 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-semibold hover:bg-slate-800 transition cursor-pointer shadow-xs"
                title="Tambah Data Kegiatan Baru"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Tambah Data</span>
              </button>
            )}

          </div>
        </div>

        {/* Bidang Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-0.5">
            Bidang:
          </span>
          <button
            onClick={() => setSelectedBidang('Semua')}
            className={`px-2.5 py-1 rounded-lg font-bold uppercase tracking-tight text-[11px] transition cursor-pointer shrink-0 ${
              selectedBidang === 'Semua' || selectedBidang === 'Semua Bidang'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            Semua ({filteredKegiatanList.length})
          </button>

          {BIDANG_LIST.map((b) => {
            const isActive = selectedBidang === b.name;
            return (
              <button
                key={b.name}
                onClick={() => setSelectedBidang(b.name)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isActive ? 'bg-amber-400' : 'bg-slate-400'
                  }`}
                />
                <span>{b.name}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* MOBILE VIEW: Responsive Cards for Handphones */}
      <div className="md:hidden p-3 space-y-3 bg-slate-100/60">
        {sortedList.length === 0 ? (
          <div className="py-8 text-center bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <Info className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">
              Tidak ada data kegiatan yang cocok dengan kriteria filter.
            </p>
          </div>
        ) : (
          sortedList.map((item) => {
            const paguAktif = item.paguSetelahRevisi || item.paguAwal;
            const sisa = paguAktif - item.realisasiAnggaran;
            const persenAnggaran = calculateActualPercent(item.realisasiAnggaran, paguAktif);
            const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);
            const statusBadge = getStatusBadge(persenAnggaran, persenOutput);
            const canEdit = canUserEditItem(item);

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs space-y-3"
              >
                {/* Card Header: Code & Bidang & Status */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      {item.kodeKegiatan}
                    </span>
                    <span className="ml-1.5 text-[11px] font-semibold text-slate-600">
                      {item.namaBidang}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${statusBadge.bg} ${statusBadge.color} ${statusBadge.border}`}
                  >
                    {statusBadge.label}
                  </span>
                </div>

                {/* Kegiatan Title */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">
                    {item.namaKegiatan}
                  </h4>
                  {item.keterangan && (
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                {/* Realisasi Keuangan Section */}
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Pagu DIPA:</span>
                      <p className="font-mono font-bold text-slate-900">{formatRupiah(paguAktif)}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase">Realisasi:</span>
                      <p className="font-mono font-bold text-emerald-700">{formatRupiah(item.realisasiAnggaran)}</p>
                    </div>
                  </div>

                  {/* Progress Bar Anggaran */}
                  <div>
                    <div className="flex justify-between text-[10px] font-bold mb-0.5">
                      <span className="text-slate-600">Serapan Anggaran</span>
                      <span className="text-emerald-700 font-mono">{formatPercent(persenAnggaran)}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, persenAnggaran))}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>Sisa: <strong className="font-mono text-slate-700">{formatRupiah(sisa)}</strong></span>
                      <span>Triwulan: <strong>{item.triwulan || '-'}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Output Fisik & Target */}
                <div className="flex items-center justify-between text-xs px-1">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Output Fisik:</span>
                    <p className="font-semibold text-slate-800">
                      {item.realisasiTargetOutput} / {item.targetOutput} {item.satuanTarget}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-amber-700 uppercase">Capaian:</span>
                    <p className="font-mono font-bold text-amber-700">{formatPercent(persenOutput)}</p>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  {canEdit ? (
                    <>
                      <button
                        onClick={() => openQuickUpdate(item)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold transition cursor-pointer min-h-[38px]"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-600" />
                        <span>Update Cepat</span>
                      </button>

                      <button
                        onClick={() => setEditingKegiatan(item)}
                        className="flex items-center justify-center gap-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition cursor-pointer min-h-[38px]"
                        title="Edit Rincian Lengkap"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                        <span>Edit</span>
                      </button>

                      {(currentProfile.role === 'bendahara' || currentProfile.role === 'superadmin' || currentProfile.canDeleteData) && (
                        <button
                          onClick={() => setItemToDelete(item)}
                          className="flex items-center justify-center p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition cursor-pointer min-h-[38px] min-w-[38px]"
                          title="Hapus Kegiatan"
                        >
                          <Trash2 className="w-4 h-4 text-rose-600" />
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 italic py-1">
                      <Lock className="w-3 h-3" />
                      <span>Hanya PIC {item.namaBidang}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW: Primary Data Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-100 text-[10px] uppercase tracking-wider font-bold text-slate-600 border-b border-slate-200 sticky top-0 z-10 select-none">
            <tr>
              <th
                onClick={() => handleSort('kodeKegiatan')}
                className="py-2.5 px-3.5 cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center gap-1">
                  <span>1. Kode Kegiatan</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                onClick={() => handleSort('namaBidang')}
                className="py-2.5 px-3 cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center gap-1">
                  <span>2. Nama Bidang</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                onClick={() => handleSort('namaKegiatan')}
                className="py-2.5 px-4 min-w-[220px] cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center gap-1">
                  <span>3. Nama Kegiatan / Komponen Output</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                onClick={() => handleSort('paguAwal')}
                className="py-2.5 px-3 text-right cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>4. Pagu Awal</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                onClick={() => handleSort('paguSetelahRevisi')}
                className="py-2.5 px-3 text-right cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>5. Pagu Revisi</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th
                onClick={() => handleSort('realisasiAnggaran')}
                className="py-2.5 px-3 text-right min-w-[150px] cursor-pointer hover:bg-slate-200 transition"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>6. Realisasi Anggaran</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>

              <th className="py-2.5 px-3 text-right">
                <span>7. Sisa Anggaran</span>
              </th>

              <th className="py-2.5 px-3 text-center">
                <span>8. Target Output</span>
              </th>

              <th className="py-2.5 px-3 text-center min-w-[130px]">
                <span>9. Realisasi Output</span>
              </th>

              <th className="py-2.5 px-4 min-w-[170px]">
                <span>Status &amp; Keterangan</span>
              </th>

              <th className="py-2.5 px-3 text-center sticky right-0 bg-slate-100 shadow-xs">
                <span>Aksi</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
            {sortedList.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-12 text-center text-slate-500">
                  <div className="max-w-md mx-auto space-y-2">
                    <Info className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-semibold text-slate-700">
                      Tidak ada data kegiatan yang cocok dengan kriteria filter.
                    </p>
                    <p className="text-xs text-slate-500">
                      Coba sesuaikan kata kunci pencarian atau pilih bidang lainnya.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedList.map((item) => {
                const paguAktif = item.paguSetelahRevisi || item.paguAwal;
                const sisa = paguAktif - item.realisasiAnggaran;
                const persenAnggaran = calculateActualPercent(item.realisasiAnggaran, paguAktif);
                const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);
                const statusBadge = getStatusBadge(persenAnggaran, persenOutput);
                const canEdit = canUserEditItem(item);

                return (
                  <tr key={item.id} className="hover:bg-amber-50/40 transition group">
                    {/* 1. Kode Kegiatan */}
                    <td className="py-2.5 px-3.5 font-mono font-bold text-amber-700 whitespace-nowrap">
                      {item.kodeKegiatan}
                    </td>

                    {/* 2. Nama Bidang */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700 text-[11px] border border-slate-200">
                        {item.namaBidang}
                      </span>
                    </td>

                    {/* 3. Nama Kegiatan */}
                    <td className="py-2.5 px-4 font-semibold text-slate-900 leading-snug">
                      <div>{item.namaKegiatan}</div>
                      {item.triwulan && (
                        <span className="inline-block text-[10px] text-slate-400 font-normal mt-0.5">
                          Target Triwulan: {item.triwulan}
                        </span>
                      )}
                    </td>

                    {/* 4. Pagu Awal */}
                    <td className="py-2.5 px-3 text-right font-mono text-slate-500 whitespace-nowrap">
                      {formatRupiah(item.paguAwal)}
                    </td>

                    {/* 5. Pagu Revisi */}
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(paguAktif)}
                    </td>

                    {/* 6. Realisasi Anggaran */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="font-mono font-bold text-emerald-700">
                        {formatRupiah(item.realisasiAnggaran)}
                      </div>
                      <div className="flex items-center justify-end gap-1.5 mt-0.5">
                        <span className="font-mono font-bold text-[10px] text-emerald-700">
                          {formatPercent(persenAnggaran)}
                        </span>
                        <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-600 h-1.5 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, persenAnggaran))}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* 7. Sisa Anggaran */}
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-600 whitespace-nowrap">
                      {formatRupiah(sisa)}
                    </td>

                    {/* 8. Target Output */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap font-semibold text-slate-800">
                      <div>{item.targetOutput}</div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {item.satuanTarget}
                      </div>
                    </td>

                    {/* 9. Realisasi Target Output */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="font-bold text-slate-900">
                        {item.realisasiTargetOutput} {item.satuanTarget}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 mt-0.5">
                        <span className="font-mono font-bold text-[10px] text-amber-700">
                          {formatPercent(persenOutput)}
                        </span>
                        <div className="w-10 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-amber-500 h-1.5 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, persenOutput))}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* 10. Status & Keterangan */}
                    <td className="py-2.5 px-4">
                      <div className="mb-1">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${statusBadge.bg} ${statusBadge.color} ${statusBadge.border}`}
                        >
                          {statusBadge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug line-clamp-2" title={item.keterangan}>
                        {item.keterangan}
                      </p>
                      {item.kendala && item.kendala !== 'Nihil' && (
                        <p className="text-[10px] text-rose-700 font-medium mt-0.5 line-clamp-1" title={item.kendala}>
                          Kendala: {item.kendala}
                        </p>
                      )}
                    </td>

                    {/* 11. Aksi */}
                    <td className="py-2.5 px-3 text-center sticky right-0 bg-white group-hover:bg-slate-50 transition shadow-xs whitespace-nowrap">
                      {canEdit ? (
                        <div className="flex items-center justify-center gap-1">
                          {/* Quick Update Button */}
                          <button
                            onClick={() => openQuickUpdate(item)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 rounded transition cursor-pointer"
                            title="Update Cepat Realisasi Anggaran & Output"
                          >
                            <Zap className="w-3.5 h-3.5" />
                          </button>

                          {/* Detail Edit Button */}
                          <button
                            onClick={() => setEditingKegiatan(item)}
                            className="p-1.5 bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-700 rounded transition cursor-pointer"
                            title="Edit Lengkap Rincian Kegiatan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          {(currentProfile.role === 'bendahara' || currentProfile.role === 'superadmin' || currentProfile.canDeleteData) && (
                            <button
                              onClick={() => setItemToDelete(item)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 rounded transition cursor-pointer"
                              title="Hapus Kegiatan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center text-slate-400" title={`Hanya PIC ${item.namaBidang} atau Admin Bendahara yang dapat mengedit`}>
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>

          {/* Table Summary Footer */}
          {sortedList.length > 0 && (
            <tfoot className="bg-slate-100 font-bold text-slate-900 border-t border-slate-200 text-xs">
              <tr>
                <td colSpan={3} className="py-2.5 px-4 uppercase tracking-wider font-bold text-slate-700">
                  Total ({filteredKegiatanList.length} Kegiatan Terfilter)
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-500">
                  {formatRupiah(summaryTotals.paguAwal)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-900">
                  {formatRupiah(summaryTotals.paguRevisi)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                  {formatRupiah(summaryTotals.realisasi)}
                  <div className="text-[10px] text-emerald-700 font-mono">
                    {formatPercent(persenRealisasiTotal)}
                  </div>
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                  {formatRupiah(totalSisa)}
                </td>
                <td className="py-2.5 px-3 text-center">
                  {summaryTotals.targetOutput} Target
                </td>
                <td className="py-2.5 px-3 text-center text-slate-900">
                  {summaryTotals.realisasiOutput} Realisasi
                </td>
                <td colSpan={2} className="py-2.5 px-4 text-[10px] text-slate-500 font-semibold">
                  Kejaksaan Negeri Tarakan &bull; DIPA TA 2026
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Fast Update Popover / Drawer (Mobile Responsive) */}
      {quickEditItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-4 sm:p-6 border border-slate-200 animate-in fade-in zoom-in duration-150 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs sm:text-sm">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Update Cepat Realisasi Anggaran &amp; Output</span>
              </div>
              <button
                onClick={() => setQuickEditItem(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer text-lg leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveQuickUpdate} className="mt-3.5 space-y-3.5 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <div className="font-mono text-amber-700 font-bold text-[11px]">
                  {quickEditItem.kodeKegiatan} &bull; {quickEditItem.namaBidang}
                </div>
                <div className="font-semibold text-slate-900 text-xs">{quickEditItem.namaKegiatan}</div>
                <div className="text-slate-600 flex justify-between pt-1 text-[11px]">
                  <span>Pagu Revisi:</span>
                  <span className="font-bold font-mono text-slate-900">
                    {formatRupiah(quickEditItem.paguSetelahRevisi || quickEditItem.paguAwal)}
                  </span>
                </div>
              </div>

              {/* Realisasi Anggaran Input */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  6. Realisasi Anggaran (Rupiah)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-xs">
                    Rp
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={quickEditItem.paguSetelahRevisi * 1.5}
                    value={quickRealisasiAnggaran}
                    onChange={(e) => setQuickRealisasiAnggaran(Number(e.target.value))}
                    className="w-full pl-10 pr-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-sm text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                    required
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-500 flex justify-between">
                  <span>
                    Persentase: <strong className="text-emerald-700 font-mono">{formatPercent(calculateActualPercent(quickRealisasiAnggaran, quickEditItem.paguSetelahRevisi))}</strong>
                  </span>
                  <span>
                    Sisa: <strong className="font-mono text-slate-700">{formatRupiah(quickEditItem.paguSetelahRevisi - quickRealisasiAnggaran)}</strong>
                  </span>
                </div>
              </div>

              {/* Realisasi Target Output */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  9. Realisasi Target Output ({quickEditItem.satuanTarget})
                </label>
                <div className="flex items-center gap-2 sm:gap-3">
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={quickRealisasiOutput}
                    onChange={(e) => setQuickRealisasiOutput(Number(e.target.value))}
                    className="w-24 sm:w-32 px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-sm text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                    required
                  />
                  <span className="text-slate-600 font-medium text-[11px] sm:text-xs">
                    dari Target: <strong className="text-slate-900">{quickEditItem.targetOutput} {quickEditItem.satuanTarget}</strong>
                  </span>
                  <span className="text-amber-700 font-bold font-mono ml-auto text-xs">
                    {formatPercent(calculateActualPercent(quickRealisasiOutput, quickEditItem.targetOutput))}
                  </span>
                </div>
              </div>

              {/* Keterangan & Catatan Progres */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan Progres &amp; Keterangan
                </label>
                <textarea
                  rows={2}
                  value={quickKeterangan}
                  onChange={(e) => setQuickKeterangan(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 outline-hidden"
                  placeholder="Contoh: Realisasi pembayaran honorarium, berkas SPDP terselesaikan..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQuickEditItem(null)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer min-h-[38px]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xs cursor-pointer uppercase tracking-tight min-h-[38px]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-app Confirmation Modal: Hapus Kegiatan */}
      {itemToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 border border-slate-200 animate-in fade-in zoom-in duration-150 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Hapus Data Kegiatan DIPA
                </h4>
                <p className="text-xs text-slate-500">Konfirmasi penghapusan baris kegiatan.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-mono text-amber-700 font-bold">{itemToDelete.kodeKegiatan} &bull; {itemToDelete.namaBidang}</div>
              <p className="font-bold text-slate-900">{itemToDelete.namaKegiatan}</p>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Pagu: {formatRupiah(itemToDelete.paguSetelahRevisi || itemToDelete.paguAwal)}</span>
                <span>Realisasi: {formatRupiah(itemToDelete.realisasiAnggaran)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Apakah Anda yakin ingin menghapus data kegiatan ini dari laporan realisasi anggaran DIPA?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer min-h-[38px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteKegiatan(itemToDelete.id);
                  setItemToDelete(null);
                }}
                className="px-4.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer shadow-sm flex items-center gap-1.5 min-h-[38px]"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Hapus Kegiatan</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
