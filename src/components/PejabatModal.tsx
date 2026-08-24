import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { PejabatSignaturesConfig, PejabatItem } from '../types';
import { DEFAULT_PEJABAT_SIGNATURES } from '../data/initialData';
import { LOGO_KEJAKSAAN_BASE64 } from '../assets/logoBase64';
import {
  FileSignature,
  Award,
  ShieldCheck,
  Building2,
  MapPin,
  CheckCircle2,
  RotateCcw,
  X,
  UserCheck,
  AlertCircle,
  Sparkles,
  Save,
  Image as ImageIcon,
  Upload,
  Trash2,
  RefreshCw,
  FileImage,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

export const PejabatModal: React.FC = () => {
  const {
    isPejabatModalOpen,
    setIsPejabatModalOpen,
    pejabatSignatures,
    updatePejabatSignatures,
    resetPejabatSignatures,
    canUserEditPejabat,
    currentProfile,
  } = useApp();

  const [kpa, setKpa] = useState<PejabatItem>(pejabatSignatures.kpa);
  const [ppk, setPpk] = useState<PejabatItem>(pejabatSignatures.ppk);
  const [ppspm, setPpspm] = useState<PejabatItem>(pejabatSignatures.ppspm);
  const [bendahara, setBendahara] = useState<PejabatItem>(pejabatSignatures.bendahara);
  const [kotaPenetapan, setKotaPenetapan] = useState(pejabatSignatures.kotaPenetapan || 'Tarakan');
  const [namaSatker, setNamaSatker] = useState(pejabatSignatures.namaSatker || 'Kejaksaan Negeri Tarakan');
  const [kodeSatker, setKodeSatker] = useState(pejabatSignatures.kodeSatker || '007758');
  const [kejatiInduk, setKejatiInduk] = useState(pejabatSignatures.kejatiInduk || 'Kejaksaan Tinggi Kalimantan Utara');
  const [alamatKop, setAlamatKop] = useState(pejabatSignatures.alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113');
  const [websiteKop, setWebsiteKop] = useState(pejabatSignatures.websiteKop || 'Website: kejari-tarakan.go.id');
  const [emailKop, setEmailKop] = useState(pejabatSignatures.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id');
  const [logoKop, setLogoKop] = useState<string>(pejabatSignatures.logoKop || LOGO_KEJAKSAAN_BASE64 || '');

  const [activeTab, setActiveTab] = useState<'kpa' | 'ppk' | 'ppspm' | 'bendahara' | 'satker' | 'logo'>('kpa');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileSize, setUploadedFileSize] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync state if modal reopens
  React.useEffect(() => {
    setKpa(pejabatSignatures.kpa);
    setPpk(pejabatSignatures.ppk);
    setPpspm(pejabatSignatures.ppspm);
    setBendahara(pejabatSignatures.bendahara);
    setKotaPenetapan(pejabatSignatures.kotaPenetapan || 'Tarakan');
    setNamaSatker(pejabatSignatures.namaSatker || 'Kejaksaan Negeri Tarakan');
    setKodeSatker(pejabatSignatures.kodeSatker || '007758');
    setKejatiInduk(pejabatSignatures.kejatiInduk || 'Kejaksaan Tinggi Kalimantan Utara');
    setAlamatKop(pejabatSignatures.alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113');
    setWebsiteKop(pejabatSignatures.websiteKop || 'Website: kejari-tarakan.go.id');
    setEmailKop(pejabatSignatures.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id');
    setLogoKop(pejabatSignatures.logoKop || LOGO_KEJAKSAAN_BASE64 || '');
  }, [pejabatSignatures, isPejabatModalOpen]);

  if (!isPejabatModalOpen) return null;

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showNotification('error', 'Format file tidak didukung. Harap pilih file gambar (PNG, JPG, WebP, atau SVG).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotification('error', 'Ukuran gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        // Optimize resolution with canvas
        const img = new Image();
        img.onload = () => {
          const maxDim = 500;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              const compressed = canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.95);
              setLogoKop(compressed);
            } else {
              setLogoKop(result);
            }
          } else {
            setLogoKop(result);
          }
          setUploadedFileName(file.name);
          setUploadedFileSize((file.size / 1024).toFixed(1) + ' KB');
          showNotification('success', `Logo "${file.name}" berhasil dimuat. Klik "Simpan Perubahan Pejabat" untuk menerapkan.`);
        };
        img.onerror = () => {
          setLogoKop(result);
          setUploadedFileName(file.name);
          showNotification('success', `Logo "${file.name}" berhasil dimuat.`);
        };
        img.src = result;
      }
    };
    reader.onerror = () => {
      showNotification('error', 'Gagal membaca file gambar.');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleResetToDefaultLogo = () => {
    setLogoKop(LOGO_KEJAKSAAN_BASE64);
    setUploadedFileName('logo_resmi_kejaksaan.png (Standar)');
    setUploadedFileSize('Bawaan Sistem');
    showNotification('success', 'Logo kop surat diatur kembali ke Logo Resmi Kejaksaan RI.');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!canUserEditPejabat) {
      showNotification('error', 'Otorisasi ditolak. Anda tidak memiliki izin untuk mengubah pejabat.');
      return;
    }

    const res = updatePejabatSignatures({
      kpa,
      ppk,
      ppspm,
      bendahara,
      kotaPenetapan: kotaPenetapan.trim(),
      namaSatker: namaSatker.trim(),
      kodeSatker: kodeSatker.trim(),
      kejatiInduk: kejatiInduk.trim(),
      alamatKop: alamatKop.trim(),
      websiteKop: websiteKop.trim(),
      emailKop: emailKop.trim(),
      logoKop: logoKop || LOGO_KEJAKSAAN_BASE64,
    });

    if (res.success) {
      showNotification('success', res.message);
      setTimeout(() => {
        setIsPejabatModalOpen(false);
      }, 900);
    } else {
      showNotification('error', res.message);
    }
  };

  const handleReset = () => {
    if (confirm('Kembalikan konfigurasi pejabat dan kop surat ke data standar bawaan Kejaksaan Negeri Tarakan?')) {
      resetPejabatSignatures();
      setKpa(DEFAULT_PEJABAT_SIGNATURES.kpa);
      setPpk(DEFAULT_PEJABAT_SIGNATURES.ppk);
      setPpspm(DEFAULT_PEJABAT_SIGNATURES.ppspm);
      setBendahara(DEFAULT_PEJABAT_SIGNATURES.bendahara);
      setKotaPenetapan(DEFAULT_PEJABAT_SIGNATURES.kotaPenetapan);
      setNamaSatker(DEFAULT_PEJABAT_SIGNATURES.namaSatker);
      setKodeSatker(DEFAULT_PEJABAT_SIGNATURES.kodeSatker);
      setKejatiInduk(DEFAULT_PEJABAT_SIGNATURES.kejatiInduk);
      setAlamatKop(DEFAULT_PEJABAT_SIGNATURES.alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113');
      setWebsiteKop(DEFAULT_PEJABAT_SIGNATURES.websiteKop || 'Website: kejari-tarakan.go.id');
      setEmailKop(DEFAULT_PEJABAT_SIGNATURES.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id');
      setLogoKop(DEFAULT_PEJABAT_SIGNATURES.logoKop || LOGO_KEJAKSAAN_BASE64);
      setUploadedFileName('');
      setUploadedFileSize('');
      showNotification('success', 'Data pejabat penandatangan dan logo kop surat berhasil direset ke standar.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/80 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-slate-200 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-indigo-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
              <FileSignature className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white uppercase tracking-tight">
                  Kelola Pejabat Penandatangan Resmi
                </h3>
                <span className="px-2 py-0.5 rounded bg-indigo-400/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-bold">
                  Dokumen Resmi DIPA &amp; POK
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Pengaturan nama, pangkat, NIP, dan jabatan pejabat penandatangan lembar cetak resmi &amp; ekspor PDF
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsPejabatModalOpen(false)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div
            className={`px-6 py-2.5 text-xs font-semibold flex items-center justify-between border-b ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
              <span>{notification.message}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-slate-500 hover:text-slate-800">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('kpa')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 ${
              activeTab === 'kpa'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            1. KPA / Kajari
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ppk')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 ${
              activeTab === 'ppk'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            2. PPK (Komitmen)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ppspm')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 ${
              activeTab === 'ppspm'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            3. PPSPM
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bendahara')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 ${
              activeTab === 'bendahara'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            4. Bendahara Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('satker')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 ${
              activeTab === 'satker'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            5. Profil Satker &amp; Kop
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('logo')}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-lg transition border-t-2 flex items-center gap-1.5 ${
              activeTab === 'logo'
                ? 'bg-white text-indigo-900 border-indigo-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>6. Upload Logo Kop Surat</span>
            <span className="ml-1 px-1.5 py-0.5 text-[9px] rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-300">
              Upload
            </span>
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* TAB 1: KPA */}
          {activeTab === 'kpa' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 flex items-start gap-3">
                <Award className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-indigo-950">Kuasa Pengguna Anggaran (KPA) / Kepala Kejaksaan Negeri</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Pejabat penandatangan tertinggi yang bertindak atas nama KPA untuk mengesahkan laporan realisasi DIPA &amp; pertanggungjawaban anggaran.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap &amp; Gelar KPA <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kpa.nama}
                    onChange={(e) => setKpa({ ...kpa, nama: e.target.value })}
                    placeholder="ADHYAKSA UTAMA, S.H., M.H."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan Resmi
                  </label>
                  <input
                    type="text"
                    value={kpa.jabatan}
                    onChange={(e) => setKpa({ ...kpa, jabatan: e.target.value })}
                    placeholder="Kepala Kejaksaan Negeri Tarakan"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pangkat / Golongan Ruang
                  </label>
                  <input
                    type="text"
                    value={kpa.pangkatGolongan}
                    onChange={(e) => setKpa({ ...kpa, pangkatGolongan: e.target.value })}
                    placeholder="Jaksa Utama Pratama (IV/b)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nomor Induk Pegawai (NIP) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kpa.nip}
                    onChange={(e) => setKpa({ ...kpa, nip: e.target.value })}
                    placeholder="19740612 199903 1 002"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PPK */}
          {activeTab === 'ppk' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-indigo-950">Pejabat Pembuat Komitmen (PPK)</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Pejabat yang berwenang mengambil keputusan yang mengakibatkan pengeluaran atas beban anggaran DIPA / POK.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap &amp; Gelar PPK <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ppk.nama}
                    onChange={(e) => setPpk({ ...ppk, nama: e.target.value })}
                    placeholder="ANDI M. FAISAL, S.H."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan Resmi
                  </label>
                  <input
                    type="text"
                    value={ppk.jabatan}
                    onChange={(e) => setPpk({ ...ppk, jabatan: e.target.value })}
                    placeholder="Pejabat Pembuat Komitmen (PPK)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pangkat / Golongan Ruang
                  </label>
                  <input
                    type="text"
                    value={ppk.pangkatGolongan}
                    onChange={(e) => setPpk({ ...ppk, pangkatGolongan: e.target.value })}
                    placeholder="Jaksa Muda / Penata Tk. I (III/d)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    NIP PPK <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ppk.nip}
                    onChange={(e) => setPpk({ ...ppk, nip: e.target.value })}
                    placeholder="19850910 200912 1 002"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PPSPM */}
          {activeTab === 'ppspm' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 flex items-start gap-3">
                <Award className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-indigo-950">Pejabat Penandatangan Surat Perintah Membayar (PPSPM)</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Pejabat yang bertugas menguji kebenaran tagihan dan menandatangani SPM ke KPPN.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap &amp; Gelar PPSPM <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ppspm.nama}
                    onChange={(e) => setPpspm({ ...ppspm, nama: e.target.value })}
                    placeholder="DEWI LESTARI, S.H."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan Resmi
                  </label>
                  <input
                    type="text"
                    value={ppspm.jabatan}
                    onChange={(e) => setPpspm({ ...ppspm, jabatan: e.target.value })}
                    placeholder="Pejabat Penandatangan SPM (PPSPM)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pangkat / Golongan Ruang
                  </label>
                  <input
                    type="text"
                    value={ppspm.pangkatGolongan}
                    onChange={(e) => setPpspm({ ...ppspm, pangkatGolongan: e.target.value })}
                    placeholder="Penata (III/c)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    NIP PPSPM <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ppspm.nip}
                    onChange={(e) => setPpspm({ ...ppspm, nip: e.target.value })}
                    placeholder="19920708 201502 2 003"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Bendahara Pengeluaran */}
          {activeTab === 'bendahara' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 flex items-start gap-3">
                <Award className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-indigo-950">Bendahara Pengeluaran</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Pejabat pengelola kas dan penatausahaan belanja DIPA serta pembukuan realisasi keuangan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap &amp; Gelar Bendahara <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={bendahara.nama}
                    onChange={(e) => setBendahara({ ...bendahara, nama: e.target.value })}
                    placeholder="Adiama Septiara, S.Kom"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan Resmi
                  </label>
                  <input
                    type="text"
                    value={bendahara.jabatan}
                    onChange={(e) => setBendahara({ ...bendahara, jabatan: e.target.value })}
                    placeholder="Bendahara Pengeluaran"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pangkat / Golongan Ruang
                  </label>
                  <input
                    type="text"
                    value={bendahara.pangkatGolongan}
                    onChange={(e) => setBendahara({ ...bendahara, pangkatGolongan: e.target.value })}
                    placeholder="Penata Muda Tk. I (III/b)"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    NIP Bendahara <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={bendahara.nip}
                    onChange={(e) => setBendahara({ ...bendahara, nip: e.target.value })}
                    placeholder="19880415 201203 2 004"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Satker & Domisili */}
          {activeTab === 'satker' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-3.5 flex items-start gap-3">
                <Building2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-indigo-950">Informasi Satuan Kerja &amp; Kop Surat Resmi</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Data nama satuan kerja, kode satker, alamat, website, email, dan kota penetapan untuk kop dan titimangsa dokumen cetak.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kota Penetapan Dokumen (Titimangsa) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kotaPenetapan}
                    onChange={(e) => setKotaPenetapan(e.target.value)}
                    placeholder="Tarakan"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kode Satuan Kerja (DIPA) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kodeSatker}
                    onChange={(e) => setKodeSatker(e.target.value)}
                    placeholder="007758"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Satuan Kerja
                  </label>
                  <input
                    type="text"
                    value={namaSatker}
                    onChange={(e) => setNamaSatker(e.target.value)}
                    placeholder="Kejaksaan Negeri Tarakan"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kejaksaan Tinggi Induk
                  </label>
                  <input
                    type="text"
                    value={kejatiInduk}
                    onChange={(e) => setKejatiInduk(e.target.value)}
                    placeholder="Kejaksaan Tinggi Kalimantan Utara"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Alamat Lengkap Kop Surat
                  </label>
                  <input
                    type="text"
                    value={alamatKop}
                    onChange={(e) => setAlamatKop(e.target.value)}
                    placeholder="Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Laman / Website Kop Surat
                  </label>
                  <input
                    type="text"
                    value={websiteKop}
                    onChange={(e) => setWebsiteKop(e.target.value)}
                    placeholder="Website: kejari-tarakan.go.id"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pos-el / Email Kop Surat
                  </label>
                  <input
                    type="text"
                    value={emailKop}
                    onChange={(e) => setEmailKop(e.target.value)}
                    placeholder="Email :kejari.tarakan@kejaksaan.go.id"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 bg-amber-50 border border-amber-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-xs text-amber-900">
                    <ImageIcon className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Ingin mengganti atau mengunggah gambar logo instansi pada Kop Surat?</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('logo')}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Upload Logo Kop Surat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Upload Logo Kop Surat */}
          {activeTab === 'logo' && (
            <div className="space-y-4">
              <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-3.5 flex items-start gap-3">
                <ImageIcon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-950">Sub Menu: Upload &amp; Pengaturan Gambar Logo Kop Surat</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Unggah gambar logo instansi baru atau gunakan logo resmi Kejaksaan RI. Gambar logo ini otomatis digunakan pada kop surat Cetak Laporan, Kertas Kerja POK, Lembar SPJ, serta dokumen ekspor PDF resmi.
                  </p>
                </div>
              </div>

              {/* Upload Dropzone & Controls Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                {/* Left Side: Upload Area & Action Presets (7 cols) */}
                <div className="lg:col-span-7 space-y-3.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleImageFile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
                      isDragging
                        ? 'border-amber-500 bg-amber-50/80 scale-[1.01]'
                        : 'border-slate-300 hover:border-indigo-500 bg-slate-50/60 hover:bg-indigo-50/30'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800 text-xs sm:text-sm">
                        Tarik &amp; Lepas file gambar logo di sini, atau <span className="text-indigo-600 underline">Pilih Berkas</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Mendukung format PNG Transparan, JPG/JPEG, WebP, SVG (Maks. 5 MB)
                      </p>
                    </div>
                  </div>

                  {/* Preset Action Buttons */}
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block">
                      Pilihan Logo Standar &amp; Kontrol:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetToDefaultLogo}
                        className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
                          logoKop === LOGO_KEJAKSAAN_BASE64
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-400'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Gunakan Logo Resmi Kejaksaan RI</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <FileImage className="w-3.5 h-3.5" />
                        <span>Unggah Logo Lain</span>
                      </button>

                      {logoKop && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoKop('');
                            setUploadedFileName('');
                            setUploadedFileSize('');
                            showNotification('success', 'Logo kustom dihapus.');
                          }}
                          className="px-2.5 py-1.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1 transition cursor-pointer ml-auto"
                          title="Hapus Logo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus Logo</span>
                        </button>
                      )}
                    </div>

                    {uploadedFileName && (
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded">
                        <span className="truncate font-medium flex items-center gap-1">
                          <FileImage className="w-3.5 h-3.5 text-slate-400" />
                          {uploadedFileName}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-2">{uploadedFileSize}</span>
                      </div>
                    )}
                  </div>

                  {/* Specification Advice */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Petunjuk Logo Kop Surat Berkualitas Tinggi:</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[10.5px]">
                      <li>Disarankan menggunakan gambar rasio <strong>1:1 (persegi)</strong> dengan latar belakang transparan (PNG).</li>
                      <li>Ukuran resolusi ideal antara <strong>300x300 piksel s/d 800x800 piksel</strong> untuk ketajaman cetak optimal.</li>
                      <li>Perubahan logo akan langsung diterapkan pada Pratinjau Kop di bawah dan disimpan ke penyimpanan sistem saat Anda menekan tombol simpan.</li>
                    </ul>
                  </div>
                </div>

                {/* Right Side: Real-time Kop Surat Preview (5 cols) */}
                <div className="lg:col-span-5 flex flex-col">
                  <div className="border border-slate-200 rounded-xl bg-white p-3.5 shadow-xs flex-1 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        Pratinjau Hasil Kop Surat:
                      </span>
                      <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        Siap Cetak
                      </span>
                    </div>

                    {/* Simulated Kop Sheet */}
                    <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-inner text-slate-900">
                      <div className="pb-2.5 border-b-2 border-double border-slate-900 flex items-center gap-2.5">
                        {/* Rendered Logo */}
                        <div className="w-12 h-12 flex items-center justify-center shrink-0 border border-slate-100 rounded bg-slate-50/50 p-1">
                          {logoKop ? (
                            <img
                              src={logoKop}
                              alt="Logo Kop Surat"
                              className="max-h-11 max-w-11 object-contain drop-shadow-xs"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="text-[9px] text-slate-400 text-center font-bold">Tanpa Logo</span>
                          )}
                        </div>

                        {/* Kop Text */}
                        <div className="flex-1 text-center leading-tight">
                          <div className="text-[9px] font-bold tracking-wider uppercase text-slate-900">
                            KEJAKSAAN REPUBLIK INDONESIA
                          </div>
                          <div className="text-[8.5px] font-bold uppercase text-slate-800">
                            {kejatiInduk || 'KEJAKSAAN TINGGI KALIMANTAN UTARA'}
                          </div>
                          <div className="text-[10px] font-extrabold uppercase text-slate-950">
                            {namaSatker || 'KEJAKSAAN NEGERI TARAKAN'}
                          </div>
                          <div className="text-[7.5px] text-slate-600 mt-0.5 truncate max-w-[220px] mx-auto">
                            {alamatKop || 'Jl.P.Kalimantan, No.07 Kota Tarakan'}
                          </div>
                          <div className="text-[7px] text-slate-500">
                            {websiteKop || 'kejari-tarakan.go.id'} &bull; Kode: {kodeSatker || '007758'}
                          </div>
                        </div>
                      </div>

                      <div className="text-center py-2">
                        <span className="text-[8.5px] font-bold uppercase text-slate-800 underline">
                          LAPORAN REALISASI ANGGARAN DIPA T.A. 2026
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 text-center bg-slate-50 p-2 rounded border border-slate-100">
                      Logo ini akan tampil di seluruh dokumen cetak laporan resmi.
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Live Preview Box */}
          <div className="mt-6 border border-slate-200 rounded-xl p-4 bg-slate-50/80 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Pratinjau Format Dokumen Resmi (Kop &amp; Tanda Tangan):
            </span>

            {/* Kop Preview inside Live Preview */}
            <div className="bg-white p-3 sm:p-4 rounded-lg border border-slate-200 space-y-3">
              <div className="pb-3 border-b-2 border-double border-slate-900 flex items-center justify-between">
                <div className="w-14 h-14 flex items-center justify-center shrink-0">
                  {logoKop ? (
                    <img
                      src={logoKop}
                      alt="Logo Kejaksaan RI"
                      className="w-13 h-13 object-contain drop-shadow-xs"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded border border-dashed border-slate-300 flex items-center justify-center text-[9px] text-slate-400">
                      Logo
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center px-2">
                  <div className="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-slate-900">
                    KEJAKSAAN REPUBLIK INDONESIA
                  </div>
                  <div className="text-[9.5px] sm:text-[11px] font-bold uppercase text-slate-900">
                    {kejatiInduk || 'KEJAKSAAN TINGGI KALIMANTAN UTARA'}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold uppercase text-slate-950">
                    {namaSatker || 'KEJAKSAAN NEGERI TARAKAN'}
                  </div>
                  <div className="text-[9px] text-slate-600 mt-0.5">
                    {alamatKop || 'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan'}
                  </div>
                  <div className="text-[8.5px] text-slate-500">
                    {websiteKop || 'Website: kejari-tarakan.go.id'} &bull; {emailKop || 'Email :kejari.tarakan@kejaksaan.go.id'} &bull; Kode: {kodeSatker || '007758'}
                  </div>
                </div>

                <div className="w-14 h-14 shrink-0 hidden sm:block opacity-0" aria-hidden="true" />
              </div>

              {/* Signatures Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center pt-2">
                {/* Kolom KPA */}
                <div className="p-3 border-r border-slate-100 flex flex-col justify-between h-36">
                  <div>
                    <p className="text-[11px] text-slate-500">Mengetahui / Mengesahkan,</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5 whitespace-pre-line">{kpa.jabatan || 'Kepala Kejaksaan Negeri'}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 underline text-xs">{kpa.nama}</p>
                    <p className="text-[10px] text-slate-600">{kpa.pangkatGolongan}</p>
                    <p className="text-[10px] text-slate-500 font-mono">NIP. {kpa.nip}</p>
                  </div>
                </div>

                {/* Kolom Bendahara / PPK */}
                <div className="p-3 flex flex-col justify-between h-36">
                  <div>
                    <p className="text-[11px] text-slate-500">{kotaPenetapan}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p className="font-bold text-slate-800 text-xs mt-0.5">{bendahara.jabatan || 'Bendahara Pengeluaran'}</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 underline text-xs">{bendahara.nama}</p>
                    <p className="text-[10px] text-slate-600">{bendahara.pangkatGolongan}</p>
                    <p className="text-[10px] text-slate-500 font-mono">NIP. {bendahara.nip}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Standar</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPejabatModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Pejabat</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
