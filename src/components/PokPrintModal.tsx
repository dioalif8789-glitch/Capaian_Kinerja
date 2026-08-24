import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { PokItemKertasKerja } from '../types';
import { X, Printer, Download, FileSpreadsheet, CheckCircle, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { printElement } from '../utils/printHelper';
import { LOGO_KEJAKSAAN_BASE64 } from '../assets/logoBase64';

interface PokPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: PokItemKertasKerja[];
}

export const PokPrintModal: React.FC<PokPrintModalProps> = ({ isOpen, onClose, items }) => {
  const { pokSummary, pejabatSignatures } = useApp();
  const printRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  if (!isOpen) return null;

  const handlePrint = async () => {
    if (isPrinting) return;
    setIsPrinting(true);
    try {
      await printElement(printRef.current, {
        title: 'Kertas Kerja POK / RKA DIPA Kejaksaan Negeri Tarakan TA 2026',
        landscape: true,
      });
    } catch (err) {
      console.error('Print POK error:', err);
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'No',
      'Kode Program',
      'Nama Program',
      'Kode Kegiatan',
      'Nama Kegiatan',
      'Kode KRO',
      'Nama KRO',
      'Kode RO',
      'Nama RO',
      'Kode Komponen',
      'Nama Komponen',
      'Kode Sub Komponen',
      'Nama Sub Komponen',
      'Kode Akun',
      'Nama Akun',
      'Jenis Belanja',
      'Uraian Rincian Belanja',
      'Volume',
      'Satuan',
      'Harga Satuan',
      'Total Pagu POK',
      'Realisasi',
      'Sisa',
      '% Realisasi',
      'Bidang',
      'Sumber Dana',
      'Status Blokir',
      'Catatan SBM',
      'Keterangan',
    ];

    const rows = items.map((item, idx) => {
      const persen = item.totalPagu > 0 ? ((item.realisasi / item.totalPagu) * 100).toFixed(2) : '0';
      return [
        idx + 1,
        `"${item.kodeProgram}"`,
        `"${item.namaProgram}"`,
        `"${item.kodeKegiatan}"`,
        `"${item.namaKegiatan}"`,
        `"${item.kodeKro}"`,
        `"${item.namaKro}"`,
        `"${item.kodeRo}"`,
        `"${item.namaRo}"`,
        `"${item.kodeKomponen}"`,
        `"${item.namaKomponen}"`,
        `"${item.kodeSubKomponen}"`,
        `"${item.namaSubKomponen}"`,
        `"${item.kodeAkun}"`,
        `"${item.namaAkun}"`,
        `"${item.jenisBelanja}"`,
        `"${item.uraianItem.replace(/"/g, '""')}"`,
        item.volume,
        `"${item.satuan}"`,
        item.hargaSatuan,
        item.totalPagu,
        item.realisasi,
        item.sisa,
        persen,
        `"${item.bidang}"`,
        `"${item.sumberDana}"`,
        item.statusBlokir ? 'TERBLOKIR (*)' : 'BUKA',
        `"${(item.catatanSbm || '').replace(/"/g, '""')}"`,
        `"${(item.keterangan || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `POK_Kertas_Kerja_Kejari_Tarakan_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-5xl my-4 overflow-hidden print:shadow-none print:border-none print:w-full print:max-w-none print:my-0">
        
        {/* Top Control Bar (Hidden on print) */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between print:hidden border-b-2 border-amber-500">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm text-white">
              Cetak Dokumen Resmi POK &amp; Kertas Kerja Kejari Tarakan
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Unduh CSV / SAKTI</span>
            </button>
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 px-4 py-1.5 rounded-lg text-xs font-bold transition shadow cursor-pointer"
            >
              <Printer className={`w-4 h-4 ${isPrinting ? 'animate-pulse' : ''}`} />
              <span>{isPrinting ? 'Menyiapkan...' : 'Cetak / Simpan PDF'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition cursor-pointer ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div ref={printRef} className="p-6 sm:p-10 text-slate-900 bg-white space-y-6 print:p-0">
          
          {/* Formal Header Kop Surat */}
          <div className="border-b-4 border-double border-slate-900 pb-4 flex items-center justify-between">
            {/* Logo Kejaksaan RI */}
            <div className="w-18 h-18 flex items-center justify-center shrink-0">
              <img
                src={pejabatSignatures.logoKop || LOGO_KEJAKSAAN_BASE64 || "/logo_kejaksaan.png"}
                alt="Logo Kejaksaan RI"
                className="w-16 h-16 object-contain drop-shadow-xs"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Kop Details */}
            <div className="flex-1 text-center px-3 space-y-0.5">
              <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-slate-900">
                KEJAKSAAN REPUBLIK INDONESIA
              </h2>
              <h3 className="text-xs sm:text-xs font-bold uppercase tracking-wider text-slate-800">
                {pejabatSignatures.kejatiInduk || 'KEJAKSAAN TINGGI KALIMANTAN UTARA'} &bull; {pejabatSignatures.namaSatker || 'KEJAKSAAN NEGERI TARAKAN'}
              </h3>
              <p className="text-[11px] text-slate-600 font-medium">
                {pejabatSignatures.alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113'}
              </p>
              <p className="text-[10px] text-slate-500">
                {pejabatSignatures.websiteKop || 'Website: kejari-tarakan.go.id'} &bull; {pejabatSignatures.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id'} &bull; Kode Satker: {pejabatSignatures.kodeSatker || '007758'}
              </p>
              <div className="pt-1.5">
                <span className="inline-block bg-slate-900 text-white font-mono font-bold text-[11px] px-3 py-0.5 uppercase tracking-wider rounded-xs">
                  PETUNJUK OPERASIONAL KEGIATAN (POK) &amp; RINCIAN KERTAS KERJA TA 2026
                </span>
              </div>
            </div>

            {/* Symmetrical Spacer */}
            <div className="w-18 h-18 shrink-0 hidden sm:block opacity-0" aria-hidden="true" />
          </div>

          {/* Satker Information Identification */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-3.5 rounded border border-slate-200">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Kementerian/Lembaga:</span>
              <strong className="text-slate-800">[005] KEJAKSAAN AGUNG RI</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Kode &amp; Nama Satker:</span>
              <strong className="text-slate-800">[{pejabatSignatures.kodeSatker || '007758'}] {pejabatSignatures.namaSatker || 'KEJARI TARAKAN'}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Nomor SP DIPA:</span>
              <strong className="text-slate-800 font-mono">DIPA-005.01.2.{pejabatSignatures.kodeSatker || '007758'}/2026</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Tanggal Cetak:</span>
              <strong className="text-slate-800">{new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</strong>
            </div>
          </div>

          {/* Summary Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-amber-50/70 p-3.5 rounded border border-amber-200">
            <div>
              <span className="text-slate-600 block text-[10px] font-semibold">TOTAL PAGU POK</span>
              <strong className="text-slate-900 font-mono text-sm">{formatRupiah(pokSummary.totalPagu)}</strong>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] font-semibold">REALISASI ANGGARAN</span>
              <strong className="text-emerald-700 font-mono text-sm">{formatRupiah(pokSummary.totalRealisasi)}</strong>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] font-semibold">SISA ANGGARAN</span>
              <strong className="text-slate-800 font-mono text-sm">{formatRupiah(pokSummary.totalSisa)}</strong>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] font-semibold">PERSENTASE PENYERAPAN</span>
              <strong className="text-amber-800 font-mono text-sm">{pokSummary.persenRealisasi.toFixed(2)}%</strong>
            </div>
          </div>

          {/* Detailed Worksheet Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-[11px]">
                  <th className="border border-slate-300 px-2 py-2 text-center w-8">No</th>
                  <th className="border border-slate-300 px-2 py-2">Kode Akun &amp; Uraian Rincian Belanja</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Vol</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Sat</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Harga Satuan (Rp)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Jumlah Pagu (Rp)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Realisasi (Rp)</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Sisa (Rp)</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">%</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Bidang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[11px]">
                {items.map((item, idx) => {
                  const persen = item.totalPagu > 0 ? (item.realisasi / item.totalPagu) * 100 : 0;
                  return (
                    <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{idx + 1}</td>
                      <td className="border border-slate-300 px-2 py-1.5">
                        <div className="font-bold text-slate-900 font-mono text-[10px]">
                          [{item.kodeAkun}] {item.namaAkun}
                        </div>
                        <div className="text-slate-700 mt-0.5">{item.uraianItem}</div>
                        <div className="text-[9px] text-slate-500 italic mt-0.5">
                          {item.kodeRo} &bull; {item.namaSubKomponen}
                        </div>
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-semibold">
                        {item.volume}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center text-slate-600">
                        {item.satuan}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono">
                        {formatRupiah(item.hargaSatuan)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono font-bold text-slate-900">
                        {formatRupiah(item.totalPagu)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono text-emerald-700 font-semibold">
                        {formatRupiah(item.realisasi)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono text-slate-700">
                        {formatRupiah(item.sisa)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold">
                        <span className={persen >= 80 ? 'text-emerald-700' : persen >= 50 ? 'text-amber-700' : 'text-rose-700'}>
                          {persen.toFixed(1)}%
                        </span>
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold text-[10px] text-slate-700">
                        {item.bidang.replace('Pengelolaan Barang Bukti & Barang Rampasan', 'PB3R')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-200 text-slate-900 font-bold border-t-2 border-slate-400 text-xs">
                  <td colSpan={5} className="border border-slate-300 px-3 py-2 text-right uppercase">
                    TOTAL KESELURUHAN POK &amp; KERTAS KERJA:
                  </td>
                  <td className="border border-slate-300 px-2 py-2 text-right font-mono text-slate-950">
                    {formatRupiah(pokSummary.totalPagu)}
                  </td>
                  <td className="border border-slate-300 px-2 py-2 text-right font-mono text-emerald-800">
                    {formatRupiah(pokSummary.totalRealisasi)}
                  </td>
                  <td className="border border-slate-300 px-2 py-2 text-right font-mono text-slate-900">
                    {formatRupiah(pokSummary.totalSisa)}
                  </td>
                  <td className="border border-slate-300 px-2 py-2 text-center font-mono text-amber-900">
                    {pokSummary.persenRealisasi.toFixed(1)}%
                  </td>
                  <td className="border border-slate-300 px-2 py-2"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Official Signatures Verification */}
          <div className="grid grid-cols-3 gap-6 pt-6 text-center text-xs text-slate-800">
            <div>
              <p className="text-slate-500">Mengetahui / Mengesahkan,</p>
              <p className="font-bold text-slate-900 uppercase">Kepala Kejaksaan Negeri Tarakan</p>
              <p className="text-[11px] text-slate-600 italic">selaku</p>
              <p className="font-bold text-slate-900 uppercase text-[11px] mb-12">Kuasa Pengguna Anggaran</p>
              <p className="font-bold underline text-slate-900 uppercase">{pejabatSignatures.kpa.nama}</p>
              <p className="text-[11px] text-slate-600">{pejabatSignatures.kpa.pangkatGolongan} / NIP. {pejabatSignatures.kpa.nip}</p>
            </div>

            <div>
              <p className="text-slate-500">Menyetujui,</p>
              <p className="font-bold text-slate-900 uppercase">Pejabat Pembuat Komitmen (PPK)</p>
              <p className="text-[11px] text-slate-600 mb-16">{pejabatSignatures.ppk.jabatan || 'Kejaksaan Negeri Tarakan'}</p>
              <p className="font-bold underline text-slate-900 uppercase">{pejabatSignatures.ppk.nama}</p>
              <p className="text-[11px] text-slate-600">{pejabatSignatures.ppk.pangkatGolongan} / NIP. {pejabatSignatures.ppk.nip}</p>
            </div>

            <div>
              <p className="text-slate-500">{pejabatSignatures.kotaPenetapan || 'Tarakan'}, {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p>
              <p className="font-bold text-slate-900 uppercase">Bendahara Pengeluaran</p>
              <p className="text-[11px] text-slate-600 mb-16">{pejabatSignatures.bendahara.jabatan || 'Kejaksaan Negeri Tarakan'}</p>
              <p className="font-bold underline text-slate-900 uppercase">{pejabatSignatures.bendahara.nama}</p>
              <p className="text-[11px] text-slate-600">{pejabatSignatures.bendahara.pangkatGolongan} / NIP. {pejabatSignatures.bendahara.nip}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 text-[10px] text-slate-400 flex items-center justify-between">
            <span>SIMK-DIPA Kejari Tarakan &bull; Dicetak secara elektronik sesuai SAKTI Kemenkeu</span>
            <span>Dokumen Sah Pengelolaan Anggaran Negara RI</span>
          </div>

        </div>

      </div>
    </div>
  );
};
