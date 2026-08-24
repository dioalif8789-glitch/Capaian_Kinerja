import React from 'react';
import { useApp } from '../context/AppContext';
import { BIDANG_LIST } from '../data/initialData';
import { formatRupiah, formatPercent } from '../utils/formatters';
import { Building2, ChevronRight, Layers, Filter } from 'lucide-react';
import { BidangType } from '../types';

export const BidangSummaryTable: React.FC = () => {
  const { bidangStatsList, selectedBidang, setSelectedBidang } = useApp();

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-700" />
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Rekapitulasi Realisasi 6 Bidang
          </h3>
        </div>
        <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold uppercase tracking-tight">
          Satker Kejari Tarakan
        </span>
      </div>

      {/* MOBILE CARDS VIEW (Under md screens) */}
      <div className="md:hidden p-3 space-y-2.5 bg-slate-50/50">
        {bidangStatsList.map((item) => {
          const meta = BIDANG_LIST.find((b) => b.name === item.bidang);
          const isSelected = selectedBidang === item.bidang;

          return (
            <div
              key={item.bidang}
              className={`p-3.5 rounded-xl border transition ${
                isSelected
                  ? 'bg-amber-50/80 border-amber-400 shadow-xs'
                  : 'bg-white border-slate-200 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${meta?.bg} ${meta?.color} ${meta?.border}`}
                  >
                    {meta?.code || item.bidang.slice(0, 5)}
                  </span>
                  <span className="font-bold text-slate-900 text-xs truncate">
                    {item.bidang}
                  </span>
                </div>

                <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                  {item.totalKegiatan} Kegiatan
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs py-1 border-y border-slate-100 mb-2">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Pagu Revisi:</span>
                  <p className="font-mono font-bold text-slate-800 text-[11px]">{formatRupiah(item.totalPaguRevisi)}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-emerald-700 uppercase font-semibold">Realisasi:</span>
                  <p className="font-mono font-bold text-emerald-700 text-[11px]">{formatRupiah(item.totalRealisasi)}</p>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-1.5 text-[10px]">
                <div>
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-600">Serapan Anggaran</span>
                    <span className="text-emerald-700 font-mono">{formatPercent(item.persentaseRealisasi)}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden mt-0.5">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, item.persentaseRealisasi))}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold">
                    <span className="text-slate-600">Capaian Fisik Output</span>
                    <span className="text-amber-700 font-mono">{formatPercent(item.rataRataCapaianOutput)}</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden mt-0.5">
                    <div
                      className="bg-amber-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, item.rataRataCapaianOutput))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Filter Button */}
              <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-mono">
                  Sisa: {formatRupiah(item.totalSisa)}
                </span>
                <button
                  onClick={() => setSelectedBidang(isSelected ? 'Semua' : item.bidang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Filter className="w-3 h-3" />
                  <span>{isSelected ? 'Batal Filter' : 'Filter Kegiatan'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-100 text-[10px] uppercase tracking-wider font-bold text-slate-600 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-4">Nama Bidang</th>
              <th className="py-2.5 px-3 text-center">Jml Kegiatan</th>
              <th className="py-2.5 px-3 text-right">Pagu Awal</th>
              <th className="py-2.5 px-3 text-right">Pagu Revisi</th>
              <th className="py-2.5 px-3 text-right">Realisasi (Rp)</th>
              <th className="py-2.5 px-3 text-center">% Realisasi</th>
              <th className="py-2.5 px-3 text-right">Sisa Anggaran</th>
              <th className="py-2.5 px-3 text-center">% Capaian Output</th>
              <th className="py-2.5 px-4 text-center">Aksi Filter</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {bidangStatsList.map((item) => {
              const meta = BIDANG_LIST.find((b) => b.name === item.bidang);
              const isSelected = selectedBidang === item.bidang;

              return (
                <tr
                  key={item.bidang}
                  className={`hover:bg-slate-50 transition ${
                    isSelected ? 'bg-amber-50/60' : ''
                  }`}
                >
                  <td className="py-2.5 px-4 font-semibold text-slate-900 flex items-center gap-2">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${meta?.bg} ${meta?.color} ${meta?.border}`}
                    >
                      {meta?.code || item.bidang.slice(0, 5)}
                    </span>
                    <span>{item.bidang}</span>
                  </td>

                  <td className="py-2.5 px-3 text-center font-semibold text-slate-800">
                    {item.totalKegiatan}
                  </td>

                  <td className="py-2.5 px-3 text-right font-mono text-slate-500">
                    {formatRupiah(item.totalPaguAwal)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                    {formatRupiah(item.totalPaguRevisi)}
                  </td>

                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                    {formatRupiah(item.totalRealisasi)}
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="font-bold text-emerald-700 font-mono text-[11px]">
                        {formatPercent(item.persentaseRealisasi)}
                      </span>
                      <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-1.5 rounded-full"
                          style={{ width: `${Math.min(100, Math.max(0, item.persentaseRealisasi))}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-right font-mono text-slate-600 font-semibold">
                    {formatRupiah(item.totalSisa)}
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="font-bold text-amber-700 font-mono text-[11px]">
                        {formatPercent(item.rataRataCapaianOutput)}
                      </span>
                      <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-amber-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(100, Math.max(0, item.rataRataCapaianOutput))}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-4 text-center">
                    <button
                      onClick={() =>
                        setSelectedBidang(isSelected ? 'Semua' : item.bidang)
                      }
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer uppercase tracking-tight ${
                        isSelected
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isSelected ? 'Batal Filter' : 'Lihat Data'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
