import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { AdminProfile } from '../types';
import {
  KeyRound,
  X,
  MessageCircle,
  Copy,
  Check,
  UserCheck,
  Search,
  AlertCircle,
  Building2,
  Phone,
  ShieldCheck,
  ExternalLink,
  Info,
} from 'lucide-react';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialIdentifier?: string;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  initialIdentifier = '',
}) => {
  const { userAccounts, adminWaContact } = useApp();

  const [searchQuery, setSearchQuery] = useState(initialIdentifier);
  const [selectedUser, setSelectedUser] = useState<AdminProfile | null>(null);
  const [customPhone, setCustomPhone] = useState('');
  const [copied, setCopied] = useState(false);
  const [requestTime, setRequestTime] = useState('');

  // Update search query when initialIdentifier changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery(initialIdentifier);
      const now = new Date();
      const formattedTime = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      setRequestTime(formattedTime);

      // Try to auto-match user from initial identifier
      if (initialIdentifier.trim()) {
        const clean = initialIdentifier.trim().toLowerCase();
        const cleanNip = initialIdentifier.trim().replace(/[\s.-]/g, '');
        const match = userAccounts.find((u) => {
          const uUsername = (u.username || '').toLowerCase();
          const uNip = (u.nip || '').replace(/[\s.-]/g, '');
          const uName = (u.name || '').toLowerCase();
          return (
            uUsername === clean ||
            (cleanNip.length >= 4 && (uNip === cleanNip || uNip.endsWith(cleanNip))) ||
            uName === clean ||
            uName.includes(clean)
          );
        });

        if (match) {
          setSelectedUser(match);
          setCustomPhone(match.noTelepon || '');
        } else {
          setSelectedUser(null);
        }
      } else {
        setSelectedUser(null);
      }
    }
  }, [isOpen, initialIdentifier, userAccounts]);

  if (!isOpen) return null;

  // Search logic for dropdown / matching
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    const clean = query.trim().toLowerCase();
    const cleanNip = query.trim().replace(/[\s.-]/g, '');

    if (!clean) {
      setSelectedUser(null);
      return;
    }

    const match = userAccounts.find((u) => {
      const uUsername = (u.username || '').toLowerCase();
      const uNip = (u.nip || '').replace(/[\s.-]/g, '');
      const uName = (u.name || '').toLowerCase();
      return (
        uUsername === clean ||
        (cleanNip.length >= 4 && (uNip === cleanNip || uNip.endsWith(cleanNip))) ||
        uName === clean ||
        uName.includes(clean)
      );
    });

    if (match) {
      setSelectedUser(match);
      setCustomPhone(match.noTelepon || '');
    } else {
      setSelectedUser(null);
    }
  };

  const handleSelectUser = (user: AdminProfile) => {
    setSelectedUser(user);
    setSearchQuery(user.nip && user.nip !== '-' ? user.nip : user.username || user.name);
    setCustomPhone(user.noTelepon || '');
  };

  // Build the WhatsApp message template
  const userName = selectedUser ? selectedUser.name : searchQuery || '[Nama Pegawai]';
  const userNip = selectedUser ? selectedUser.nip : '[NIP Pegawai]';
  const userJabatan = selectedUser ? selectedUser.jabatan : '[Jabatan / Unit Kerja]';
  const userBidang = selectedUser ? selectedUser.bidang : '[Bidang]';
  const userPhone = customPhone || (selectedUser?.noTelepon) || '[Nomor HP Terverifikasi]';

  const waMessageTemplate = `Yth. Admin Keuangan / PIC SIMK Kejaksaan Negeri Tarakan,

Saya mengajukan permohonan RESET PASSWORD / PIN akun SIMK DIPA Kejari Tarakan dengan rincian data sebagai berikut:

*DATA PEGAWAI TERDAFTAR:*
• Nama Lengkap        : ${userName}
• NIP Pegawai         : ${userNip}
• Jabatan / Unit      : ${userJabatan} (${userBidang})
• No. HP Terverifikasi: ${userPhone}
• Waktu Pengajuan     : ${requestTime || 'Hari ini'}

*KEPERLUAN:*
Mohon bantuan Bapak/Ibu Admin untuk mereset kata sandi akun SIMK saya ke password sementara agar saya dapat kembali mengakses sistem.

Terima kasih.`;

  // Format admin WA phone number
  const adminPhoneRaw = (adminWaContact.phoneNumber || '6281254018899').replace(/\D/g, '');
  const adminPhoneFormatted = adminPhoneRaw.startsWith('0') ? '62' + adminPhoneRaw.slice(1) : adminPhoneRaw.startsWith('62') ? adminPhoneRaw : '62' + adminPhoneRaw;
  const waDirectUrl = `https://wa.me/${adminPhoneFormatted}?text=${encodeURIComponent(waMessageTemplate)}`;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(waMessageTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleSendToWhatsApp = () => {
    window.open(waDirectUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col border border-slate-200 my-auto overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-slate-900 px-5 sm:px-6 py-4 text-white flex items-center justify-between border-b-2 border-amber-500 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>Lupa Password &amp; Permohonan Reset Akun</span>
              </h3>
              <p className="text-[11px] text-slate-300">
                Pusat Bantuan Pemulihan Akun Kejaksaan Negeri Tarakan
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-700 flex-1">
          
          {/* Step 1: Account Identifier Search */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              1. Identifikasi Akun Pegawai (Masukkan NIP atau Username):
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Ketik 18 Digit NIP, Username, atau Nama Pegawai..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-medium focus:ring-2 focus:ring-amber-500 focus:bg-white focus:outline-none transition text-xs"
              />
            </div>

            {/* Quick selector of user accounts if not selected */}
            {!selectedUser && (
              <div className="mt-2 p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                <div className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-600" />
                  <span>Pilih Akun Pegawai Terdaftar untuk Mengisi Data Otomatis:</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {userAccounts
                    .filter((u) => u.role !== 'tamu')
                    .map((user) => (
                      <button
                        key={user.id || user.username || user.role}
                        type="button"
                        onClick={() => handleSelectUser(user)}
                        className="px-2.5 py-1 bg-white hover:bg-amber-100 hover:border-amber-400 border border-slate-200 text-slate-800 rounded-lg text-[11px] font-medium transition cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <UserCheck className="w-3 h-3 text-amber-600" />
                        <span>{user.name.split(',')[0]}</span>
                        <span className="text-[10px] text-slate-400 font-mono">({user.bidang})</span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Identified Account Card */}
          {selectedUser ? (
            <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-4 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Data Akun Terverifikasi Ditemukan</span>
                </div>
                <span className="bg-emerald-200/80 text-emerald-900 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                  {selectedUser.bidang}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-white p-3 rounded-lg border border-emerald-100">
                <div>
                  <span className="text-slate-400 block text-[10px]">Nama Lengkap Pegawai:</span>
                  <span className="font-bold text-slate-900">{selectedUser.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">NIP Pegawai:</span>
                  <span className="font-mono font-bold text-slate-800">{selectedUser.nip || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Jabatan / Role:</span>
                  <span className="text-slate-700">{selectedUser.jabatan}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">No. HP Terverifikasi (Database Akun):</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                    <input
                      type="text"
                      value={customPhone}
                      onChange={(e) => setCustomPhone(e.target.value)}
                      placeholder="Nomor HP/WA Pegawai..."
                      className="font-mono text-emerald-800 font-bold bg-emerald-50/50 border border-emerald-300 px-2 py-0.5 rounded text-[11px] focus:bg-white focus:outline-none w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : searchQuery.trim() ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-amber-900 text-xs">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">Akun spesifik belum terdeteksi otomatis</div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Format chat di bawah tetap dapat digunakan. Anda dapat melengkapi Nama, NIP, dan Nomor HP secara manual sebelum dikirim ke Admin WhatsApp.
                </p>
              </div>
            </div>
          ) : null}

          {/* Step 3: Chat Concept & Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>2. Konsep Format Pesan WhatsApp Reset Password:</span>
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                className="text-[11px] text-slate-600 hover:text-emerald-700 font-bold flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                title="Salin Teks Pesan ke Clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Format</span>
                  </>
                )}
              </button>
            </div>

            {/* Chat Box Container */}
            <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] whitespace-pre-wrap border border-slate-800 leading-relaxed shadow-inner select-all relative group">
              {waMessageTemplate}
            </div>
          </div>

          {/* Step 4: Admin Destination Contact Info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tujuan WhatsApp Admin:</div>
                <div className="font-bold text-slate-900">
                  {adminWaContact.namaPetugas} ({adminWaContact.jabatanPetugas})
                </div>
                <div className="text-emerald-700 font-mono font-bold text-xs">
                  {adminWaContact.displayNumber}
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 text-right shrink-0">
              <span>Jam Layanan: <strong>{adminWaContact.jamLayanan}</strong></span>
            </div>
          </div>

        </div>

        {/* Modal Footer with Direct WhatsApp Redirect Button */}
        <div className="bg-slate-100 border-t border-slate-200 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-200 border border-slate-300 rounded-xl transition cursor-pointer"
          >
            Kembali ke Login
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyText}
              className="flex-1 sm:flex-initial px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Tersalin' : 'Salin Teks'}</span>
            </button>

            <button
              id="btn-redirect-wa-lupa-password"
              type="button"
              onClick={handleSendToWhatsApp}
              className="flex-1 sm:flex-initial px-5 py-2 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2 uppercase tracking-tight"
            >
              <MessageCircle className="w-4 h-4 text-emerald-100" />
              <span>Buka Chat WhatsApp Admin</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-200" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
