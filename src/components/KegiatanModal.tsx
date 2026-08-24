import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { KegiatanItem, BidangType } from '../types';
import { BIDANG_LIST } from '../data/initialData';
import { formatRupiah, formatPercent, calculateActualPercent } from '../utils/formatters';
import { X, PlusCircle, Edit3, CheckCircle2, AlertCircle, Calculator } from 'lucide-react';

export const KegiatanModal: React.FC = () => {
  const {
    isAddModalOpen,
    setIsAddModalOpen,
    editingKegiatan,
    setEditingKegiatan,
    addKegiatan,
    updateKegiatan,
    currentProfile,
  } = useApp();

  const isOpen = isAddModalOpen || editingKegiatan !== null;

  // Form states
  const [kodeKegiatan, setKodeKegiatan] = useState('');
  const [namaBidang, setNamaBidang] = useState<BidangType>('Pembinaan');
  const [namaKegiatan, setNamaKegiatan] = useState('');
  const [paguAwal, setPaguAwal] = useState<number>(100000000);
  const [paguSetelahRevisi, setPaguSetelahRevisi] = useState<number>(100000000);
  const [realisasiAnggaran, setRealisasiAnggaran] = useState<number>(0);
  const [targetOutput, setTargetOutput] = useState<number>(10);
  const [satuanTarget, setSatuanTarget] = useState<string>('Laporan');
  const [realisasiTargetOutput, setRealisasiTargetOutput] = useState<number>(0);
  const [keterangan, setKeterangan] = useState<string>('');
  const [kendala, setKendala] = useState<string>('Nihil');
  const [triwulanTarget, setTriwulanTarget] = useState<'TW I' | 'TW II' | 'TW III' | 'TW IV' | 'Tahunan'>('Tahunan');

  useEffect(() => {
    if (editingKegiatan) {
      setKodeKegiatan(editingKegiatan.kodeKegiatan);
      setNamaBidang(editingKegiatan.namaBidang);
      setNamaKegiatan(editingKegiatan.namaKegiatan);
      setPaguAwal(editingKegiatan.paguAwal);
      setPaguSetelahRevisi(editingKegiatan.paguSetelahRevisi);
      setRealisasiAnggaran(editingKegiatan.realisasiAnggaran);
      setTargetOutput(editingKegiatan.targetOutput);
      setSatuanTarget(editingKegiatan.satuanTarget);
      setRealisasiTargetOutput(editingKegiatan.realisasiTargetOutput);
      setKeterangan(editingKegiatan.keterangan || '');
      setKendala(editingKegiatan.kendala || 'Nihil');
      setTriwulanTarget(editingKegiatan.triwulanTarget || 'Tahunan');
    } else {
      // Defaults for Add
      const initialBidang = currentProfile.bidang !== 'Semua Bidang' ? (currentProfile.bidang as BidangType) : 'Pembinaan';
      setKodeKegiatan(`005.01.WA.1066.${Math.floor(Math.random() * 900 + 100)}`);
      setNamaBidang(initialBidang);
      setNamaKegiatan('');
      setPaguAwal(150000000);
      setPaguSetelahRevisi(150000000);
      setRealisasiAnggaran(0);
      setTargetOutput(12);
      setSatuanTarget('Laporan');
      setRealisasiTargetOutput(0);
      setKeterangan('');
      setKendala('Nihil');
      setTriwulanTarget('Tahunan');
    }
  }, [editingKegiatan, isAddModalOpen, currentProfile]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsAddModalOpen(false);
    setEditingKegiatan(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!kodeKegiatan.trim() || !namaKegiatan.trim()) {
      alert('Mohon isi Kode Kegiatan dan Nama Kegiatan.');
      return;
    }

    if (editingKegiatan) {
      updateKegiatan({
        ...editingKegiatan,
        kodeKegiatan: kodeKegiatan.trim(),
        namaBidang,
        namaKegiatan: namaKegiatan.trim(),
        paguAwal: Number(paguAwal),
        paguSetelahRevisi: Number(paguSetelahRevisi),
        realisasiAnggaran: Number(realisasiAnggaran),
        targetOutput: Number(targetOutput),
        satuanTarget: satuanTarget.trim(),
        realisasiTargetOutput: Number(realisasiTargetOutput),
        keterangan: keterangan.trim(),
        kendala: kendala.trim(),
        triwulanTarget,
      });
    } else {
      addKegiatan({
        kodeKegiatan: kodeKegiatan.trim(),
        namaBidang,
        namaKegiatan: namaKegiatan.trim(),
        paguAwal: Number(paguAwal),
        paguSetelahRevisi: Number(paguSetelahRevisi),
        realisasiAnggaran: Number(realisasiAnggaran),
        targetOutput: Number(targetOutput),
        satuanTarget: satuanTarget.trim(),
        realisasiTargetOutput: Number(realisasiTargetOutput),
        keterangan: keterangan.trim(),
        kendala: kendala.trim(),
        triwulanTarget,
      });
    }

    handleClose();
  };

  // Calculations for live preview
  const sisa = Number(paguSetelahRevisi) - Number(realisasiAnggaran);
  const persenAnggaran = calculateActualPercent(Number(realisasiAnggaran), Number(paguSetelahRevisi));
  const persenOutput = calculateActualPercent(Number(realisasiTargetOutput), Number(targetOutput));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
              {editingKegiatan ? (
                <Edit3 className="w-5 h-5 text-amber-400" />
              ) : (
                <PlusCircle className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                {editingKegiatan ? 'Edit Rincian Kegiatan & Realisasi' : 'Tambah Kegiatan & Anggaran Baru'}
              </h3>
              <p className="text-xs text-slate-400">
                Kejaksaan Negeri Tarakan &bull; DIPA TA 2026
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          
          {/* Row 1: Kode Kegiatan & Bidang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                1. Kode Kegiatan / MAK <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={kodeKegiatan}
                onChange={(e) => setKodeKegiatan(e.target.value)}
                placeholder="Contoh: 005.01.WA.1066.EAA.001"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                2. Nama Bidang <span className="text-rose-500">*</span>
              </label>
              <select
                value={namaBidang}
                onChange={(e) => setNamaBidang(e.target.value as BidangType)}
                disabled={currentProfile.role !== 'bendahara' && currentProfile.bidang !== 'Semua Bidang'}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              >
                {BIDANG_LIST.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Nama Kegiatan */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              3. Nama Kegiatan / Komponen Output <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaKegiatan}
              onChange={(e) => setNamaKegiatan(e.target.value)}
              placeholder="Contoh: Layanan Perkantoran & Operasional Kantor Kejari Tarakan..."
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-medium text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
              required
            />
          </div>

          {/* Row 3: Pagu Awal, Pagu Setelah Revisi, Realisasi Anggaran */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded border border-slate-200">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                4. Pagu Awal (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={paguAwal}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPaguAwal(val);
                  if (!editingKegiatan) setPaguSetelahRevisi(val);
                }}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
              <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                {formatRupiah(paguAwal)}
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                5. Pagu Setelah Revisi (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={paguSetelahRevisi}
                onChange={(e) => setPaguSetelahRevisi(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
              <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                {formatRupiah(paguSetelahRevisi)}
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                6. Realisasi Anggaran (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={realisasiAnggaran}
                onChange={(e) => setRealisasiAnggaran(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-bold text-emerald-700 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
              <span className="text-[10px] text-emerald-700 font-mono font-bold mt-0.5 block">
                {formatRupiah(realisasiAnggaran)} ({formatPercent(persenAnggaran)})
              </span>
            </div>
          </div>

          {/* Row 4: Target Output & Realisasi Target Output */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded border border-slate-200">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                8. Target Output (Kuantitas)
              </label>
              <input
                type="number"
                min={1}
                value={targetOutput}
                onChange={(e) => setTargetOutput(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Satuan Target Output
              </label>
              <input
                type="text"
                value={satuanTarget}
                onChange={(e) => setSatuanTarget(e.target.value)}
                placeholder="Laporan / Perkara / Kegiatan / Dokumen"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-medium text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                9. Realisasi Target Output
              </label>
              <input
                type="number"
                min={0}
                value={realisasiTargetOutput}
                onChange={(e) => setRealisasiTargetOutput(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
                required
              />
              <span className="text-[10px] text-amber-700 font-mono font-bold mt-0.5 block">
                {realisasiTargetOutput} / {targetOutput} {satuanTarget} ({formatPercent(persenOutput)})
              </span>
            </div>
          </div>

          {/* Row 5: Keterangan & Kendala */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Keterangan &amp; Uraian Progres
              </label>
              <textarea
                rows={2}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Rincian pelaksanaan kegiatan..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Kendala / Masalah (Bila ada)
              </label>
              <textarea
                rows={2}
                value={kendala}
                onChange={(e) => setKendala(e.target.value)}
                placeholder="Tuliskan kendala penyerapan atau pelaksanaan jika ada..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded text-slate-900 focus:ring-2 focus:ring-amber-500 outline-hidden"
              />
            </div>
          </div>

          {/* Live Automatic Calculations Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded p-3.5 flex flex-wrap items-center justify-between gap-3 text-slate-800">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-slate-600" />
              <span className="font-semibold">Kalkulasi Otomatis:</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <span>
                Sisa Anggaran: <strong className="text-slate-900">{formatRupiah(sisa)}</strong>
              </span>
              <span>
                % Serapan Keuangan: <strong className="text-emerald-700">{formatPercent(persenAnggaran)}</strong>
              </span>
              <span>
                % Output Fisik: <strong className="text-amber-700">{formatPercent(persenOutput)}</strong>
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xs transition cursor-pointer uppercase tracking-tight"
            >
              {editingKegiatan ? 'Simpan Perubahan' : 'Tambah Kegiatan'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
