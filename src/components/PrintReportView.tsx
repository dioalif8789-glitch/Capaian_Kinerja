import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { BidangType, KegiatanItem } from '../types';
import { formatRupiah, formatPercent, calculateActualPercent } from '../utils/formatters';
import { downloadDipaPdf, buildDipaPdfDoc } from '../utils/pdfGenerator';
import { printElement } from '../utils/printHelper';
import { LOGO_KEJAKSAAN_BASE64 } from '../assets/logoBase64';
import {
  Printer,
  X,
  Download,
  Landmark,
  CheckCircle2,
  ExternalLink,
  Filter,
  Layers,
  Search,
  RotateCcw,
  CheckSquare,
  Square,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ArrowUpCircle,
  ArrowDownCircle,
  FileText,
  FileCheck2,
} from 'lucide-react';

const ALL_BIDANG_LIST: BidangType[] = [
  'Pembinaan',
  'Intelijen',
  'Tindak Pidana Umum',
  'Tindak Pidana Khusus',
  'Perdata dan Tata Usaha Negara',
  'Pengelolaan Barang Bukti & Barang Rampasan',
];

export const PrintReportView: React.FC = () => {
  const {
    isPrintViewOpen,
    setIsPrintViewOpen,
    kegiatanList,
    selectedBidang: contextSelectedBidang,
    pejabatSignatures,
  } = useApp();

  // Multi-bidang selection state
  const [selectedBidangs, setSelectedBidangs] = useState<BidangType[]>(ALL_BIDANG_LIST);
  const [filterTriwulan, setFilterTriwulan] = useState<string>('Semua');
  const [filterStatus, setFilterStatus] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'kode' | 'paguDesc' | 'realisasiDesc' | 'serapanAsc' | 'outputAsc'>('kode');
  const [isFilterPanelExpanded, setIsFilterPanelExpanded] = useState<boolean>(true);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Zoom and Preview Controls
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const kopSectionRef = useRef<HTMLDivElement>(null);
  const tableSectionRef = useRef<HTMLDivElement>(null);
  const signaturesSectionRef = useRef<HTMLDivElement>(null);

  // Sync initial bidang selection with context when opened
  useEffect(() => {
    if (isPrintViewOpen) {
      if (contextSelectedBidang && contextSelectedBidang !== 'Semua' && contextSelectedBidang !== ('Semua Bidang' as any)) {
        setSelectedBidangs([contextSelectedBidang as BidangType]);
      } else {
        setSelectedBidangs(ALL_BIDANG_LIST);
      }
      setFilterTriwulan('Semua');
      setFilterStatus('Semua');
      setSearchQuery('');
      setZoomLevel(100);
    }
  }, [isPrintViewOpen, contextSelectedBidang]);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 10, 130));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 10, 60));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  // Toggle single bidang
  const toggleBidang = (bidang: BidangType) => {
    if (selectedBidangs.includes(bidang)) {
      // Don't allow deselecting all completely, or allow but show empty state
      setSelectedBidangs((prev) => prev.filter((b) => b !== bidang));
    } else {
      setSelectedBidangs((prev) => [...prev, bidang]);
    }
  };

  // Select only this single bidang
  const selectOnlyBidang = (bidang: BidangType) => {
    setSelectedBidangs([bidang]);
  };

  // Select all bidang
  const selectAllBidangs = () => {
    setSelectedBidangs(ALL_BIDANG_LIST);
  };

  // Reset all filters
  const resetAllFilters = () => {
    setSelectedBidangs(ALL_BIDANG_LIST);
    setFilterTriwulan('Semua');
    setFilterStatus('Semua');
    setSearchQuery('');
    setSortBy('kode');
  };

  // Filtered Kegiatan List
  const filteredKegiatanList = useMemo(() => {
    let result = kegiatanList.filter((item) => {
      // 1. Bidang Filter
      const matchBidang = selectedBidangs.includes(item.namaBidang);
      if (!matchBidang) return false;

      // 2. Triwulan Filter
      if (filterTriwulan !== 'Semua') {
        if (item.triwulanTarget !== filterTriwulan) return false;
      }

      // 3. Status Serapan Filter
      const paguAktif = item.paguSetelahRevisi || item.paguAwal || 0;
      const persen = calculateActualPercent(item.realisasiAnggaran, paguAktif);
      if (filterStatus === 'sangat_baik' && persen < 85) return false;
      if (filterStatus === 'baik' && (persen < 70 || persen >= 85)) return false;
      if (filterStatus === 'perhatian' && (persen < 50 || persen >= 70)) return false;
      if (filterStatus === 'kritis' && persen >= 50) return false;

      // 4. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCode = item.kodeKegiatan.toLowerCase().includes(q);
        const matchName = item.namaKegiatan.toLowerCase().includes(q);
        const matchBidangName = item.namaBidang.toLowerCase().includes(q);
        const matchKet = item.keterangan?.toLowerCase().includes(q) || false;
        if (!matchCode && !matchName && !matchBidangName && !matchKet) return false;
      }

      return true;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'paguDesc') {
        const paguA = a.paguSetelahRevisi || a.paguAwal || 0;
        const paguB = b.paguSetelahRevisi || b.paguAwal || 0;
        return paguB - paguA;
      }
      if (sortBy === 'realisasiDesc') {
        return (b.realisasiAnggaran || 0) - (a.realisasiAnggaran || 0);
      }
      if (sortBy === 'serapanAsc') {
        const paguA = a.paguSetelahRevisi || a.paguAwal || 1;
        const paguB = b.paguSetelahRevisi || b.paguAwal || 1;
        return (a.realisasiAnggaran / paguA) - (b.realisasiAnggaran / paguB);
      }
      if (sortBy === 'outputAsc') {
        const targetA = a.targetOutput || 1;
        const targetB = b.targetOutput || 1;
        return (a.realisasiTargetOutput / targetA) - (b.realisasiTargetOutput / targetB);
      }
      // default: kode
      return a.kodeKegiatan.localeCompare(b.kodeKegiatan);
    });

    return result;
  }, [kegiatanList, selectedBidangs, filterTriwulan, filterStatus, searchQuery, sortBy]);

  // Aggregate Totals for active filtered items
  const totals = useMemo(() => {
    return filteredKegiatanList.reduce(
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
  }, [filteredKegiatanList]);

  const totalSisa = totals.paguRevisi - totals.realisasi;
  const persenRealisasiKeseluruhan =
    totals.paguRevisi > 0 ? (totals.realisasi / totals.paguRevisi) * 100 : 0;
  const persenOutputKeseluruhan =
    totals.targetOutput > 0 ? (totals.realisasiOutput / totals.targetOutput) * 100 : 0;

  const currentDateStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Count items per bidang in database for badge
  const countPerBidang = useMemo(() => {
    const counts: Record<string, number> = {};
    ALL_BIDANG_LIST.forEach((b) => (counts[b] = 0));
    kegiatanList.forEach((k) => {
      if (counts[k.namaBidang] !== undefined) {
        counts[k.namaBidang]++;
      }
    });
    return counts;
  }, [kegiatanList]);

  // Generate dynamic label for document header
  const dynamicBidangLabel = useMemo(() => {
    if (selectedBidangs.length === 0) return 'TIDAK ADA BIDANG DIPILIH';
    if (selectedBidangs.length === ALL_BIDANG_LIST.length) return undefined; // Semua Bidang
    if (selectedBidangs.length === 1) return selectedBidangs[0];
    return selectedBidangs.join(', ');
  }, [selectedBidangs]);

  const handleDownloadPdf = () => {
    if (filteredKegiatanList.length === 0) {
      alert('Tidak ada kegiatan yang sesuai dengan filter. Silakan pilih minimal satu bidang.');
      return;
    }

    try {
      setIsGeneratingPdf(true);
      let filenameScope = 'Semua_Bidang';
      if (selectedBidangs.length === 1) {
        filenameScope = selectedBidangs[0].replace(/\s+/g, '_');
      } else if (selectedBidangs.length < ALL_BIDANG_LIST.length) {
        filenameScope = `${selectedBidangs.length}_Bidang`;
      }

      const filename = `Laporan_DIPA_Kejari_Tarakan_${filenameScope}_${new Date().toISOString().slice(0, 10)}.pdf`;

      downloadDipaPdf(
        {
          kegiatanList: filteredKegiatanList,
          totalPaguAwal: totals.paguAwal,
          totalPaguRevisi: totals.paguRevisi,
          totalRealisasiAnggaran: totals.realisasi,
          totalSisaAnggaran: totalSisa,
          persentaseRealisasiKeseluruhan: persenRealisasiKeseluruhan,
          rataRataCapaianOutputKeseluruhan: persenOutputKeseluruhan,
          periodeDate: currentDateStr,
          filteredBidang: dynamicBidangLabel,
          pejabatSignatures,
        },
        filename
      );

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3500);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleOpenPdfBlob = () => {
    if (filteredKegiatanList.length === 0) return;
    try {
      const doc = buildDipaPdfDoc({
        kegiatanList: filteredKegiatanList,
        totalPaguAwal: totals.paguAwal,
        totalPaguRevisi: totals.paguRevisi,
        totalRealisasiAnggaran: totals.realisasi,
        totalSisaAnggaran: totalSisa,
        persentaseRealisasiKeseluruhan: persenRealisasiKeseluruhan,
        rataRataCapaianOutputKeseluruhan: persenOutputKeseluruhan,
        periodeDate: currentDateStr,
        filteredBidang: dynamicBidangLabel,
        pejabatSignatures,
      });
      const blobUrl = doc.output('bloburl');
      window.open(blobUrl, '_blank');
    } catch (err) {
      console.error('Error opening PDF blob:', err);
      window.print();
    }
  };

  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    if (filteredKegiatanList.length === 0 || isPrinting) return;
    setIsPrinting(true);
    try {
      await printElement('#printable-report-sheet', {
        title: `Laporan Realisasi Anggaran Kejaksaan Negeri Tarakan TA 2026${dynamicBidangLabel ? ' - Bidang ' + dynamicBidangLabel : ''}`,
        landscape: true,
      });
    } catch (err) {
      console.error('Error during browser print:', err);
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  if (!isPrintViewOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col items-stretch overflow-hidden print:p-0 print:bg-white print:static print:overflow-visible">
      
      {/* ================= PRINT CONTROL & FILTER BAR (Hidden on Actual Print) ================= */}
      <div className="shrink-0 w-full bg-slate-900 border-b-2 border-amber-500 text-white shadow-2xl z-20 print:hidden">
        
        {/* Top Header Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-slate-800 border border-slate-700 flex items-center justify-center shadow-xs">
              <Landmark className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm uppercase tracking-tight text-white">
                  Pratinjau Cetak &amp; Ekspor PDF Resmi DIPA
                </span>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] px-1.5 py-0.2 rounded font-mono font-bold">
                  TA 2026
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Kejaksaan Negeri Tarakan &bull; Terpilih {filteredKegiatanList.length} Rincian MAK ({selectedBidangs.length} Bidang)
              </span>
            </div>
          </div>

          {/* Top Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsFilterPanelExpanded(!isFilterPanelExpanded)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition cursor-pointer ${
                isFilterPanelExpanded
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span>Filter &amp; Bidang</span>
              {isFilterPanelExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf || filteredKegiatanList.length === 0}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 px-3.5 py-1.5 rounded text-xs font-bold shadow-xs transition cursor-pointer uppercase tracking-tight"
              title="Download dokumen PDF Landscape resmi lengkap dengan Kop Surat & Tanda Tangan"
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>{isGeneratingPdf ? 'Membuat PDF...' : 'Unduh PDF (.pdf)'}</span>
            </button>

            <button
              onClick={handleOpenPdfBlob}
              disabled={filteredKegiatanList.length === 0}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-2.5 py-1.5 rounded text-xs font-semibold border border-slate-700 transition cursor-pointer"
              title="Buka PDF di Tab Baru untuk periksa atau simpan"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Buka di Tab</span>
            </button>

            <button
              onClick={handlePrint}
              disabled={filteredKegiatanList.length === 0 || isPrinting}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-2.5 py-1.5 rounded text-xs font-semibold border border-slate-700 transition cursor-pointer"
              title="Cetak via dialog printer browser (Landscape A4)"
            >
              <Printer className={`w-3.5 h-3.5 ${isPrinting ? 'animate-pulse text-amber-400' : 'text-slate-300'}`} />
              <span className="hidden md:inline">{isPrinting ? 'Menyiapkan...' : 'Cetak Browser'}</span>
            </button>

            <button
              onClick={() => setIsPrintViewOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition cursor-pointer ml-1"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preview Toolbar: Zoom & Quick Scroll Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 bg-slate-950/70 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          
          {/* Zoom Controls */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">Skala Tampilan:</span>
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded overflow-hidden">
              <button
                onClick={handleZoomOut}
                disabled={zoomLevel <= 60}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
                title="Perkecil Pratinjau (Zoom Out)"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleResetZoom}
                className="px-2 py-1 text-[11px] font-mono font-bold text-amber-300 hover:bg-slate-700 transition cursor-pointer"
                title="Reset ke Ukuran Standar 100%"
              >
                {zoomLevel}%
              </button>
              <button
                onClick={handleZoomIn}
                disabled={zoomLevel >= 130}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 disabled:opacity-40 transition cursor-pointer"
                title="Perbesar Pratinjau (Zoom In)"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <button
              onClick={() => setZoomLevel(zoomLevel === 85 ? 100 : 85)}
              className="text-[11px] text-slate-400 hover:text-amber-300 px-2 py-1 rounded bg-slate-800/60 border border-slate-700/60 transition cursor-pointer hidden sm:inline-flex items-center gap-1"
              title="Sesuaikan tampilan agar pas di layar"
            >
              <Maximize2 className="w-3 h-3" />
              <span>{zoomLevel === 85 ? 'Zoom 100%' : 'Fit Layar (85%)'}</span>
            </button>
          </div>

          {/* Quick Jump Links */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-medium hidden md:inline">Navigasi Gulir:</span>
            <button
              onClick={() => scrollToSection(kopSectionRef)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-1"
            >
              <FileText className="w-3 h-3 text-amber-400" />
              <span>Kop Surat</span>
            </button>
            <button
              onClick={() => scrollToSection(tableSectionRef)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-1"
            >
              <Layers className="w-3 h-3 text-sky-400" />
              <span>Tabel Kegiatan</span>
            </button>
            <button
              onClick={() => scrollToSection(signaturesSectionRef)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 hover:text-amber-300 transition cursor-pointer flex items-center gap-1 font-medium"
            >
              <FileCheck2 className="w-3 h-3 text-emerald-400" />
              <span>Tanda Tangan KPA</span>
            </button>
          </div>

          {/* Scroll Hint */}
          <div className="text-[10.5px] text-slate-400 italic hidden lg:block">
            💡 Gulir ke bawah atau ke samping untuk memeriksa seluruh rincian dokumen
          </div>
        </div>

        {/* Expandable Interactive Filter Panel */}
        {isFilterPanelExpanded && (
          <div className="max-w-7xl mx-auto p-4 bg-slate-950/80 border-t border-slate-800 space-y-3.5 max-h-[45vh] overflow-y-auto">
            
            {/* 1. Bidang Multi-Select Section */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Pilih Bidang Yang Ingin Dicetak ({selectedBidangs.length} dari 6 Bidang Aktif)</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={selectAllBidangs}
                    className="text-[11px] text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckSquare className="w-3 h-3" />
                    <span>Pilih Semua Bidang</span>
                  </button>
                  <span className="text-slate-600">&bull;</span>
                  <button
                    onClick={() => setSelectedBidangs([])}
                    className="text-[11px] text-slate-400 hover:text-slate-200 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3 h-3" />
                    <span>Kosongkan</span>
                  </button>
                  <span className="text-slate-600">&bull;</span>
                  <button
                    onClick={resetAllFilters}
                    className="text-[11px] text-slate-400 hover:text-slate-200 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Filter</span>
                  </button>
                </div>
              </div>

              {/* Bidang Checkbox Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {ALL_BIDANG_LIST.map((bidang) => {
                  const isSelected = selectedBidangs.includes(bidang);
                  const count = countPerBidang[bidang] || 0;

                  return (
                    <div
                      key={bidang}
                      className={`flex items-center justify-between p-2 rounded border transition select-none ${
                        isSelected
                          ? 'bg-slate-800/90 border-amber-500/80 text-white shadow-xs'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleBidang(bidang)}
                        className="flex items-center gap-2 flex-1 text-left cursor-pointer"
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                            isSelected
                              ? 'bg-amber-500 text-slate-950'
                              : 'border border-slate-600 bg-slate-800 text-transparent'
                          }`}
                        >
                          ✓
                        </div>
                        <span className={`text-xs ${isSelected ? 'font-semibold text-white' : 'text-slate-300'}`}>
                          {bidang}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700">
                          {count} MAK
                        </span>
                        <button
                          type="button"
                          onClick={() => selectOnlyBidang(bidang)}
                          className="text-[10px] text-amber-400 hover:text-amber-300 hover:bg-slate-700 px-1 py-0.5 rounded transition cursor-pointer"
                          title={`Hanya cetak bidang ${bidang}`}
                        >
                          Hanya ini
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Secondary Filter Options: Triwulan, Status, Search, Sort */}
            <div className="pt-2 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              
              {/* Filter Triwulan */}
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                  Target Triwulan
                </label>
                <select
                  value={filterTriwulan}
                  onChange={(e) => setFilterTriwulan(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-hidden focus:border-amber-500"
                >
                  <option value="Semua">Semua Triwulan (I - IV)</option>
                  <option value="TW I">Triwulan I (TW I)</option>
                  <option value="TW II">Triwulan II (TW II)</option>
                  <option value="TW III">Triwulan III (TW III)</option>
                  <option value="TW IV">Triwulan IV (TW IV)</option>
                  <option value="Tahunan">Tahunan</option>
                </select>
              </div>

              {/* Filter Status Serapan */}
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                  Status Serapan Anggaran
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-hidden focus:border-amber-500"
                >
                  <option value="Semua">Semua Status Serapan</option>
                  <option value="sangat_baik">Sangat Baik (&ge; 85%)</option>
                  <option value="baik">Baik (70% - 84%)</option>
                  <option value="perhatian">Perlu Perhatian (50% - 69%)</option>
                  <option value="kritis">Kritis (&lt; 50%)</option>
                </select>
              </div>

              {/* Search Inside Print */}
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                  Pencarian Kegiatan / Kode MAK
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik kode / nama..."
                    className="w-full bg-slate-800 border border-slate-700 rounded pl-7 pr-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
                </div>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                  Urutan Tabel
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-hidden focus:border-amber-500"
                >
                  <option value="kode">Sesuai Kode MAK (Default)</option>
                  <option value="paguDesc">Pagu Revisi Terbesar</option>
                  <option value="realisasiDesc">Realisasi Terbesar</option>
                  <option value="serapanAsc">Serapan Terendah (Prioritas)</option>
                  <option value="outputAsc">Capaian Fisik Terendah</option>
                </select>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* ================= DEDICATED SCROLLABLE PREVIEW VIEWPORT ================= */}
      <div
        ref={previewScrollRef}
        className="flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-8 flex flex-col items-center print:p-0 print:overflow-visible relative"
      >
        
        {/* Download Success Banner */}
        {downloadSuccess && (
          <div className="w-full max-w-6xl mb-4 p-3 bg-emerald-900 border border-emerald-700 text-white text-xs rounded flex items-center justify-between shadow-md print:hidden animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span className="font-semibold">
                Dokumen PDF resmi berhasil diunduh ke komputer Anda!
              </span>
            </div>
            <span className="text-[11px] text-emerald-200">
              Format Landscape A4 &bull; Memuat {filteredKegiatanList.length} Rincian Kegiatan
            </span>
          </div>
        )}

        {/* Empty State Warning */}
        {filteredKegiatanList.length === 0 ? (
          <div className="w-full max-w-6xl bg-white p-12 text-center rounded-xl shadow-xl border border-slate-300 print:hidden space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center font-bold text-xl">
              !
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Tidak Ada Kegiatan Yang Cocok Dengan Filter
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Semua bidang telah dinonaktifkan atau tidak ada rincian kegiatan yang sesuai dengan kriteria filter saat ini.
            </p>
            <button
              onClick={selectAllBidangs}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded text-xs font-bold uppercase transition cursor-pointer"
            >
              Pilih Semua Bidang Kembali
            </button>
          </div>
        ) : (
          /* ================= OFFICIAL PRINTABLE SHEET PAPER CONTAINER ================= */
          <div
            style={{
              transform: zoomLevel !== 100 ? `scale(${zoomLevel / 100})` : undefined,
              transformOrigin: 'top center',
              transition: 'transform 0.15s ease-out',
            }}
            className="w-full flex justify-center pb-24 print:pb-0"
          >
            <div
              id="printable-report-sheet"
              className="printable-sheet-root bg-white w-full max-w-6xl min-w-[900px] xl:min-w-[1020px] p-6 sm:p-10 shadow-2xl rounded-none sm:rounded-xl text-slate-900 font-sans print:shadow-none print:p-0 print:max-w-none print:min-w-0 print:w-full print:m-0 border border-slate-200 print:border-none"
            >
              
              {/* Kop Surat Resmi Kejaksaan RI */}
              <div
                ref={kopSectionRef}
                className="pb-4 border-b-4 border-double border-slate-900 flex items-center justify-between relative"
              >
                {/* Logo Kejaksaan RI */}
                <div className="w-20 h-20 flex items-center justify-center shrink-0">
                  <img
                    src={pejabatSignatures.logoKop || LOGO_KEJAKSAAN_BASE64 || '/logo_kejaksaan.png'}
                    alt="Logo Kejaksaan RI"
                    className="w-18 h-18 object-contain drop-shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Header Text */}
                <div className="flex-1 text-center px-3">
                  <div className="text-xs sm:text-sm font-bold tracking-widest uppercase text-slate-900">
                    KEJAKSAAN REPUBLIK INDONESIA
                  </div>
                  <div className="text-xs sm:text-sm font-bold tracking-wider uppercase text-slate-900">
                    {pejabatSignatures.kejatiInduk || 'KEJAKSAAN TINGGI KALIMANTAN UTARA'}
                  </div>
                  <div className="text-base sm:text-xl font-extrabold tracking-wide uppercase text-slate-950 mt-0.5">
                    {pejabatSignatures.namaSatker || 'KEJAKSAAN NEGERI TARAKAN'}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-700 mt-1 font-medium">
                    {pejabatSignatures.alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113'}
                  </div>
                  <div className="text-[9.5px] sm:text-[10px] text-slate-600 mt-0.5">
                    {pejabatSignatures.websiteKop || 'Website: kejari-tarakan.go.id'} &bull; {pejabatSignatures.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id'} &bull; Kode Satker: {pejabatSignatures.kodeSatker || '007758'}
                  </div>
                </div>

                {/* Spacer for symmetrical balance */}
                <div className="w-20 h-20 shrink-0 hidden sm:block opacity-0" aria-hidden="true" />
              </div>

              {/* Title */}
              <div className="text-center my-5 space-y-1">
                <h2 className="text-sm sm:text-base font-extrabold uppercase underline tracking-wide">
                  {dynamicBidangLabel
                    ? `LAPORAN REALISASI ANGGARAN DIPA & OUTPUT KINERJA - BIDANG: ${dynamicBidangLabel.toUpperCase()}`
                    : 'LAPORAN REALISASI ANGGARAN DIPA & CAPAIAN TARGET OUTPUT KINERJA'}
                </h2>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-700">
                  Tahun Anggaran 2026 &bull; Periode Pemantauan per {currentDateStr} &bull; Total {filteredKegiatanList.length} Rincian Kegiatan
                </p>
              </div>

              {/* Executive Summary Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 p-2.5 bg-slate-50 border border-slate-300 rounded text-center text-xs">
                <div>
                  <div className="text-[9.5px] sm:text-[10px] text-slate-500 uppercase font-semibold">Total Pagu Revisi</div>
                  <div className="font-bold font-mono text-slate-900 text-xs sm:text-sm">{formatRupiah(totals.paguRevisi)}</div>
                </div>
                <div>
                  <div className="text-[9.5px] sm:text-[10px] text-slate-500 uppercase font-semibold">Total Realisasi Keuangan</div>
                  <div className="font-bold font-mono text-blue-900 text-xs sm:text-sm">
                    {formatRupiah(totals.realisasi)} ({formatPercent(persenRealisasiKeseluruhan)})
                  </div>
                </div>
                <div>
                  <div className="text-[9.5px] sm:text-[10px] text-slate-500 uppercase font-semibold">Sisa Anggaran DIPA</div>
                  <div className="font-bold font-mono text-slate-800 text-xs sm:text-sm">{formatRupiah(totalSisa)}</div>
                </div>
                <div>
                  <div className="text-[9.5px] sm:text-[10px] text-slate-500 uppercase font-semibold">Rata-Rata Capaian Output</div>
                  <div className="font-bold font-mono text-emerald-900 text-xs sm:text-sm">
                    {formatPercent(persenOutputKeseluruhan)}
                  </div>
                </div>
              </div>

              {/* Precision-fit Table: 100% width, table-fixed, zero horizontal overflow */}
              <div ref={tableSectionRef} className="w-full overflow-x-auto print:overflow-visible">
                <table className="w-full text-left text-[10px] sm:text-[10.5px] border border-slate-400 border-collapse table-fixed">
                  <colgroup>
                    <col className="w-[3%]" />
                    <col className="w-[9%]" />
                    <col className="w-[11%]" />
                    <col className="w-[23%]" />
                    <col className="w-[9%]" />
                    <col className="w-[9%]" />
                    <col className="w-[9%]" />
                    <col className="w-[6%]" />
                    <col className="w-[9%]" />
                    <col className="w-[7%]" />
                    <col className="w-[7%]" />
                    <col className="w-[7%]" />
                  </colgroup>
                  <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-400">
                    <tr>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-center text-[9.5px] sm:text-[10px]">No</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-[9.5px] sm:text-[10px]">Kode MAK</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-[9.5px] sm:text-[10px]">Bidang</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-[9.5px] sm:text-[10px]">Nama Kegiatan / Komponen</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-right text-[9.5px] sm:text-[10px]">Pagu Awal</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-right text-[9.5px] sm:text-[10px]">Pagu Revisi</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-right text-[9.5px] sm:text-[10px]">Realisasi (Rp)</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-center text-[9.5px] sm:text-[10px]">% Serap</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-right text-[9.5px] sm:text-[10px]">Sisa Anggaran</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-center text-[9.5px] sm:text-[10px]">Target</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-center text-[9.5px] sm:text-[10px]">Realisasi</th>
                      <th className="p-1 sm:p-1.5 border border-slate-300 text-center text-[9.5px] sm:text-[10px]">% Fisik</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    {filteredKegiatanList.map((item, idx) => {
                      const paguAktif = item.paguSetelahRevisi || item.paguAwal;
                      const persenAnggaran = calculateActualPercent(item.realisasiAnggaran, paguAktif);
                      const sisa = paguAktif - item.realisasiAnggaran;
                      const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);

                      return (
                        <tr key={item.id} className="text-slate-800 hover:bg-slate-50/80 transition-colors">
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-center font-semibold text-[9.5px]">{idx + 1}</td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 font-mono text-[9px] sm:text-[9.5px] break-all leading-tight font-medium">
                            {item.kodeKegiatan}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 font-medium text-[9.5px] sm:text-[10px] truncate" title={item.namaBidang}>
                            {item.namaBidang}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 leading-snug font-medium text-[9.5px] sm:text-[10px] break-words">
                            {item.namaKegiatan}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px]">
                            {formatRupiah(item.paguAwal)}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-right font-mono font-semibold text-[9px] sm:text-[9.5px] text-slate-900">
                            {formatRupiah(item.paguSetelahRevisi)}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-right font-mono font-bold text-slate-900 text-[9px] sm:text-[9.5px]">
                            {formatRupiah(item.realisasiAnggaran)}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-center font-mono font-bold text-[9.5px]">
                            {formatPercent(persenAnggaran)}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px] text-slate-700">
                            {formatRupiah(sisa)}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-center font-medium text-[9px] sm:text-[9.5px] truncate">
                            {item.targetOutput} {item.satuanTarget}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-center font-bold text-[9px] sm:text-[9.5px] truncate">
                            {item.realisasiTargetOutput} {item.satuanTarget}
                          </td>
                          <td className="p-1 sm:p-1.5 border border-slate-300 text-center font-mono font-bold text-[9.5px]">
                            {formatPercent(persenOutput)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-400 text-slate-950 text-[9.5px] sm:text-[10px]">
                    <tr>
                      <td colSpan={4} className="p-1.5 sm:p-2 border border-slate-300 uppercase text-center font-bold">
                        TOTAL {dynamicBidangLabel ? `BIDANG TERPILIH (${filteredKegiatanList.length} KEGIATAN)` : 'KESELURUHAN DIPA'}
                      </td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px]">{formatRupiah(totals.paguAwal)}</td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px]">{formatRupiah(totals.paguRevisi)}</td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px]">{formatRupiah(totals.realisasi)}</td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-center font-mono">{formatPercent(persenRealisasiKeseluruhan)}</td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-right font-mono text-[9px] sm:text-[9.5px]">{formatRupiah(totalSisa)}</td>
                      <td colSpan={2} className="p-1.5 sm:p-2 border border-slate-300 text-center uppercase text-[9px]">RATA-RATA OUTPUT</td>
                      <td className="p-1.5 sm:p-2 border border-slate-300 text-center font-mono">{formatPercent(persenOutputKeseluruhan)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Tanda Tangan Resmi Sesuai Format Baku Kejaksaan RI */}
              <div
                ref={signaturesSectionRef}
                className="mt-10 flex justify-between text-xs text-slate-900 pt-6"
              >
                {/* Left Signature: Kepala Kejaksaan Negeri selaku KPA */}
                <div className="text-center w-72 space-y-14">
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-700">Mengetahui / Mengesahkan,</p>
                    <p className="font-bold uppercase text-slate-950 text-xs tracking-tight">
                      Kepala Kejaksaan Negeri Tarakan
                    </p>
                    <p className="text-[11px] font-semibold text-slate-700 italic">
                      selaku
                    </p>
                    <p className="font-bold uppercase text-slate-950 text-xs tracking-tight">
                      Kuasa Pengguna Anggaran
                    </p>
                  </div>
                  <div>
                    <p className="font-bold underline uppercase text-slate-950">{pejabatSignatures.kpa.nama}</p>
                    <p className="text-[11px] text-slate-600">{pejabatSignatures.kpa.pangkatGolongan} / NIP. {pejabatSignatures.kpa.nip}</p>
                  </div>
                </div>

                {/* Right Signature: Bendahara Pengeluaran */}
                <div className="text-center w-72 space-y-14">
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-700">{pejabatSignatures.kotaPenetapan || 'Tarakan'}, {currentDateStr}</p>
                    <p className="font-bold uppercase text-slate-950 text-xs tracking-tight">{pejabatSignatures.bendahara.jabatan || 'BENDAHARA PENGELUARAN'}</p>
                  </div>
                  <div>
                    <p className="font-bold underline uppercase text-slate-950">{pejabatSignatures.bendahara.nama}</p>
                    <p className="text-[11px] text-slate-600">{pejabatSignatures.bendahara.pangkatGolongan} / NIP. {pejabatSignatures.bendahara.nip}</p>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Floating Quick Scroll-to-Top / Scroll-to-Bottom Buttons */}
        {filteredKegiatanList.length > 0 && (
          <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-30 print:hidden">
            <button
              onClick={() => scrollToSection(kopSectionRef)}
              className="p-2.5 rounded-full bg-slate-900/90 text-amber-400 hover:text-amber-300 hover:bg-slate-800 border border-slate-700 shadow-xl transition cursor-pointer flex items-center justify-center group"
              title="Gulir ke Atas (Kop Surat)"
            >
              <ArrowUpCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => scrollToSection(signaturesSectionRef)}
              className="p-2.5 rounded-full bg-slate-900/90 text-emerald-400 hover:text-emerald-300 hover:bg-slate-800 border border-slate-700 shadow-xl transition cursor-pointer flex items-center justify-center group"
              title="Gulir ke Bawah (Tanda Tangan KPA & Bendahara)"
            >
              <ArrowDownCircle className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>

    </div>
  );
};


