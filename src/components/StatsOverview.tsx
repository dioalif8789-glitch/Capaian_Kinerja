import React from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah, formatPercent, getStatusBadge } from '../utils/formatters';
import {
  Wallet,
  FileText,
  TrendingUp,
  PiggyBank,
  CheckCircle,
  Activity,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

export const StatsOverview: React.FC = () => {
  const {
    totalPaguAwal,
    totalPaguRevisi,
    totalRealisasiAnggaran,
    totalSisaAnggaran,
    persentaseRealisasiKeseluruhan,
    rataRataCapaianOutputKeseluruhan,
    kegiatanList,
    setIsSheetModalOpen,
    canUserAccessSheet,
  } = useApp();

  const statusBadge = getStatusBadge(persentaseRealisasiKeseluruhan, rataRataCapaianOutputKeseluruhan);
  const deviasiKinerja = rataRataCapaianOutputKeseluruhan - persentaseRealisasiKeseluruhan;

  return (
    <div className="space-y-4">
      {/* Metric Cards Grid - Professional Polish Archetype */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Pagu Revisi */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Total Pagu Revisi
              </p>
              <div className="w-7 h-7 rounded bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200">
                <Wallet className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
              {formatRupiah(totalPaguRevisi)}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Pagu Awal DIPA:</span>
            <span className="font-semibold text-slate-700">{formatRupiah(totalPaguAwal)}</span>
          </div>
        </div>

        {/* Card 2: Total Realisasi */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Total Realisasi
              </p>
              <div className="w-7 h-7 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600 mt-1 tracking-tight">
              {formatRupiah(totalRealisasiAnggaran)}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Serapan Keuangan:</span>
              <span className="text-emerald-700 font-bold font-mono">
                {formatPercent(persentaseRealisasiKeseluruhan)}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, persentaseRealisasiKeseluruhan))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Persentase Capaian & Output */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs hover:border-slate-300 transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                Persentase Capaian
              </p>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${statusBadge.bg} ${statusBadge.color} ${statusBadge.border}`}
              >
                {statusBadge.label}
              </span>
            </div>
            <p className="text-2xl font-bold text-amber-600 mt-1 tracking-tight">
              {formatPercent(persentaseRealisasiKeseluruhan)}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Rata Capaian Output:</span>
            <span className="font-bold text-slate-800 font-mono">
              {formatPercent(rataRataCapaianOutputKeseluruhan)}
            </span>
          </div>
        </div>

        {/* Card 4: External Data Link / Google Spreadsheet Action Card */}
        <div
          onClick={() => setIsSheetModalOpen(true)}
          className="bg-amber-600 hover:bg-amber-500 p-4 rounded-lg border border-amber-700 shadow-xs flex flex-col justify-between cursor-pointer transition text-white group"
          title="Buka Pengaturan Sinkronisasi Google Spreadsheet"
        >
          <div>
            <p className="text-xs text-white/80 font-bold uppercase tracking-wider">
              External Data Link
            </p>
            <div className="flex items-center justify-between text-white mt-1">
              <span className="text-lg sm:text-xl font-bold leading-tight">
                Google Spreadsheet
              </span>
              <ArrowUpRight className="w-5 h-5 text-white/90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-amber-500/50 flex items-center justify-between text-xs text-amber-100">
            <span>{canUserAccessSheet ? 'Mode Bendahara Aktif' : 'Akses Bendahara'}</span>
            <span className="font-bold underline text-white">Kelola Sinkronisasi &rarr;</span>
          </div>
        </div>

      </div>

      {/* Quick Status Bar / IKPA Overview */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs border border-slate-800 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
          <span className="font-semibold text-slate-300">
            Status Kinerja Anggaran &amp; Output Kejaksaan Negeri Tarakan:
          </span>
          <span className="text-amber-400 font-bold font-mono">
            Serapan {formatPercent(persentaseRealisasiKeseluruhan)} | Output {formatPercent(rataRataCapaianOutputKeseluruhan)}
          </span>
        </div>

        <div className="flex items-center gap-4 text-slate-400 text-[11px]">
          <span>
            Sisa Anggaran DIPA: <strong className="text-white font-mono">{formatRupiah(totalSisaAnggaran)}</strong>
          </span>
          <span className="hidden sm:inline">&bull;</span>
          <span>
            Proyeksi IKPA: <strong className="text-amber-400 font-bold">96.40 (Sangat Baik)</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
