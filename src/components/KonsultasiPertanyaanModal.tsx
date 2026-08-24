import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BIDANG_LIST } from '../data/initialData';
import { KategoriPertanyaan, ConsultationQuestion, BidangType } from '../types';
import {
  HelpCircle,
  MessageSquare,
  Send,
  Phone,
  MessageCircle,
  Copy,
  Check,
  Search,
  Filter,
  Trash2,
  Clock,
  User,
  Building2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Sparkles,
  Info,
  X,
  CornerDownRight,
  Reply,
  PhoneCall,
  Edit3,
  Save,
  RotateCcw,
  Settings,
} from 'lucide-react';

const KATEGORI_OPTIONS: KategoriPertanyaan[] = [
  'Realisasi Anggaran',
  'POK / RKA Kertas Kerja',
  'Revisi Pagu & Pergeseran',
  'SPJ & Pembayaran',
  'IKPA & Capaian Output',
  'Akun / Hak Akses',
  'Lainnya',
];

export const KonsultasiPertanyaanModal: React.FC = () => {
  const {
    isKonsultasiModalOpen,
    setIsKonsultasiModalOpen,
    questionsList,
    faqList,
    adminWaContact,
    updateAdminWaContact,
    resetAdminWaContact,
    addQuestion,
    answerQuestion,
    deleteQuestion,
    currentProfile,
    isGuest,
    pejabatSignatures,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'form' | 'list' | 'faq' | 'edit_contact'>('form');
  
  // Form State
  const [namaPenanya, setNamaPenanya] = useState(isGuest ? '' : currentProfile.name);
  const [nipOrKontak, setNipOrKontak] = useState(isGuest ? '' : currentProfile.nip || '');
  const [jabatan, setJabatan] = useState(isGuest ? 'Umum / Staf' : currentProfile.jabatan);
  const [bidang, setBidang] = useState<BidangType | 'Semua Bidang' | 'Umum / Eksternal'>(
    isGuest ? 'Umum / Eksternal' : currentProfile.bidang
  );
  const [kategori, setKategori] = useState<KategoriPertanyaan>('Realisasi Anggaran');
  const [judul, setJudul] = useState('');
  const [pertanyaan, setPertanyaan] = useState('');
  const [urgensi, setUrgensi] = useState<'Biasa' | 'Penting' | 'Mendesak'>('Biasa');

  // Answer state for Superadmin / Bendahara
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [tanggapanText, setTanggapanText] = useState('');

  // Search & Filter in list
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedKategoriFilter, setSelectedKategoriFilter] = useState<string>('Semua');

  // Toast feedback
  const [copiedPhoneToast, setCopiedPhoneToast] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [adminContactSaveSuccess, setAdminContactSaveSuccess] = useState<string | null>(null);

  // FAQ Accordion Open States
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  // Edit Admin Contact Form State
  const [editWaPhone, setEditWaPhone] = useState(adminWaContact.phoneNumber);
  const [editDisplayNumber, setEditDisplayNumber] = useState(adminWaContact.displayNumber);
  const [editNamaPetugas, setEditNamaPetugas] = useState(adminWaContact.namaPetugas);
  const [editJabatanPetugas, setEditJabatanPetugas] = useState(adminWaContact.jabatan);
  const [editJamLayanan, setEditJamLayanan] = useState(adminWaContact.jamLayanan);
  const [editLokasiRuang, setEditLokasiRuang] = useState(adminWaContact.lokasiRuang || '');
  const [editKeterangan, setEditKeterangan] = useState(adminWaContact.keterangan || '');

  // Sync edit form state when adminWaContact changes or tab opened
  useEffect(() => {
    setEditWaPhone(adminWaContact.phoneNumber);
    setEditDisplayNumber(adminWaContact.displayNumber);
    setEditNamaPetugas(adminWaContact.namaPetugas);
    setEditJabatanPetugas(adminWaContact.jabatan);
    setEditJamLayanan(adminWaContact.jamLayanan);
    setEditLokasiRuang(adminWaContact.lokasiRuang || '');
    setEditKeterangan(adminWaContact.keterangan || '');
  }, [adminWaContact]);

  if (!isKonsultasiModalOpen) return null;

  // Build WhatsApp URL with dynamic text
  const generateWhatsAppUrl = (customText?: string) => {
    let message = '';
    if (customText) {
      message = customText;
    } else {
      const senderName = namaPenanya.trim() || currentProfile.name || 'Petugas Satker';
      const senderJabatan = jabatan.trim() || currentProfile.jabatan || '-';
      const senderBidang = bidang || 'Kejari Tarakan';
      
      message =
        `*KONSULTASI KEUANGAN DIPA & POK - KEJARI TARAKAN*\n\n` +
        `👤 *Nama*: ${senderName}\n` +
        `🏢 *Jabatan/Bidang*: ${senderJabatan} (${senderBidang})\n` +
        `📑 *Kategori*: ${kategori}\n` +
        `⚡ *Urgensi*: ${urgensi}\n\n` +
        `📌 *Topik/Judul*: ${judul.trim() || 'Konsultasi Anggaran'}\n` +
        `❓ *Pertanyaan/Permasalahan*:\n${pertanyaan.trim() || 'Mohon petunjuk dan arahan terkait realisasi DIPA.'}\n\n` +
        `_Dikirim via SIMK Realisasi Anggaran Kejaksaan Negeri Tarakan_`;
    }

    return `https://wa.me/${adminWaContact.phoneNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(adminWaContact.displayNumber);
    setCopiedPhoneToast(true);
    setTimeout(() => setCopiedPhoneToast(false), 2500);
  };

  const handleSaveAdminContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editWaPhone.trim()) {
      alert('Nomor WhatsApp tidak boleh kosong.');
      return;
    }

    const res = updateAdminWaContact({
      phoneNumber: editWaPhone.trim(),
      displayNumber: editDisplayNumber.trim() || editWaPhone.trim(),
      namaPetugas: editNamaPetugas.trim() || 'Admin Keuangan',
      jabatan: editJabatanPetugas.trim() || 'Admin Keuangan & Bendahara Pengeluaran',
      jamLayanan: editJamLayanan.trim() || 'Senin - Jumat: 08.00 - 16.00 WITA',
      lokasiRuang: editLokasiRuang.trim(),
      keterangan: editKeterangan.trim(),
    });

    if (res.success) {
      setAdminContactSaveSuccess(res.message);
      setTimeout(() => setAdminContactSaveSuccess(null), 3500);
    }
  };

  const handleResetAdminContact = () => {
    if (confirm('Kembalikan data nomor WhatsApp Admin ke konfigurasi standar Kejari Tarakan?')) {
      resetAdminWaContact();
      setAdminContactSaveSuccess('Kontak Admin WhatsApp berhasil direset ke data standar.');
      setTimeout(() => setAdminContactSaveSuccess(null), 3500);
    }
  };

  const handleSubmitQuestion = (e: React.FormEvent, sendToWa: boolean = false) => {
    e.preventDefault();
    if (!judul.trim() || !pertanyaan.trim()) {
      alert('Mohon lengkapi judul dan rincian pertanyaan Anda.');
      return;
    }

    const res = addQuestion({
      namaPenanya: namaPenanya.trim() || (isGuest ? 'Tamu / Staf' : currentProfile.name),
      nipOrKontak: nipOrKontak.trim() || '-',
      jabatan: jabatan.trim() || '-',
      bidang,
      kategori,
      judul: judul.trim(),
      pertanyaan: pertanyaan.trim(),
      urgensi,
    });

    if (res.success) {
      setSubmittedSuccess(true);
      setTimeout(() => setSubmittedSuccess(false), 4000);

      if (sendToWa) {
        window.open(generateWhatsAppUrl(), '_blank');
      }

      // Reset form
      setJudul('');
      setPertanyaan('');
      setActiveTab('list');
    }
  };

  const handleSaveAnswer = (id: string) => {
    if (!tanggapanText.trim()) {
      alert('Tanggapan tidak boleh kosong.');
      return;
    }
    const res = answerQuestion(id, tanggapanText);
    if (res.success) {
      setAnsweringId(null);
      setTanggapanText('');
    }
  };

  const filteredQuestions = questionsList.filter((q) => {
    const matchCat = selectedKategoriFilter === 'Semua' || q.kategori === selectedKategoriFilter;
    const matchSearch =
      q.judul.toLowerCase().includes(searchFilter.toLowerCase()) ||
      q.pertanyaan.toLowerCase().includes(searchFilter.toLowerCase()) ||
      q.namaPenanya.toLowerCase().includes(searchFilter.toLowerCase()) ||
      q.bidang.toLowerCase().includes(searchFilter.toLowerCase());
    return matchCat && matchSearch;
  });

  const canAnswer = !isGuest && (currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara' || currentProfile.role === 'ppk');

  return (
    <div
      id="modal-konsultasi-pertanyaan"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Modal */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 border-b-4 border-amber-500 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
              <HelpCircle className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.2 rounded">
                  Pusat Bantuan &amp; Konsultasi
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                  SATKER {pejabatSignatures?.kodeSatker || '007758'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Kolom Pertanyaan &amp; WhatsApp Admin Keuangan
              </h2>
              <p className="text-xs text-slate-300">
                Layanan Konsultasi Realisasi DIPA, POK, Revisi Pagu, SPJ, dan IKPA Kejari Tarakan
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsKonsultasiModalOpen(false)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
            aria-label="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* WhatsApp Highlight Banner */}
        <div className="bg-emerald-900 text-emerald-50 px-4 sm:px-6 py-3.5 border-b border-emerald-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-200">
                  Nomor Resmi WhatsApp Admin Keuangan:
                </span>
                <span className="bg-emerald-800 text-white font-mono font-bold text-xs px-2 py-0.5 rounded border border-emerald-600">
                  {adminWaContact.displayNumber}
                </span>
              </div>
              <p className="text-[11px] text-emerald-300 mt-0.5">
                {adminWaContact.namaPetugas} • {adminWaContact.jamLayanan}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              onClick={() => setActiveTab('edit_contact')}
              className="flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-700 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-600 transition cursor-pointer shadow-xs"
              title="Edit Nomor & Kontak WhatsApp Admin"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Edit Nomor Admin</span>
            </button>

            <button
              onClick={handleCopyPhone}
              className="flex items-center gap-1 bg-emerald-800 hover:bg-emerald-700 text-emerald-100 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-600 transition cursor-pointer"
              title="Salin Nomor WhatsApp Admin"
            >
              {copiedPhoneToast ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin No.</span>
                </>
              )}
            </button>

            <a
              href={generateWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow transition cursor-pointer"
              title="Buka Chat WhatsApp Langsung"
            >
              <MessageCircle className="w-4 h-4 text-slate-950" />
              <span>Chat WhatsApp Sekarang</span>
              <ExternalLink className="w-3 h-3 text-slate-900" />
            </a>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 px-4 sm:px-6 pt-2 border-b border-slate-200 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition cursor-pointer flex items-center gap-1.5 border-b-2 ${
              activeTab === 'form'
                ? 'bg-white text-amber-700 border-amber-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/60'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ajukan Pertanyaan Baru</span>
          </button>

          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition cursor-pointer flex items-center gap-1.5 border-b-2 ${
              activeTab === 'list'
                ? 'bg-white text-amber-700 border-amber-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/60'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Daftar Konsultasi &amp; Jawaban</span>
            <span className="bg-amber-500 text-slate-950 text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold">
              {questionsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition cursor-pointer flex items-center gap-1.5 border-b-2 ${
              activeTab === 'faq'
                ? 'bg-white text-amber-700 border-amber-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>FAQ &amp; Panduan Keuangan DIPA</span>
            <span className="bg-slate-800 text-slate-200 text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold">
              {faqList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('edit_contact')}
            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition cursor-pointer flex items-center gap-1.5 border-b-2 ${
              activeTab === 'edit_contact'
                ? 'bg-white text-amber-700 border-amber-500 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-200/60'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
            <span>Edit Kontak Admin WA</span>
          </button>
        </div>

        {/* Modal Body Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
          
          {submittedSuccess && (
            <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center gap-2.5 animate-in slide-in-from-top-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold">Pertanyaan Berhasil Terkirim!</span>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Pertanyaan Anda telah dicatat di sistem dan admin keuangan akan segera memberikan tanggapan.
                </p>
              </div>
            </div>
          )}

          {/* TAB 1: FORM PENGAJUAN PERTANYAAN */}
          {activeTab === 'form' && (
            <form onSubmit={(e) => handleSubmitQuestion(e, false)} className="space-y-4 max-w-2xl mx-auto">
              
              <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Formulir Konsultasi &amp; Pertanyaan Anggaran</span>
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Semua Bidang &amp; Personel
                  </span>
                </div>

                {/* Sender Identity Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nama Pengirim / Penanya <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={namaPenanya}
                      onChange={(e) => setNamaPenanya(e.target.value)}
                      placeholder="Contoh: Budi Santoso, S.H."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      NIP / No. WhatsApp Kontak
                    </label>
                    <input
                      type="text"
                      value={nipOrKontak}
                      onChange={(e) => setNipOrKontak(e.target.value)}
                      placeholder="1988xxxx / 0812xxxx"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jabatan / Fungsi
                    </label>
                    <input
                      type="text"
                      value={jabatan}
                      onChange={(e) => setJabatan(e.target.value)}
                      placeholder="Contoh: Kasi Pidum / Staf Keuangan"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Bidang Kerja
                    </label>
                    <select
                      value={bidang}
                      onChange={(e) => setBidang(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                    >
                      <option value="Semua Bidang">Semua Bidang</option>
                      {BIDANG_LIST.map((b) => (
                        <option key={b.name} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                      <option value="Umum / Eksternal">Umum / Eksternal</option>
                    </select>
                  </div>
                </div>

                {/* Category & Urgency */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Kategori Konsultasi <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value as KategoriPertanyaan)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                    >
                      {KATEGORI_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tingkat Urgensi
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                      {(['Biasa', 'Penting', 'Mendesak'] as const).map((urg) => (
                        <button
                          key={urg}
                          type="button"
                          onClick={() => setUrgensi(urg)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition border cursor-pointer ${
                            urgensi === urg
                              ? urg === 'Mendesak'
                                ? 'bg-rose-100 text-rose-800 border-rose-400 font-bold'
                                : urg === 'Penting'
                                ? 'bg-amber-100 text-amber-800 border-amber-400 font-bold'
                                : 'bg-blue-100 text-blue-800 border-blue-400 font-bold'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {urg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Question Topic & Details */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Topik / Judul Pertanyaan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={judul}
                      onChange={(e) => setJudul(e.target.value)}
                      placeholder="Contoh: Prosedur pengajuan revisi POK antar-item komponen 051"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Rincian Pertanyaan / Permasalahan <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={pertanyaan}
                      onChange={(e) => setPertanyaan(e.target.value)}
                      placeholder="Tuliskan secara lengkap pertanyaan atau kendala yang dihadapi dalam pelaksanaan anggaran DIPA & POK..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden resize-y"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                  <span className="text-[11px] text-slate-500">
                    Pertanyaan akan langsung diteruskan ke Admin Keuangan Satker.
                  </span>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="submit"
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5 text-amber-400" />
                      <span>Kirim ke Sistem</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleSubmitQuestion(e, true)}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
                      title="Kirim ke Sistem & Teruskan ke WhatsApp Admin"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-white" />
                      <span>Kirim &amp; Buka WhatsApp</span>
                    </button>
                  </div>
                </div>

              </div>

            </form>
          )}

          {/* TAB 2: DAFTAR KONSULTASI & JAWABAN */}
          {activeTab === 'list' && (
            <div className="space-y-3.5">
              
              {/* Search & Category Filter Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Cari pertanyaan, judul, penanya, bidang..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-1.5 w-full sm:w-auto">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={selectedKategoriFilter}
                    onChange={(e) => setSelectedKategoriFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden cursor-pointer"
                  >
                    <option value="Semua">Semua Kategori ({questionsList.length})</option>
                    {KATEGORI_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Questions List Cards */}
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-xl border border-slate-200 text-slate-500 text-xs">
                  <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-700">Tidak ada pertanyaan yang sesuai dengan filter.</p>
                  <p className="text-slate-400 mt-1">Silakan ajukan pertanyaan baru pada tab formulir di atas.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredQuestions.map((q) => {
                    const isAnswering = answeringId === q.id;

                    return (
                      <div
                        key={q.id}
                        className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-3 transition hover:border-slate-300"
                      >
                        {/* Question Header */}
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-800 border border-slate-200">
                                {q.kategori}
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                  q.status === 'Terjawab'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : q.status === 'Dalam Proses'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                    : 'bg-blue-100 text-blue-800 border border-blue-300'
                                }`}
                              >
                                {q.status}
                              </span>

                              {q.urgensi !== 'Biasa' && (
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                    q.urgensi === 'Mendesak'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  ⚡ {q.urgensi}
                                </span>
                              )}

                              <span className="text-slate-400 text-[10px] flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3" />
                                {q.timestamp}
                              </span>
                            </div>

                            <h4 className="text-sm font-bold text-slate-900 leading-snug">
                              {q.judul}
                            </h4>
                          </div>

                          {/* Action for Superadmin / Delete */}
                          <div className="flex items-center gap-1">
                            <a
                              href={`https://wa.me/${adminWaContact.phoneNumber}?text=${encodeURIComponent(
                                `Halo Admin Keuangan Kejari Tarakan, menanyakan tindak lanjut pertanyaan: "${q.judul}" dari ${q.namaPenanya} (${q.bidang})`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                              title="Tanyakan via WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="hidden sm:inline text-[11px]">WhatsApp</span>
                            </a>

                            {!isGuest && (currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara') && (
                              <button
                                onClick={() => {
                                  if (confirm('Hapus riwayat pertanyaan ini?')) {
                                    deleteQuestion(q.id);
                                  }
                                }}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Hapus Pertanyaan (Admin)"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Question Content */}
                        <div className="text-xs text-slate-700 bg-slate-50/80 p-3 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed">
                          {q.pertanyaan}
                        </div>

                        {/* Sender Info Bar */}
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-semibold text-slate-800">{q.namaPenanya}</span>
                            <span>•</span>
                            <span>{q.jabatan}</span>
                            <span>•</span>
                            <span className="font-medium text-amber-800">{q.bidang}</span>
                          </div>
                        </div>

                        {/* Official Response Box */}
                        {q.tanggapanAdmin ? (
                          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-1.5 text-xs text-emerald-950">
                            <div className="flex items-center justify-between font-bold text-emerald-900 border-b border-emerald-200/60 pb-1">
                              <span className="flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                                <span>Tanggapan Resmi Admin Keuangan:</span>
                              </span>
                              <span className="text-[10px] font-mono text-emerald-700">
                                {q.tanggalDijawab || ''}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                              {q.tanggapanAdmin}
                            </p>
                            <div className="text-[10px] text-emerald-800 font-semibold pt-0.5">
                              Dijawab oleh: {q.dijawabOleh || 'Admin Keuangan'}
                            </div>
                          </div>
                        ) : (
                          canAnswer && (
                            <div className="pt-2">
                              {isAnswering ? (
                                <div className="space-y-2 bg-slate-100 p-3 rounded-xl border border-slate-200">
                                  <label className="block text-xs font-bold text-slate-800">
                                    Tulis Tanggapan Resmi Admin:
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={tanggapanText}
                                    onChange={(e) => setTanggapanText(e.target.value)}
                                    placeholder="Tuliskan arahan, regulasi, atau solusi atas pertanyaan ini..."
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 outline-hidden"
                                  />
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAnsweringId(null);
                                        setTanggapanText('');
                                      }}
                                      className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition"
                                    >
                                      Batal
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveAnswer(q.id)}
                                      className="px-3 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition shadow-xs"
                                    >
                                      Simpan Tanggapan
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAnsweringId(q.id);
                                    setTanggapanText('');
                                  }}
                                  className="flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg border border-indigo-200 transition cursor-pointer"
                                >
                                  <Reply className="w-3.5 h-3.5" />
                                  <span>Beri Tanggapan (Khusus Bendahara/PPK)</span>
                                </button>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 3: FAQ RESMI SEPUTAR DIPA & POK */}
          {activeTab === 'faq' && (
            <div className="space-y-3 max-w-3xl mx-auto">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-600" />
                  <span>Pertanyaan Umum (FAQ) Pengelolaan Anggaran Satker Kejari Tarakan</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Kompilasi panduan teknis dan dasar hukum pelaksanaan DIPA, POK, SAKTI, dan IKPA TA 2026.
                </p>
              </div>

              <div className="space-y-2.5">
                {faqList.map((faq) => {
                  const isOpen = openFaqId === faq.id;

                  return (
                    <div
                      key={faq.id}
                      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs transition"
                    >
                      <button
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <div className="space-y-1 min-w-0">
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-tight">
                            {faq.kategori}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                            {faq.pertanyaan}
                          </h4>
                        </div>

                        <div className="text-slate-400 shrink-0">
                          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 bg-slate-50/50 border-t border-slate-100 text-xs space-y-2.5">
                          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {faq.jawaban}
                          </p>

                          {faq.dasarHukum && (
                            <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg text-[11px] text-amber-900 flex items-start gap-2 font-medium">
                              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold">Dasar Regulasi: </span>
                                <span>{faq.dasarHukum}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: EDIT NOMOR & KONTAK WHATSAPP ADMIN KEUANGAN */}
          {activeTab === 'edit_contact' && (
            <div className="max-w-2xl mx-auto space-y-4">
              {adminContactSaveSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center gap-2.5 animate-in slide-in-from-top-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold">{adminContactSaveSuccess}</span>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Nomor kontak baru langsung aktif dan digunakan pada seluruh tombol WhatsApp di aplikasi.
                    </p>
                  </div>
                </div>
              )}

              {/* Status & Info Card */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Edit Nomor &amp; Kontak Admin WhatsApp
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Atur nomor tujuan pesan WhatsApp, nama petugas piket/bendahara, dan jadwal layanan
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                    Live Setting
                  </span>
                </div>

                <form onSubmit={handleSaveAdminContact} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Nomor WhatsApp Utama */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nomor WhatsApp (Aktif) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={editWaPhone}
                          onChange={(e) => setEditWaPhone(e.target.value)}
                          placeholder="Contoh: 082154326900 atau 62821..."
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono"
                        />
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600 absolute left-2.5 top-2.5" />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Dapat diisi awalan 08... atau 628... (sistem otomatis memformat untuk link WhatsApp).
                      </p>
                    </div>

                    {/* Format Tampilan Nomor */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Teks Tampilan Nomor
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editDisplayNumber}
                          onChange={(e) => setEditDisplayNumber(e.target.value)}
                          placeholder="Contoh: 0821-5432-6900"
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono"
                        />
                        <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Format nomor yang tampil di kartu dan tombol salin.
                      </p>
                    </div>

                    {/* Nama Petugas PIC */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nama Petugas / PIC Admin
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editNamaPetugas}
                          onChange={(e) => setEditNamaPetugas(e.target.value)}
                          placeholder="Nama lengkap petugas admin keuangan"
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>

                    {/* Jabatan PIC */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Jabatan / Posisi
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editJabatanPetugas}
                          onChange={(e) => setEditJabatanPetugas(e.target.value)}
                          placeholder="Contoh: Admin Keuangan / Bendahara Pengeluaran"
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>

                    {/* Jam Layanan */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Jam Layanan Konsultasi
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editJamLayanan}
                          onChange={(e) => setEditJamLayanan(e.target.value)}
                          placeholder="Contoh: Senin - Jumat: 08.00 - 16.00 WITA"
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>

                    {/* Lokasi Ruang */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Lokasi Ruangan / Meja
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={editLokasiRuang}
                          onChange={(e) => setEditLokasiRuang(e.target.value)}
                          placeholder="Contoh: Ruang Urusan Keuangan Lt. 1 Kejari Tarakan"
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                        <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>
                  </div>

                  {/* Catatan / Keterangan Tambahan */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Catatan / Deskripsi Tambahan
                    </label>
                    <textarea
                      rows={2}
                      value={editKeterangan}
                      onChange={(e) => setEditKeterangan(e.target.value)}
                      placeholder="Informasi tambahan untuk pegawai atau pengguna yang ingin berkonsultasi..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>

                  {/* Live Preview WhatsApp Link */}
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-400 flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-emerald-400" />
                        Pratinjau Kontak WhatsApp Aktif
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {editWaPhone ? `wa.me/${editWaPhone.replace(/\D/g, '')}` : '-'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 space-y-1">
                      <p className="font-bold text-white text-sm">
                        {editNamaPetugas || 'Nama Petugas'}
                      </p>
                      <p className="text-emerald-400 font-mono font-bold">
                        {editDisplayNumber || editWaPhone}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {editJabatanPetugas} • {editJamLayanan}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
                      <a
                        href={`https://wa.me/${editWaPhone.replace(/\D/g, '')}?text=${encodeURIComponent('Halo Admin Keuangan Kejari Tarakan, saya ingin berkonsultasi terkait DIPA/POK.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold transition cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Uji Buka Link WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleResetAdminContact}
                      className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>Kembalikan ke Standar</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('form')}
                        className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                      >
                        Batal
                      </button>

                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-sm transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Save className="w-4 h-4" />
                        <span>Simpan Nomor Admin</span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-4 sm:px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="font-semibold text-slate-700">
              Admin Keuangan Online (WhatsApp: {adminWaContact.displayNumber})
            </span>
          </div>

          <button
            onClick={() => setIsKonsultasiModalOpen(false)}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs transition cursor-pointer shadow-xs"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
