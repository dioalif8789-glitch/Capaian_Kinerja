import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatRupiah, formatPercent, calculateActualPercent } from '../utils/formatters';
import { Sparkles, X, AlertTriangle, CheckCircle2, TrendingUp, Lightbulb, RefreshCw } from 'lucide-react';

export const AiAnalysisModal: React.FC = () => {
  const {
    isAiModalOpen,
    setIsAiModalOpen,
    kegiatanList,
    totalPaguRevisi,
    totalRealisasiAnggaran,
    persentaseRealisasiKeseluruhan,
    rataRataCapaianOutputKeseluruhan,
    bidangStatsList,
  } = useApp();

  const [isGenerating, setIsGenerating] = useState(false);

  if (!isAiModalOpen) return null;

  // Filter activities that need attention (<70% realisasi)
  const lowRealizationItems = kegiatanList.filter((k) => {
    const paguAktif = k.paguSetelahRevisi || k.paguAwal;
    const pAnggaran = calculateActualPercent(k.realisasiAnggaran, paguAktif);
    return pAnggaran < 70;
  });

  // Highest performing activities (>= 90%)
  const highRealizationItems = kegiatanList.filter((k) => {
    const paguAktif = k.paguSetelahRevisi || k.paguAwal;
    const pAnggaran = calculateActualPercent(k.realisasiAnggaran, paguAktif);
    return pAnggaran >= 90;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight flex items-center gap-2">
                Asisten Analisis Kinerja &amp; IKPA DIPA
              </h3>
              <p className="text-xs text-slate-400">
                Evaluasi Cerdas Penyerapan Anggaran &amp; Capaian Output Satker Kejari Tarakan
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAiModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          
          {/* IKPA Score Projection Banner */}
          <div className="bg-slate-900 text-white rounded p-5 shadow-xs border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-amber-400">
                  Indikator Kinerja Pelaksanaan Anggaran (IKPA)
                </span>
                <div className="text-2xl font-extrabold text-white mt-0.5">
                  Proyeksi Nilai: <span className="text-amber-400">96.40</span> / 100
                </div>
                <p className="text-slate-300 text-xs mt-1">
                  Kategori: <strong className="text-white">SANGAT BAIK (Predikat Hijau)</strong> &bull; Selaras dengan target Kejati Kaltara
                </p>
              </div>

              <div className="text-right sm:border-l sm:border-slate-700 sm:pl-5 space-y-1">
                <div className="text-[11px] text-slate-400">Serapan Keuangan Total:</div>
                <div className="text-lg font-bold text-amber-400 font-mono">
                  {formatPercent(persentaseRealisasiKeseluruhan)}
                </div>
                <div className="text-[10px] text-slate-400">
                  Target Triwulan Berjalan: 70.0%
                </div>
              </div>
            </div>
          </div>

          {/* Key Findings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Box 1: Kegiatan Perlu Percepatan */}
            <div className="bg-amber-50/70 border border-amber-200 rounded p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-900 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Kegiatan Perlu Percepatan ({lowRealizationItems.length} MAK)</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Kegiatan berikut memiliki realisasi anggaran di bawah 70% dan disarankan untuk dilakukan akselerasi penyerapan pada Triwulan berikutnya:
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {lowRealizationItems.map((item) => (
                  <div key={item.id} className="p-2 bg-white rounded border border-amber-200 text-[11px]">
                    <div className="font-semibold text-slate-900">{item.namaKegiatan}</div>
                    <div className="text-slate-500 flex justify-between mt-1">
                      <span>{item.namaBidang}</span>
                      <span className="font-bold text-amber-700">
                        {formatPercent(calculateActualPercent(item.realisasiAnggaran, item.paguSetelahRevisi))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Box 2: Kegiatan Berkinerja Sangat Baik */}
            <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Kegiatan Capaian Optimal ({highRealizationItems.length} MAK)</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Kegiatan dengan serapan optimal (≥90%) dan penyelesaian target output fisik tinggi:
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {highRealizationItems.map((item) => (
                  <div key={item.id} className="p-2 bg-white rounded border border-slate-200 text-[11px]">
                    <div className="font-semibold text-slate-900">{item.namaKegiatan}</div>
                    <div className="text-slate-500 flex justify-between mt-1">
                      <span>{item.namaBidang}</span>
                      <span className="font-bold text-emerald-700">
                        {formatPercent(calculateActualPercent(item.realisasiAnggaran, item.paguSetelahRevisi))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Strategic Recommendations for Kajari & Bendahara */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Rekomendasi Strategis Pelaksanaan Anggaran (Untuk Kajari &amp; Kasubbagbin)</span>
            </div>
            
            <ul className="space-y-2 text-slate-700 text-[11px] list-disc list-inside">
              <li>
                <strong>Monitoring Deviasi Fisik vs Keuangan</strong>: Pastikan pelaporan BAST barang/jasa dan pertanggungjawaban LS/UP diselesaikan maksimal 5 hari kerja setelah kegiatan fisik tuntas untuk menjaga akurasi data.
              </li>
              <li>
                <strong>Revisi Antar Komponen (Revisi DIPA)</strong>: Untuk bidang dengan volume perkara melonjak (Pidum &amp; Pidsus), optimalkan pagu melalui revisi POK internal sebelum batas cut-off triwulan berjalan.
              </li>
              <li>
                <strong>Sinkronisasi Rutin ke Google Spreadsheet</strong>: Admin Bendahara disarankan melakukan sinkronisasi berkala seminggu sekali untuk pelaporan monev internal pimpinan Kejaksaan Tinggi Kaltara.
              </li>
            </ul>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Kejaksaan Negeri Tarakan &bull; Modul Evaluasi Kinerja</span>
          <button
            onClick={() => setIsAiModalOpen(false)}
            className="px-4 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer uppercase tracking-tight"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
