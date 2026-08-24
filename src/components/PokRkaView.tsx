import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PokItemKertasKerja, BidangType, JenisBelanjaType } from '../types';
import {
  FileSpreadsheet,
  Search,
  Filter,
  Plus,
  Printer,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Calculator,
  Lock,
  Unlock,
  Building2,
  Briefcase,
  Layers,
  FileCheck2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  DollarSign,
  PieChart,
  Folder,
  FolderOpen,
  Eye,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { PokItemModal } from './PokItemModal';
import { PokQuickRealisasiModal } from './PokQuickRealisasiModal';
import { PokPrintModal } from './PokPrintModal';

interface TreeKomponenNode {
  kodeKomponen: string;
  namaKomponen: string;
  pagu: number;
  realisasi: number;
  items: PokItemKertasKerja[];
}

interface TreeKegiatanNode {
  kodeKegiatan: string;
  namaKegiatan: string;
  pagu: number;
  realisasi: number;
  komponens: Record<string, TreeKomponenNode>;
}

interface TreeProgramNode {
  kodeProgram: string;
  namaProgram: string;
  pagu: number;
  realisasi: number;
  kegiatans: Record<string, TreeKegiatanNode>;
}

export const PokRkaView: React.FC = () => {
  const {
    pokList,
    deletePokItem,
    resetPokData,
    pokSummary,
    canUserEditPokItem,
    currentProfile,
    isGuest,
    pejabatSignatures,
  } = useApp();

  // Role permissions check
  const canUserAddPok = !isGuest && currentProfile.role !== 'pimpinan' && currentProfile.role !== 'tamu';
  const canUserResetPok = !isGuest && currentProfile.role === 'bendahara';

  // Local Filters & View Mode
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBidang, setSelectedBidang] = useState<string>('Semua');
  const [selectedJenisBelanja, setSelectedJenisBelanja] = useState<string>('Semua');
  const [selectedBlokir, setSelectedBlokir] = useState<string>('Semua');
  const [selectedSumberDana, setSelectedSumberDana] = useState<string>('Semua');
  const [viewMode, setViewMode] = useState<'hierarchy' | 'table'>('hierarchy');

  // Expanded Tree Nodes
  const [expandedPrograms, setExpandedPrograms] = useState<Record<string, boolean>>({
    '005.01.WA': true,
    '005.01.FD': true,
  });
  const [expandedKegiatans, setExpandedKegiatans] = useState<Record<string, boolean>>({
    '1066': true,
    '1067': true,
    '1068': true,
    '1069': true,
    '1070': true,
    '1071': true,
  });
  const [expandedComponents, setExpandedComponents] = useState<Record<string, boolean>>({});

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PokItemKertasKerja | null>(null);
  const [isQuickRealisasiOpen, setIsQuickRealisasiOpen] = useState(false);
  const [quickItem, setQuickItem] = useState<PokItemKertasKerja | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Toggle helpers
  const toggleProgram = (progCode: string) => {
    setExpandedPrograms((prev) => ({ ...prev, [progCode]: !prev[progCode] }));
  };

  const toggleKegiatan = (kegCode: string) => {
    setExpandedKegiatans((prev) => ({ ...prev, [kegCode]: !prev[kegCode] }));
  };

  const toggleComponent = (compKey: string) => {
    setExpandedComponents((prev) => ({ ...prev, [compKey]: !prev[compKey] }));
  };

  const expandAll = () => {
    const progs: Record<string, boolean> = {};
    const kegs: Record<string, boolean> = {};
    const comps: Record<string, boolean> = {};

    pokList.forEach((item) => {
      progs[item.kodeProgram] = true;
      kegs[item.kodeKegiatan] = true;
      comps[`${item.kodeKegiatan}-${item.kodeKomponen}`] = true;
    });

    setExpandedPrograms(progs);
    setExpandedKegiatans(kegs);
    setExpandedComponents(comps);
  };

  const collapseAll = () => {
    setExpandedPrograms({});
    setExpandedKegiatans({});
    setExpandedComponents({});
  };

  // Filtered List
  const filteredPokList = useMemo(() => {
    return pokList.filter((item) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchUraian = item.uraianItem.toLowerCase().includes(q);
        const matchAkun = item.kodeAkun.toLowerCase().includes(q) || item.namaAkun.toLowerCase().includes(q);
        const matchRo = item.kodeRo.toLowerCase().includes(q) || item.namaRo.toLowerCase().includes(q);
        const matchBidang = item.bidang.toLowerCase().includes(q);
        const matchKomponen = item.namaKomponen.toLowerCase().includes(q) || item.namaSubKomponen.toLowerCase().includes(q);
        if (!matchUraian && !matchAkun && !matchRo && !matchBidang && !matchKomponen) return false;
      }

      // Bidang
      if (selectedBidang !== 'Semua' && item.bidang !== selectedBidang) {
        return false;
      }

      // Jenis Belanja
      if (selectedJenisBelanja !== 'Semua') {
        if (selectedJenisBelanja === '51' && !item.kodeAkun.startsWith('51')) return false;
        if (selectedJenisBelanja === '52' && !item.kodeAkun.startsWith('52')) return false;
        if (selectedJenisBelanja === '53' && !item.kodeAkun.startsWith('53')) return false;
      }

      // Blokir
      if (selectedBlokir === 'blokir' && !item.statusBlokir) return false;
      if (selectedBlokir === 'aktif' && item.statusBlokir) return false;

      // Sumber Dana
      if (selectedSumberDana !== 'Semua' && item.sumberDana !== selectedSumberDana) return false;

      return true;
    });
  }, [pokList, searchQuery, selectedBidang, selectedJenisBelanja, selectedBlokir, selectedSumberDana]);

  // Hierarchical Grouping for Tree View
  const hierarchicalData = useMemo<TreeProgramNode[]>(() => {
    const programsMap: Record<string, TreeProgramNode> = {};

    filteredPokList.forEach((item) => {
      // Program
      if (!programsMap[item.kodeProgram]) {
        programsMap[item.kodeProgram] = {
          kodeProgram: item.kodeProgram,
          namaProgram: item.namaProgram,
          pagu: 0,
          realisasi: 0,
          kegiatans: {},
        };
      }
      programsMap[item.kodeProgram].pagu += item.totalPagu;
      programsMap[item.kodeProgram].realisasi += item.realisasi;

      // Kegiatan
      const prog = programsMap[item.kodeProgram];
      if (!prog.kegiatans[item.kodeKegiatan]) {
        prog.kegiatans[item.kodeKegiatan] = {
          kodeKegiatan: item.kodeKegiatan,
          namaKegiatan: item.namaKegiatan,
          pagu: 0,
          realisasi: 0,
          komponens: {},
        };
      }
      prog.kegiatans[item.kodeKegiatan].pagu += item.totalPagu;
      prog.kegiatans[item.kodeKegiatan].realisasi += item.realisasi;

      // Komponen
      const keg = prog.kegiatans[item.kodeKegiatan];
      if (!keg.komponens[item.kodeKomponen]) {
        keg.komponens[item.kodeKomponen] = {
          kodeKomponen: item.kodeKomponen,
          namaKomponen: item.namaKomponen,
          pagu: 0,
          realisasi: 0,
          items: [],
        };
      }
      keg.komponens[item.kodeKomponen].pagu += item.totalPagu;
      keg.komponens[item.kodeKomponen].realisasi += item.realisasi;
      keg.komponens[item.kodeKomponen].items.push(item);
    });

    return Object.values(programsMap);
  }, [filteredPokList]);

  // Handle Edit Action
  const handleOpenEdit = (item: PokItemKertasKerja) => {
    setEditingItem(item);
    setIsItemModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsItemModalOpen(true);
  };

  const handleOpenQuickRealisasi = (item: PokItemKertasKerja) => {
    setQuickItem(item);
    setIsQuickRealisasiOpen(true);
  };

  const handleDelete = (item: PokItemKertasKerja) => {
    if (confirm(`Apakah Anda yakin ingin menghapus rincian belanja: "${item.uraianItem}"?`)) {
      deletePokItem(item.id);
    }
  };

  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin mereset data POK / RKA Kertas Kerja ke data standar DIPA 2026?')) {
      resetPokData();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Satker & Document Identification Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white rounded-xl shadow-md border-l-4 border-amber-500 p-5 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold text-lg shadow-inner shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded">
                  POK &amp; RKA-K/L TA 2026
                </span>
                <span className="text-xs text-slate-300 font-mono">
                  Satker [{pejabatSignatures?.kodeSatker || '007758'}] {pejabatSignatures?.namaSatker || 'KEJAKSAAN NEGERI TARAKAN'}
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
                  DIPA-005.01.2.{pejabatSignatures?.kodeSatker || '007758'}/2026
                </span>
              </div>
              <h1 className="text-base sm:text-xl font-bold text-white mt-1">
                Petunjuk Operasional Kegiatan (POK) &amp; Rincian Kertas Kerja
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Struktur Anggaran Belanja Satker Kejaksaan Negeri Tarakan berdasarkan SAKTI Kemenkeu &amp; DIPA Induk/Revisi TA 2026
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <button
              id="btn-print-pok"
              onClick={() => setIsPrintModalOpen(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-700 shadow-xs transition cursor-pointer"
              title="Cetak & Ekspor Rincian POK / RKA"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Cetak / Ekspor POK</span>
            </button>

            {canUserAddPok && (
              <button
                id="btn-add-pok"
                onClick={handleOpenAdd}
                className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-lg text-xs font-bold shadow transition cursor-pointer"
                title="Tambah Rincian Kertas Kerja Belanja Baru"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Rincian Kertas Kerja</span>
              </button>
            )}

            {canUserResetPok && (
              <button
                id="btn-reset-pok"
                onClick={handleReset}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-xs border border-slate-700 transition cursor-pointer"
                title="Reset ke Data POK Awal (Khusus Bendahara)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. POK KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total POK */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Alokasi POK
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
              {formatRupiah(pokSummary.totalPagu)}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pokSummary.totalItem} Rincian Belanja ({pokSummary.totalItemBlokir} Terblokir)
            </p>
          </div>
        </div>

        {/* Belanja Pegawai (51) */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              51 Belanja Pegawai
            </span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-bold font-mono text-blue-900">
              {formatRupiah(pokSummary.paguBelanjaPegawai)}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5">
              <span>Realisasi: {formatRupiah(pokSummary.realisasiBelanjaPegawai)}</span>
              <span className="font-bold text-blue-700">
                {pokSummary.paguBelanjaPegawai > 0
                  ? `${((pokSummary.realisasiBelanjaPegawai / pokSummary.paguBelanjaPegawai) * 100).toFixed(1)}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </div>

        {/* Belanja Barang (52) */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              52 Belanja Barang
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-900">
              {formatRupiah(pokSummary.paguBelanjaBarang)}
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5">
              <span>Realisasi: {formatRupiah(pokSummary.realisasiBelanjaBarang)}</span>
              <span className="font-bold text-emerald-700">
                {pokSummary.paguBelanjaBarang > 0
                  ? `${((pokSummary.realisasiBelanjaBarang / pokSummary.paguBelanjaBarang) * 100).toFixed(1)}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </div>

        {/* Realisasi & Sisa POK */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Penyerapan POK
            </span>
            <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <PieChart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
                {pokSummary.persenRealisasi.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Sisa: {formatRupiah(pokSummary.totalSisa)}
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(pokSummary.persenRealisasi, 100)}%` }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* 3. Filter & Control Toolbar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari rincian item, MAK (521111), KRO, RO, atau bidang..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                &times;
              </button>
            )}
          </div>

          {/* Filter Dropdowns & Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            
            {/* Filter Bidang */}
            <select
              value={selectedBidang}
              onChange={(e) => setSelectedBidang(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            >
              <option value="Semua">Semua Bidang ({pokList.length})</option>
              <option value="Pembinaan">Subbag Pembinaan</option>
              <option value="Intelijen">Seksi Intelijen</option>
              <option value="Tindak Pidana Umum">Seksi Pidum</option>
              <option value="Tindak Pidana Khusus">Seksi Pidsus</option>
              <option value="Perdata dan Tata Usaha Negara">Seksi Datun</option>
              <option value="Pengelolaan Barang Bukti &amp; Barang Rampasan">Seksi PB3R</option>
            </select>

            {/* Filter Jenis Belanja */}
            <select
              value={selectedJenisBelanja}
              onChange={(e) => setSelectedJenisBelanja(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            >
              <option value="Semua">Semua Akun Belanja</option>
              <option value="51">51 Belanja Pegawai</option>
              <option value="52">52 Belanja Barang</option>
              <option value="53">53 Belanja Modal</option>
            </select>

            {/* Filter Status Blokir */}
            <select
              value={selectedBlokir}
              onChange={(e) => setSelectedBlokir(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            >
              <option value="Semua">Status Blokir: Semua</option>
              <option value="aktif">Aktif / Buka Blokir</option>
              <option value="blokir">Terblokir (*)</option>
            </select>

            {/* View Mode Toggle */}
            <div className="bg-slate-100 p-0.5 rounded-lg border border-slate-200 flex items-center">
              <button
                onClick={() => setViewMode('hierarchy')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                  viewMode === 'hierarchy'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Tampilan Pohon Hierarki SAKTI"
              >
                <Layers className="w-3.5 h-3.5 text-amber-600" />
                <span>Hierarki POK</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Tampilan Matriks Tabel Lengkap"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tabel Kertas Kerja</span>
              </button>
            </div>

          </div>
        </div>

        {/* Quick Tree Expand / Collapse controls when in hierarchy mode */}
        {viewMode === 'hierarchy' && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span className="text-[11px]">
              Menampilkan {filteredPokList.length} dari {pokList.length} rincian belanja kertas kerja
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={expandAll}
                className="text-amber-700 hover:text-amber-900 font-semibold cursor-pointer"
              >
                + Buka Semua Struktur
              </button>
              <span>&bull;</span>
              <button
                onClick={collapseAll}
                className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
              >
                - Tutup Semua
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. CONTENT VIEW: Mode 1 (Hierarchy Tree) or Mode 2 (Data Grid Table) */}
      {filteredPokList.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">Tidak Ada Rincian Kertas Kerja yang Cocok</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Tidak ditemukan item POK yang sesuai dengan kriteria pencarian atau filter yang dipilih. Coba sesuaikan filter atau kata kunci.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedBidang('Semua');
              setSelectedJenisBelanja('Semua');
              setSelectedBlokir('Semua');
            }}
            className="text-xs text-amber-600 hover:text-amber-700 font-bold underline cursor-pointer"
          >
            Reset Filter Pencarian
          </button>
        </div>
      ) : viewMode === 'hierarchy' ? (
        
        /* ========================================================================= */
        /* MODE 1: HIERARCHY TREE VIEW (SAKTI POK Structure)                          */
        /* ========================================================================= */
        <div className="space-y-4">
          {hierarchicalData.map((prog: TreeProgramNode) => {
            const isProgExpanded = !!expandedPrograms[prog.kodeProgram];
            const progPercent = prog.pagu > 0 ? (prog.realisasi / prog.pagu) * 100 : 0;

            return (
              <div
                key={prog.kodeProgram}
                className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden"
              >
                
                {/* Program Level Header */}
                <div
                  onClick={() => toggleProgram(prog.kodeProgram)}
                  className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-slate-850 transition select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <button className="text-amber-400 p-0.5">
                      {isProgExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                    <div className="w-6 h-6 rounded bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center font-bold text-xs">
                      P
                    </div>
                    <div>
                      <div className="text-xs font-mono text-amber-400 font-bold">
                        [{prog.kodeProgram}]
                      </div>
                      <div className="font-bold text-sm text-white">
                        {prog.namaProgram}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-right hidden sm:block">
                      <span className="text-slate-400 text-[10px] block">Pagu Program</span>
                      <strong className="font-mono text-white text-sm">{formatRupiah(prog.pagu)}</strong>
                    </div>
                    <div className="text-right hidden sm:block">
                      <span className="text-slate-400 text-[10px] block">Realisasi</span>
                      <strong className="font-mono text-emerald-400 text-sm">{formatRupiah(prog.realisasi)}</strong>
                    </div>
                    <div className="bg-slate-800 px-2.5 py-1 rounded border border-slate-700 font-mono font-bold text-amber-400 text-xs">
                      {progPercent.toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Kegiatan List Inside Program */}
                {isProgExpanded && (
                  <div className="divide-y divide-slate-100 bg-slate-50/50">
                    {Object.values(prog.kegiatans).map((keg: TreeKegiatanNode) => {
                      const isKegExpanded = !!expandedKegiatans[keg.kodeKegiatan];
                      const kegPercent = keg.pagu > 0 ? (keg.realisasi / keg.pagu) * 100 : 0;

                      return (
                        <div key={keg.kodeKegiatan} className="p-3 space-y-3">
                          
                          {/* Kegiatan Row Header */}
                          <div
                            onClick={() => toggleKegiatan(keg.kodeKegiatan)}
                            className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer hover:border-amber-400 hover:shadow-2xs transition"
                          >
                            <div className="flex items-center gap-2.5">
                              <button className="text-slate-600 p-0.5">
                                {isKegExpanded ? <ChevronDown className="w-4 h-4 text-amber-600" /> : <ChevronRight className="w-4 h-4" />}
                              </button>
                              <div className="w-5 h-5 rounded bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-[10px]">
                                K
                              </div>
                              <div>
                                <span className="text-xs font-mono font-bold text-blue-700">
                                  [{keg.kodeKegiatan}]
                                </span>
                                <span className="text-xs font-bold text-slate-800 ml-1.5">
                                  {keg.namaKegiatan}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-xs">
                              <div className="text-right font-mono hidden md:block">
                                <span className="text-slate-500 text-[10px] mr-2">Pagu: {formatRupiah(keg.pagu)}</span>
                                <span className="text-emerald-700 font-semibold">Real: {formatRupiah(keg.realisasi)}</span>
                              </div>
                              <span className="bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded text-[11px] font-mono font-bold">
                                {kegPercent.toFixed(1)}%
                              </span>
                            </div>
                          </div>

                          {/* Components & Worksheet Items inside Kegiatan */}
                          {isKegExpanded && (
                            <div className="pl-4 sm:pl-8 space-y-3">
                              {Object.values(keg.komponens).map((comp: TreeKomponenNode) => {
                                const compKey = `${keg.kodeKegiatan}-${comp.kodeKomponen}`;
                                const isCompExpanded = expandedComponents[compKey] !== false;
                                const compPercent = comp.pagu > 0 ? (comp.realisasi / comp.pagu) * 100 : 0;

                                return (
                                  <div
                                    key={comp.kodeKomponen}
                                    className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs"
                                  >
                                    
                                    {/* Komponen Bar */}
                                    <div
                                      onClick={() => toggleComponent(compKey)}
                                      className="bg-slate-100/90 px-3.5 py-2 flex items-center justify-between cursor-pointer hover:bg-slate-200/70 transition text-xs font-semibold text-slate-700"
                                    >
                                      <div className="flex items-center gap-2">
                                        {isCompExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-600" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-600" />}
                                        <span className="font-mono text-slate-500">Komponen [{comp.kodeKomponen}]</span>
                                        <span className="font-bold text-slate-900">{comp.namaKomponen}</span>
                                        <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-normal">
                                          {comp.items.length} Rincian Belanja
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2 font-mono text-[11px]">
                                        <span className="text-slate-600">{formatRupiah(comp.pagu)}</span>
                                        <span className="text-emerald-700 font-bold">({compPercent.toFixed(1)}%)</span>
                                      </div>
                                    </div>

                                    {/* Detailed Line Items Table inside Komponen */}
                                    {isCompExpanded && (
                                      <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border-collapse">
                                          <thead>
                                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-[10px] uppercase font-bold tracking-wider">
                                              <th className="px-3 py-2">MAK &amp; Uraian Rincian Belanja</th>
                                              <th className="px-2 py-2 text-center w-16">Vol</th>
                                              <th className="px-2 py-2 text-center w-16">Satuan</th>
                                              <th className="px-3 py-2 text-right">Harga SBM</th>
                                              <th className="px-3 py-2 text-right">Total Pagu</th>
                                              <th className="px-3 py-2 text-right">Realisasi</th>
                                              <th className="px-3 py-2 text-right">Sisa</th>
                                              <th className="px-2 py-2 text-center w-12">%</th>
                                              <th className="px-3 py-2 text-center">Bidang</th>
                                              <th className="px-3 py-2 text-center w-28">Aksi</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-slate-100">
                                            {comp.items.map((item) => {
                                              const itemPercent = item.totalPagu > 0 ? (item.realisasi / item.totalPagu) * 100 : 0;
                                              const canEdit = canUserEditPokItem(item);

                                              return (
                                                <tr key={item.id} className="hover:bg-amber-50/40 transition">
                                                  
                                                  {/* MAK & Item Description */}
                                                  <td className="px-3 py-2.5 max-w-sm">
                                                    <div className="flex items-center gap-1.5">
                                                      <span className="font-mono font-bold text-[11px] text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                                        {item.kodeAkun}
                                                      </span>
                                                      <span className="text-[10px] text-slate-500 font-medium">
                                                        {item.namaAkun}
                                                      </span>
                                                      {item.statusBlokir && (
                                                        <span className="bg-rose-100 text-rose-700 text-[9px] font-bold px-1.5 py-0.2 rounded border border-rose-200 flex items-center gap-0.5">
                                                          <Lock className="w-2.5 h-2.5" /> Blokir
                                                        </span>
                                                      )}
                                                    </div>
                                                    <div className="text-slate-800 font-semibold mt-1 text-xs">
                                                      {item.uraianItem}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500 mt-0.5">
                                                      Sub-Komponen: <em>{item.kodeSubKomponen}. {item.namaSubKomponen}</em>
                                                    </div>
                                                  </td>

                                                  {/* Volume */}
                                                  <td className="px-2 py-2.5 text-center font-mono font-bold text-slate-800">
                                                    {item.volume}
                                                  </td>

                                                  {/* Satuan */}
                                                  <td className="px-2 py-2.5 text-center text-slate-600 text-[11px]">
                                                    {item.satuan}
                                                  </td>

                                                  {/* Harga Satuan */}
                                                  <td className="px-3 py-2.5 text-right font-mono text-slate-600 text-[11px]">
                                                    {formatRupiah(item.hargaSatuan)}
                                                  </td>

                                                  {/* Total Pagu */}
                                                  <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900">
                                                    {formatRupiah(item.totalPagu)}
                                                  </td>

                                                  {/* Realisasi */}
                                                  <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">
                                                    {formatRupiah(item.realisasi)}
                                                  </td>

                                                  {/* Sisa */}
                                                  <td className="px-3 py-2.5 text-right font-mono text-slate-700 text-[11px]">
                                                    {formatRupiah(item.sisa)}
                                                  </td>

                                                  {/* % Realisasi */}
                                                  <td className="px-2 py-2.5 text-center font-mono font-bold text-[11px]">
                                                    <span
                                                      className={
                                                        itemPercent >= 80
                                                          ? 'text-emerald-700'
                                                          : itemPercent >= 50
                                                          ? 'text-amber-700'
                                                          : 'text-rose-700'
                                                      }
                                                    >
                                                      {itemPercent.toFixed(0)}%
                                                    </span>
                                                  </td>

                                                  {/* Bidang */}
                                                  <td className="px-3 py-2.5 text-center">
                                                    <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 block truncate max-w-[100px]">
                                                      {item.bidang.replace('Pengelolaan Barang Bukti & Barang Rampasan', 'PB3R')}
                                                    </span>
                                                  </td>

                                                  {/* Actions */}
                                                  <td className="px-3 py-2.5 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                      {/* Quick Realisasi Update */}
                                                      <button
                                                        onClick={() => handleOpenQuickRealisasi(item)}
                                                        disabled={!canEdit}
                                                        className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                        title="Update Cepat Realisasi Anggaran"
                                                      >
                                                        <Calculator className="w-3.5 h-3.5" />
                                                      </button>

                                                      {/* Edit Item */}
                                                      <button
                                                        onClick={() => handleOpenEdit(item)}
                                                        disabled={!canEdit}
                                                        className="p-1 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                        title="Edit Rincian Kertas Kerja"
                                                      >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                      </button>

                                                      {/* Delete Item */}
                                                      {currentProfile.role === 'bendahara' && (
                                                        <button
                                                          onClick={() => handleDelete(item)}
                                                          className="p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded transition cursor-pointer"
                                                          title="Hapus Item"
                                                        >
                                                          <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                      )}
                                                    </div>
                                                  </td>

                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    )}

                                  </div>
                                );
                              })}
                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      ) : (

        /* ========================================================================= */
        /* MODE 2: FULL DATA GRID TABLE VIEW                                         */
        /* ========================================================================= */
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-[11px] font-bold">
                  <th className="px-3 py-3 text-center w-10">No</th>
                  <th className="px-3 py-3">MAK &amp; Uraian Rincian Belanja</th>
                  <th className="px-2 py-3 text-center">Vol</th>
                  <th className="px-2 py-3 text-center">Sat</th>
                  <th className="px-3 py-3 text-right">Harga Satuan (Rp)</th>
                  <th className="px-3 py-3 text-right">Total Pagu (Rp)</th>
                  <th className="px-3 py-3 text-right">Realisasi (Rp)</th>
                  <th className="px-3 py-3 text-right">Sisa (Rp)</th>
                  <th className="px-2 py-3 text-center w-14">%</th>
                  <th className="px-3 py-3 text-center">Bidang</th>
                  <th className="px-3 py-3 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredPokList.map((item, idx) => {
                  const persen = item.totalPagu > 0 ? (item.realisasi / item.totalPagu) * 100 : 0;
                  const canEdit = canUserEditPokItem(item);

                  return (
                    <tr key={item.id} className={idx % 2 === 0 ? 'bg-white hover:bg-amber-50/40' : 'bg-slate-50/60 hover:bg-amber-50/40'}>
                      <td className="px-3 py-2.5 text-center font-mono text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2.5 max-w-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-900 bg-slate-200/80 px-1.5 py-0.2 rounded text-[10px]">
                            {item.kodeAkun}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {item.namaAkun}
                          </span>
                          {item.statusBlokir && (
                            <span className="bg-rose-100 text-rose-700 text-[9px] font-bold px-1.5 py-0.2 rounded border border-rose-200">
                              Blokir (*)
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {item.uraianItem}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {item.kodeKegiatan} &bull; {item.kodeRo} &bull; {item.namaSubKomponen}
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-center font-mono font-bold text-slate-800">
                        {item.volume}
                      </td>
                      <td className="px-2 py-2.5 text-center text-slate-600">
                        {item.satuan}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                        {formatRupiah(item.hargaSatuan)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900">
                        {formatRupiah(item.totalPagu)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-700">
                        {formatRupiah(item.realisasi)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-700">
                        {formatRupiah(item.sisa)}
                      </td>
                      <td className="px-2 py-2.5 text-center font-mono font-bold">
                        <span
                          className={
                            persen >= 80 ? 'text-emerald-700' : persen >= 50 ? 'text-amber-700' : 'text-rose-700'
                          }
                        >
                          {persen.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 block truncate max-w-[110px]">
                          {item.bidang.replace('Pengelolaan Barang Bukti & Barang Rampasan', 'PB3R')}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {isGuest || currentProfile.role === 'tamu' || currentProfile.role === 'pimpinan' ? (
                          <span
                            className="text-[11px] text-slate-400 flex items-center justify-center gap-1 font-medium select-none"
                            title="Akses Mode Lihat & Unduh Laporan"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-[10px]">Lihat</span>
                          </span>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenQuickRealisasi(item)}
                              disabled={!canEdit}
                              className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              title={canEdit ? "Update Realisasi Anggaran" : `Hanya dapat diubah oleh Admin ${item.bidang} / Bendahara`}
                            >
                              <Calculator className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleOpenEdit(item)}
                              disabled={!canEdit}
                              className="p-1 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              title={canEdit ? "Edit Rincian Kertas Kerja" : `Hanya dapat diubah oleh Admin ${item.bidang} / Bendahara`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {currentProfile.role === 'bendahara' && (
                              <button
                                onClick={() => handleDelete(item)}
                                className="p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded transition cursor-pointer"
                                title="Hapus Item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <PokItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        initialItem={editingItem}
      />

      <PokQuickRealisasiModal
        isOpen={isQuickRealisasiOpen}
        onClose={() => setIsQuickRealisasiOpen(false)}
        item={quickItem}
      />

      <PokPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        items={filteredPokList}
      />

    </div>
  );
};
