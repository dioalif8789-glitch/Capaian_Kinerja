import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { PokItemKertasKerja, BidangType, JenisBelanjaType } from '../types';
import { X, Save, AlertCircle, Calculator, FileText, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

interface PokItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialItem?: PokItemKertasKerja | null;
}

const PROGRAM_OPTIONS = [
  { code: '005.01.WA', name: 'Program Dukungan Manajemen' },
  { code: '005.01.FD', name: 'Program Penegakan dan Pelayanan Hukum' },
];

const KEGIATAN_OPTIONS: Record<string, { code: string; name: string }[]> = {
  '005.01.WA': [
    { code: '1066', name: 'Dukungan Manajemen & Pelaksanaan Tugas Teknis Lainnya Kejaksaan RI' },
  ],
  '005.01.FD': [
    { code: '1067', name: 'Penyelenggaraan Intelijen Penegakan Hukum' },
    { code: '1068', name: 'Penanganan & Penyelesaian Perkara Tindak Pidana Umum' },
    { code: '1069', name: 'Penanganan Perkara Tindak Pidana Khusus & Tipikor' },
    { code: '1070', name: 'Bantuan Hukum, Pertimbangan Hukum & Tindakan Hukum Lain Datun' },
    { code: '1071', name: 'Pengelolaan Barang Bukti & Barang Rampasan Hasil Tindak Pidana' },
  ],
};

const AKUN_PRESETS = [
  { code: '511111', name: 'Belanja Gaji Pokok PNS', type: '51 Belanja Pegawai' as JenisBelanjaType },
  { code: '511129', name: 'Belanja Uang Makan PNS', type: '51 Belanja Pegawai' as JenisBelanjaType },
  { code: '512211', name: 'Belanja Uang Lembur PNS', type: '51 Belanja Pegawai' as JenisBelanjaType },
  { code: '521111', name: 'Belanja Keperluan Perkantoran', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '521211', name: 'Belanja Bahan', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '521219', name: 'Belanja Non Operasional Lainnya', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '521811', name: 'Belanja Barang Persediaan Konsumsi', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '521832', name: 'Belanja Barang Penanganan Perkara', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '522111', name: 'Belanja Langganan Listrik', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '522112', name: 'Belanja Langganan Air PDAM', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '522119', name: 'Belanja Langganan Internet & Komunikasi', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '522131', name: 'Belanja Jasa Kerjasama Penyiaran', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '523111', name: 'Belanja Pemeliharaan Gedung dan Bangunan', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '523121', name: 'Belanja Pemeliharaan Peralatan dan Mesin', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '524111', name: 'Belanja Perjalanan Dinas Biasa (Luar Daerah)', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '524113', name: 'Belanja Perjalanan Dinas Dalam Kota', type: '52 Belanja Barang' as JenisBelanjaType },
  { code: '532111', name: 'Belanja Modal Peralatan dan Mesin', type: '53 Belanja Modal' as JenisBelanjaType },
  { code: '533111', name: 'Belanja Modal Gedung dan Bangunan', type: '53 Belanja Modal' as JenisBelanjaType },
];

export const PokItemModal: React.FC<PokItemModalProps> = ({ isOpen, onClose, initialItem }) => {
  const { addPokItem, updatePokItem, currentProfile } = useApp();

  const [kodeProgram, setKodeProgram] = useState('005.01.WA');
  const [namaProgram, setNamaProgram] = useState('Program Dukungan Manajemen');
  const [kodeKegiatan, setKodeKegiatan] = useState('1066');
  const [namaKegiatan, setNamaKegiatan] = useState('Dukungan Manajemen & Pelaksanaan Tugas Teknis Lainnya Kejaksaan RI');
  const [kodeKro, setKodeKro] = useState('1066.EAA');
  const [namaKro, setNamaKro] = useState('Layanan Perkantoran');
  const [kodeRo, setKodeRo] = useState('1066.EAA.001');
  const [namaRo, setNamaRo] = useState('Layanan Perkantoran Kejaksaan Negeri Tarakan');
  const [kodeKomponen, setKodeKomponen] = useState('052');
  const [namaKomponen, setNamaKomponen] = useState('Operasional dan Pemeliharaan Kantor');
  const [kodeSubKomponen, setKodeSubKomponen] = useState('A');
  const [namaSubKomponen, setNamaSubKomponen] = useState('Pengadaan Keperluan Operasional & ATK');
  const [kodeAkun, setKodeAkun] = useState('521111');
  const [namaAkun, setNamaAkun] = useState('Belanja Keperluan Perkantoran');
  const [jenisBelanja, setJenisBelanja] = useState<JenisBelanjaType>('52 Belanja Barang');
  const [uraianItem, setUraianItem] = useState('');
  const [volume, setVolume] = useState<number>(1);
  const [satuan, setSatuan] = useState('Paket');
  const [hargaSatuan, setHargaSatuan] = useState<number>(0);
  const [realisasi, setRealisasi] = useState<number>(0);
  const [bidang, setBidang] = useState<BidangType>(
    currentProfile.bidang !== 'Semua Bidang' ? (currentProfile.bidang as BidangType) : 'Pembinaan'
  );
  const [sumberDana, setSumberDana] = useState<'RM' | 'PNBP' | 'PL'>('RM');
  const [statusBlokir, setStatusBlokir] = useState(false);
  const [triwulanTarget, setTriwulanTarget] = useState<'TW I' | 'TW II' | 'TW III' | 'TW IV' | 'Tahunan'>('Tahunan');
  const [catatanSbm, setCatatanSbm] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialItem) {
      setKodeProgram(initialItem.kodeProgram);
      setNamaProgram(initialItem.namaProgram);
      setKodeKegiatan(initialItem.kodeKegiatan);
      setNamaKegiatan(initialItem.namaKegiatan);
      setKodeKro(initialItem.kodeKro);
      setNamaKro(initialItem.namaKro);
      setKodeRo(initialItem.kodeRo);
      setNamaRo(initialItem.namaRo);
      setKodeKomponen(initialItem.kodeKomponen);
      setNamaKomponen(initialItem.namaKomponen);
      setKodeSubKomponen(initialItem.kodeSubKomponen);
      setNamaSubKomponen(initialItem.namaSubKomponen);
      setKodeAkun(initialItem.kodeAkun);
      setNamaAkun(initialItem.namaAkun);
      setJenisBelanja(initialItem.jenisBelanja);
      setUraianItem(initialItem.uraianItem);
      setVolume(initialItem.volume);
      setSatuan(initialItem.satuan);
      setHargaSatuan(initialItem.hargaSatuan);
      setRealisasi(initialItem.realisasi);
      setBidang(initialItem.bidang);
      setSumberDana(initialItem.sumberDana);
      setStatusBlokir(initialItem.statusBlokir);
      setTriwulanTarget(initialItem.triwulanTarget || 'Tahunan');
      setCatatanSbm(initialItem.catatanSbm || '');
      setKeterangan(initialItem.keterangan || '');
    } else {
      // Default reset
      setUraianItem('');
      setVolume(1);
      setSatuan('Paket');
      setHargaSatuan(0);
      setRealisasi(0);
      setCatatanSbm('Sesuai SBM PMK Standar Biaya Masukan Kemenkeu');
      setKeterangan('');
      setError('');
    }
  }, [initialItem, isOpen]);

  const handleProgramChange = (progCode: string) => {
    setKodeProgram(progCode);
    const prog = PROGRAM_OPTIONS.find((p) => p.code === progCode);
    if (prog) setNamaProgram(prog.name);

    const kegList = KEGIATAN_OPTIONS[progCode] || [];
    if (kegList.length > 0) {
      setKodeKegiatan(kegList[0].code);
      setNamaKegiatan(kegList[0].name);
    }
  };

  const handleAkunChange = (akunCode: string) => {
    setKodeAkun(akunCode);
    const preset = AKUN_PRESETS.find((a) => a.code === akunCode);
    if (preset) {
      setNamaAkun(preset.name);
      setJenisBelanja(preset.type);
    }
  };

  const calculatedTotalPagu = (volume || 0) * (hargaSatuan || 0);
  const calculatedSisa = calculatedTotalPagu - (realisasi || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!uraianItem.trim()) {
      setError('Uraian detail rincian belanja kertas kerja wajib diisi.');
      return;
    }
    if (volume <= 0) {
      setError('Volume harus lebih besar dari 0.');
      return;
    }
    if (hargaSatuan < 0) {
      setError('Harga satuan tidak boleh bernilai negatif.');
      return;
    }
    if (realisasi > calculatedTotalPagu) {
      setError('Realisasi anggaran tidak boleh melebihi Total Pagu POK.');
      return;
    }

    if (initialItem) {
      updatePokItem(initialItem.id, {
        kodeProgram,
        namaProgram,
        kodeKegiatan,
        namaKegiatan,
        kodeKro,
        namaKro,
        kodeRo,
        namaRo,
        kodeKomponen,
        namaKomponen,
        kodeSubKomponen,
        namaSubKomponen,
        kodeAkun,
        namaAkun,
        jenisBelanja,
        uraianItem: uraianItem.trim(),
        volume,
        satuan: satuan.trim(),
        hargaSatuan,
        realisasi,
        bidang,
        sumberDana,
        statusBlokir,
        triwulanTarget,
        catatanSbm: catatanSbm.trim(),
        keterangan: keterangan.trim(),
      });
    } else {
      addPokItem({
        kodeProgram,
        namaProgram,
        kodeKegiatan,
        namaKegiatan,
        kodeKro,
        namaKro,
        kodeRo,
        namaRo,
        kodeKomponen,
        namaKomponen,
        kodeSubKomponen,
        namaSubKomponen,
        kodeAkun,
        namaAkun,
        jenisBelanja,
        uraianItem: uraianItem.trim(),
        volume,
        satuan: satuan.trim(),
        hargaSatuan,
        totalPagu: calculatedTotalPagu,
        realisasi,
        sisa: calculatedSisa,
        bidang,
        sumberDana,
        statusBlokir,
        triwulanTarget,
        catatanSbm: catatanSbm.trim(),
        keterangan: keterangan.trim(),
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b-2 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center font-bold text-slate-950 text-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">
                {initialItem ? 'Edit Rincian Kertas Kerja POK' : 'Tambah Rincian Kertas Kerja POK / RKA'}
              </h3>
              <p className="text-xs text-slate-400">
                Petunjuk Operasional Kegiatan Kejaksaan Negeri Tarakan TA 2026
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Program & Kegiatan Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Program DIPA
              </label>
              <select
                value={kodeProgram}
                onChange={(e) => handleProgramChange(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                {PROGRAM_OPTIONS.map((p) => (
                  <option key={p.code} value={p.code}>
                    [{p.code}] {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kegiatan Satker
              </label>
              <select
                value={kodeKegiatan}
                onChange={(e) => {
                  setKodeKegiatan(e.target.value);
                  const keg = (KEGIATAN_OPTIONS[kodeProgram] || []).find((k) => k.code === e.target.value);
                  if (keg) setNamaKegiatan(keg.name);
                }}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                {(KEGIATAN_OPTIONS[kodeProgram] || []).map((k) => (
                  <option key={k.code} value={k.code}>
                    [{k.code}] {k.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kode &amp; Nama KRO / RO
              </label>
              <input
                type="text"
                value={`${kodeRo} - ${namaRo}`}
                onChange={(e) => setNamaRo(e.target.value)}
                placeholder="1066.EAA.001 - Layanan Perkantoran..."
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bidang Penanggung Jawab
              </label>
              <select
                value={bidang}
                onChange={(e) => setBidang(e.target.value as BidangType)}
                disabled={currentProfile.role !== 'bendahara' && currentProfile.role !== 'pimpinan'}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="Pembinaan">Subbagian Pembinaan</option>
                <option value="Intelijen">Seksi Intelijen</option>
                <option value="Tindak Pidana Umum">Seksi Tindak Pidana Umum</option>
                <option value="Tindak Pidana Khusus">Seksi Tindak Pidana Khusus</option>
                <option value="Perdata dan Tata Usaha Negara">Seksi Datun</option>
                <option value="Pengelolaan Barang Bukti &amp; Barang Rampasan">Seksi PB3R</option>
              </select>
            </div>
          </div>

          {/* Akun & Jenis Belanja */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mata Anggaran Kegiatan (MAK / Akun 6-Digit) <span className="text-rose-500">*</span>
              </label>
              <select
                value={kodeAkun}
                onChange={(e) => handleAkunChange(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                {AKUN_PRESETS.map((a) => (
                  <option key={a.code} value={a.code}>
                    [{a.code}] {a.name} ({a.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Klasifikasi Belanja
              </label>
              <input
                type="text"
                value={jenisBelanja}
                readOnly
                className="w-full text-xs bg-slate-100 border border-slate-200 rounded-md px-3 py-2 text-slate-600 font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          {/* Uraian Rincian Belanja (Worksheet Item Description) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Uraian Rincian Kertas Kerja (Item Belanja SAKTI) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              value={uraianItem}
              onChange={(e) => setUraianItem(e.target.value)}
              placeholder="Contoh: Pengadaan Alat Tulis Kantor, Kertas HVS F4/A4, Toner Printer untuk Operasional Kejari Tarakan..."
              className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Volume, Satuan, Harga Satuan SBM & Kalkulasi Otomatis */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-amber-50/60 p-4 rounded-lg border border-amber-200">
            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                Volume <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                step="any"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full text-xs bg-white border border-amber-300 rounded-md px-3 py-2 text-slate-800 font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                Satuan <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
                placeholder="OB / Bulan / Paket / Unit / Org/Keg"
                className="w-full text-xs bg-white border border-amber-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-900 mb-1">
                Harga Satuan (SBM) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={hargaSatuan}
                onChange={(e) => setHargaSatuan(Number(e.target.value))}
                className="w-full text-xs bg-white border border-amber-300 rounded-md px-3 py-2 text-slate-800 font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* Real-time Calculation Panel */}
          <div className="bg-slate-900 text-white p-4 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Total Alokasi Pagu POK:</span>
              <span className="font-mono text-sm font-bold text-amber-400">
                {formatRupiah(calculatedTotalPagu)}
              </span>
              <span className="text-[10px] text-slate-400 block">
                ({volume} {satuan} &times; {formatRupiah(hargaSatuan)})
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Realisasi Anggaran Saat Ini:</span>
              <input
                type="number"
                min={0}
                max={calculatedTotalPagu}
                step={1000}
                value={realisasi}
                onChange={(e) => setRealisasi(Number(e.target.value))}
                className="w-full text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1 text-emerald-400 font-bold font-mono focus:ring-1 focus:ring-emerald-400 focus:outline-hidden"
              />
            </div>

            <div>
              <span className="text-slate-400 block text-[11px]">Sisa Anggaran POK:</span>
              <span
                className={`font-mono text-sm font-bold block ${
                  calculatedSisa < 0 ? 'text-rose-400' : 'text-slate-200'
                }`}
              >
                {formatRupiah(calculatedSisa)}
              </span>
              <span className="text-[10px] text-slate-400">
                {calculatedTotalPagu > 0
                  ? `${((realisasi / calculatedTotalPagu) * 100).toFixed(1)}% Terserap`
                  : '0%'}
              </span>
            </div>
          </div>

          {/* Sumber Dana & Status Blokir */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sumber Dana
              </label>
              <select
                value={sumberDana}
                onChange={(e) => setSumberDana(e.target.value as 'RM' | 'PNBP' | 'PL')}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                <option value="RM">Rupiah Murni (RM)</option>
                <option value="PNBP">Pendapatan Negara Bukan Pajak (PNBP)</option>
                <option value="PL">Pinjaman Luar Negeri (PL)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Triwulan
              </label>
              <select
                value={triwulanTarget}
                onChange={(e) => setTriwulanTarget(e.target.value as any)}
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                <option value="Tahunan">Tahunan (TW I - TW IV)</option>
                <option value="TW I">Triwulan I</option>
                <option value="TW II">Triwulan II</option>
                <option value="TW III">Triwulan III</option>
                <option value="TW IV">Triwulan IV</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Status Blokir POK
              </label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="chk-blokir"
                  checked={statusBlokir}
                  onChange={(e) => setStatusBlokir(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500"
                />
                <label htmlFor="chk-blokir" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Tandai Blokir (*) Automatic Adjustment
                </label>
              </div>
            </div>
          </div>

          {/* Catatan SBM & Keterangan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dasar Acuan SBM Kemenkeu
              </label>
              <input
                type="text"
                value={catatanSbm}
                onChange={(e) => setCatatanSbm(e.target.value)}
                placeholder="PMK No. 49 Tahun 2023 Standar Biaya Masukan..."
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Keterangan / Catatan Pelaksanaan
              </label>
              <input
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Catatan SP2D, nomor kontrak pengadaan, atau progress fisik..."
                className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-sm flex items-center gap-2 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{initialItem ? 'Simpan Perubahan POK' : 'Tambahkan ke Kertas Kerja'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
