import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import {
  Landmark,
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  FileSpreadsheet,
  Layers,
  FileText,
  MessageCircle,
  Building2,
  AlertCircle,
  CheckCircle2,
  Download,
  HelpCircle,
  CreditCard,
  KeyRound,
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

export const LoginScreen: React.FC = () => {
  const {
    login,
    loginAsGuest,
    totalPaguRevisi,
    pokSummary,
    adminWaContact,
    pejabatSignatures,
    setIsKonsultasiModalOpen,
  } = useApp();

  // Clean single-form state: Username or NIP & Password
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Silakan masukkan Username atau NIP Pegawai Anda.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Silakan masukkan Password akun Anda.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = login(identifier.trim(), password.trim(), rememberMe);
      setIsLoading(false);
      if (res.success) {
        setSuccessMessage(res.message);
      } else {
        setErrorMessage(res.message);
      }
    }, 250);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Background Ambient Atmosphere */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-80 bg-gradient-to-b from-amber-500/10 via-amber-600/5 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-slate-800/40 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center font-bold text-slate-950 shadow-md shrink-0">
            <Landmark className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-slate-800/90 px-2 py-0.5 rounded border border-amber-500/20">
                SATKER {pejabatSignatures?.kodeSatker || '007758'} &bull; TA 2026
              </span>
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                Sistem Informasi Manajemen Kinerja &amp; DIPA
              </span>
            </div>
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight">
              Kejaksaan Negeri Tarakan &bull; Kalimantan Utara
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Tanya Admin WhatsApp */}
          <button
            id="btn-nav-tanya-admin"
            onClick={() => setIsKonsultasiModalOpen(true)}
            className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-500/40 transition cursor-pointer shadow-xs"
            title="Pusat Bantuan & WhatsApp Admin Keuangan"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Tanya Admin WA</span>
            <span className="sm:hidden">Tanya Admin</span>
          </button>

          {/* Simple Guest Mode Top Button */}
          <button
            id="btn-nav-mode-tamu"
            onClick={loginAsGuest}
            className="flex items-center gap-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-lg shadow-sm transition cursor-pointer"
            title="Masuk langsung ke Mode Tamu untuk melihat dan mengunduh laporan"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Mode Tamu</span>
          </button>
        </div>
      </header>

      {/* Main Login Content */}
      <main className="relative z-10 flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        
        {/* Header Title */}
        <div className="text-center mb-6 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Portal Masuk Sistem Informasi Realisasi Anggaran</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Selamat Datang di SIMK Kejari Tarakan
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
            Masukkan Username / NIP Pegawai dan Password Anda untuk masuk ke sistem.
          </p>
        </div>

        {/* Main Login Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
          
          {/* Card Header */}
          <div className="border-b border-slate-800 bg-slate-950/80 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
                <Lock className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Login Pegawai &amp; Administrator</h3>
                <p className="text-[11px] text-slate-400">
                  Gunakan Username atau 18 digit NIP terdaftar
                </p>
              </div>
            </div>

            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
              SIMK TA 2026
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {/* Alert Messages */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs flex flex-col gap-2 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold text-red-200">Gagal Masuk</div>
                    <div className="leading-relaxed">{errorMessage}</div>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-red-900/60 flex items-center justify-between text-[11px]">
                  <span className="text-red-300/80">Lupa password atau akun bermasalah?</span>
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(true)}
                    className="text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer flex items-center gap-1"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Ajukan Reset Password WA</span>
                  </button>
                </div>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-bold text-emerald-200">Login Berhasil</div>
                  <div>{successMessage} Mengalihkan ke dashboard...</div>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Field 1: Username or NIP Pegawai */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Username / NIP Pegawai <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="input-login-identifier"
                    type="text"
                    required
                    autoFocus
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder="Masukkan Username atau 18 digit NIP..."
                    className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 font-medium transition"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Contoh: NIP (198804152012032004) atau Username (superadmin / ppk_tarakan / admin_pembinaan)
                </p>
              </div>

              {/* Field 2: Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Password Akun <span className="text-amber-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(true)}
                    className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold cursor-pointer transition flex items-center gap-1"
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Lupa Password?</span>
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="input-login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder="Masukkan password akun Anda..."
                    className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 pl-10 pr-12 py-2.5 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 font-medium transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                    title={showPassword ? 'Sembunyikan Password' : 'Lihat Password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500"
                  />
                  <span>Ingat sesi login di perangkat ini</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                id="btn-submit-login"
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold py-3 px-6 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer uppercase tracking-tight text-xs sm:text-sm disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Masuk ke Sistem</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Atau Mode Akses Tamu
              </span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Simplified, User-Friendly Guest Button */}
            <button
              id="btn-login-guest-mode"
              type="button"
              onClick={loginAsGuest}
              className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/60 text-slate-200 hover:text-white font-bold py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer text-xs"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>Masuk Sebagai Tamu (Mode Lihat &amp; Download Laporan)</span>
            </button>
          </div>

          {/* Footer Card */}
          <div className="bg-slate-950 px-4 sm:px-6 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[11px]">Kejaksaan Negeri Tarakan</span>
            </div>
            <button
              onClick={() => setIsKonsultasiModalOpen(true)}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Admin WA: {adminWaContact.displayNumber}</span>
            </button>
          </div>

        </div>

        {/* Feature Stats Ribbon */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6 text-slate-400 text-xs">
          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-2 text-center sm:text-left">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
              <FileSpreadsheet className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500 block truncate">Pagu DIPA</span>
              <span className="font-bold text-white text-[11px] sm:text-xs font-mono truncate block">{formatRupiah(totalPaguRevisi)}</span>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-2 text-center sm:text-left">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500 block truncate">POK Belanja</span>
              <span className="font-bold text-white text-[11px] sm:text-xs truncate block">{pokSummary.totalItem} Rincian</span>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-2 text-center sm:text-left">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500 block truncate">Laporan</span>
              <span className="font-bold text-white text-[11px] sm:text-xs truncate block">PDF &amp; CSV</span>
            </div>
          </div>
        </div>

      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 border-t border-slate-800/60 bg-slate-950/90 py-3 px-4 sm:px-8 text-center text-xs text-slate-500">
        <p>
          &copy; 2026 Kejaksaan Negeri Tarakan &bull; Sistem Informasi Manajemen Kinerja, Realisasi DIPA &amp; Kertas Kerja Belanja (SIMK-DIPA)
        </p>
      </footer>

      {/* Forgot Password Modal with WhatsApp redirect & chat concept */}
      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
        initialIdentifier={identifier}
      />
    </div>
  );
};
