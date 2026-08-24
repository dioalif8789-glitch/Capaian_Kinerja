import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PokItemKertasKerja } from '../types';
import { X, Check, Calculator, AlertCircle, TrendingUp } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

interface PokQuickRealisasiModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: PokItemKertasKerja | null;
}

export const PokQuickRealisasiModal: React.FC<PokQuickRealisasiModalProps> = ({
  isOpen,
  onClose,
  item,
}) => {
  const { updatePokItem } = useApp();
  const [realisasiInput, setRealisasiInput] = useState<number>(0);
  const [keteranganInput, setKeteranganInput] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (item) {
      setRealisasiInput(item.realisasi);
      setKeteranganInput(item.keterangan || '');
      setError('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const totalPagu = item.totalPagu;
  const sisaBaru = totalPagu - realisasiInput;
  const persenBaru = totalPagu > 0 ? (realisasiInput / totalPagu) * 100 : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (realisasiInput < 0) {
      setError('Realisasi anggaran tidak boleh kurang dari 0.');
      return;
    }
    if (realisasiInput > totalPagu) {
      setError(`Realisasi tidak boleh melebihi Pagu POK (${formatRupiah(totalPagu)}).`);
      return;
    }

    updatePokItem(item.id, {
      realisasi: realisasiInput,
      keterangan: keteranganInput.trim(),
    });

    onClose();
  };

  const handleSetPercentage = (percent: number) => {
    const calculated = Math.round((totalPagu * percent) / 100);
    setRealisasiInput(calculated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b-2 border-amber-500">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Update Realisasi Anggaran POK</h3>
              <p className="text-[11px] text-slate-400">
                Mata Anggaran: [{item.kodeAkun}] {item.namaAkun}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Item Details Summary */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs space-y-1.5">
            <div className="font-semibold text-slate-800 line-clamp-2">
              {item.uraianItem}
            </div>
            <div className="flex flex-wrap items-center justify-between text-slate-500 pt-1 border-t border-slate-200 gap-2">
              <span>Bidang: <strong className="text-slate-700">{item.bidang}</strong></span>
              <span>Volume: <strong className="text-slate-700">{item.volume} {item.satuan}</strong></span>
              <span>Pagu: <strong className="text-amber-700">{formatRupiah(totalPagu)}</strong></span>
            </div>
          </div>

          {/* Realisasi Input & Preset Quick Buttons */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nominal Realisasi Anggaran (Rp) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={0}
              max={totalPagu}
              step={1000}
              value={realisasiInput}
              onChange={(e) => setRealisasiInput(Number(e.target.value))}
              className="w-full text-sm font-bold font-mono bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              required
              autoFocus
            />

            {/* Quick Percentage Presets */}
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-[11px] text-slate-500 font-medium mr-1">Preset:</span>
              {[25, 50, 75, 90, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleSetPercentage(pct)}
                  className="px-2 py-1 bg-slate-100 hover:bg-amber-100 hover:text-amber-800 text-[11px] font-semibold text-slate-700 rounded transition cursor-pointer border border-slate-200"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Progress & Remaining Visualizer */}
          <div className="bg-slate-900 text-white p-3.5 rounded-lg space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Persentase Penyerapan:</span>
              <span className="font-bold text-amber-400 font-mono text-sm">
                {persenBaru.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  persenBaru >= 85 ? 'bg-emerald-500' : persenBaru >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(persenBaru, 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-slate-400">Sisa Anggaran POK:</span>
              <span className={`font-mono font-semibold ${sisaBaru < 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                {formatRupiah(sisaBaru)}
              </span>
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Keterangan Penyerapan / Catatan SP2D
            </label>
            <input
              type="text"
              value={keteranganInput}
              onChange={(e) => setKeteranganInput(e.target.value)}
              placeholder="Contoh: Pembayaran SP2D LS Kejaksaan Negeri Tarakan No..."
              className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-sm flex items-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Realisasi</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
