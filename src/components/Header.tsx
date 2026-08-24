import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileSpreadsheet,
  Users,
  PlusCircle,
  Printer,
  History,
  Sparkles,
  ShieldCheck,
  Lock,
  Landmark,
  FileCheck2,
  LogIn,
  LogOut,
  Download,
  Eye,
  KeyRound,
  FileSignature,
  Crown,
  Menu,
  X,
  ChevronDown,
  HelpCircle,
  MessageCircle,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeMainView,
    setActiveMainView,
    currentProfile,
    isGuest,
    pejabatSignatures,
    logout,
    setIsRoleModalOpen,
    setIsUserManagementModalOpen,
    setIsPejabatModalOpen,
    setIsSheetModalOpen,
    setIsAddModalOpen,
    setIsPrintViewOpen,
    setIsAuditModalOpen,
    setIsAiModalOpen,
    setIsKonsultasiModalOpen,
    canUserAccessSheet,
    canUserManageUsers,
    canUserEditPejabat,
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-slate-900 text-white shadow-md border-b-4 border-amber-500 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-2.5 sm:py-3.5 gap-2">
          
          {/* Brand & Kejaksaan Title */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-500 rounded-xl flex items-center justify-center font-bold text-slate-900 shadow-sm shrink-0">
              <Landmark className="w-5 h-5 sm:w-6 sm:h-6 text-slate-950" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-amber-400 bg-slate-800 border border-amber-500/30 px-1.5 py-0.2 rounded">
                  SIMK TA 2026
                </span>
                <span className="text-[10px] sm:text-xs text-slate-400 font-medium hidden md:inline">
                  SATKER {pejabatSignatures?.kodeSatker || '007758'}
                </span>
              </div>
              <h1 className="text-xs sm:text-base font-bold leading-tight tracking-tight text-white truncate mt-0.5">
                Kejaksaan Negeri Tarakan
              </h1>
              <p className="text-[9px] sm:text-[11px] text-slate-400 uppercase tracking-wider font-semibold truncate hidden sm:block">
                Sistem Realisasi Anggaran DIPA &amp; POK
              </p>
            </div>
          </div>

          {/* Desktop & Tablet Navigation */}
          <div className="hidden lg:flex items-center gap-2">
            
            {/* Active User Status Badge */}
            {isGuest ? (
              <div
                id="guest-status-badge"
                className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-left select-none"
              >
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <div className="text-left">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Mode Tamu</span>
                  </div>
                </div>
              </div>
            ) : (
              <button
                id="user-profile-badge"
                onClick={() => setIsRoleModalOpen(true)}
                className="flex items-center gap-2 bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-left transition cursor-pointer group"
                title="Klik untuk Ganti Akun / Otorisasi"
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    currentProfile.role === 'superadmin'
                      ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-pulse'
                      : currentProfile.role === 'bendahara'
                      ? 'bg-emerald-400'
                      : currentProfile.role === 'pimpinan'
                      ? 'bg-blue-400'
                      : 'bg-indigo-400'
                  }`}
                />
                <div className="text-left">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-white group-hover:text-amber-400 transition">
                    <span>{currentProfile.name}</span>
                    {currentProfile.role === 'superadmin' && <Crown className="w-3 h-3 text-amber-400" />}
                  </div>
                  <div className="text-[9px] text-slate-400 flex items-center gap-1">
                    <span>{currentProfile.jabatan.split('(')[0]}</span>
                  </div>
                </div>
              </button>
            )}

            {/* Menu Kelola Pengguna */}
            {!isGuest && canUserManageUsers && (
              <button
                id="btn-user-management"
                onClick={() => setIsUserManagementModalOpen(true)}
                className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg text-xs shadow-xs border border-amber-400 transition cursor-pointer"
                title="Manajemen Pengguna & Tambah Akun / Role"
              >
                <Users className="w-3.5 h-3.5 text-slate-950" />
                <span>Kelola User</span>
              </button>
            )}

            {/* Menu Ubah Pejabat */}
            {!isGuest && canUserEditPejabat && (
              <button
                id="btn-edit-pejabat"
                onClick={() => setIsPejabatModalOpen(true)}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs shadow-xs border border-indigo-400 transition cursor-pointer"
                title="Ubah Pejabat Penandatangan Resmi (KPA, PPK, PPSPM, Bendahara)"
              >
                <FileSignature className="w-3.5 h-3.5 text-indigo-200" />
                <span>Ubah Pejabat</span>
              </button>
            )}

            {/* Google Sheets Sync Button */}
            {!isGuest && canUserAccessSheet && (
              <button
                id="btn-google-sheets"
                onClick={() => setIsSheetModalOpen(true)}
                className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition shadow-xs border border-emerald-500 cursor-pointer"
                title="Kelola Integrasi Google Spreadsheet"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-white" />
                <span>Spreadsheet</span>
              </button>
            )}

            {/* Kolom Pertanyaan & WhatsApp Admin Keuangan */}
            <button
              id="btn-tanya-admin-keuangan"
              onClick={() => setIsKonsultasiModalOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold transition shadow-xs border border-emerald-400 cursor-pointer"
              title="Pusat Pertanyaan & Kontak WhatsApp Admin Keuangan"
            >
              <MessageCircle className="w-3.5 h-3.5 text-white" />
              <span>Tanya Admin / WA</span>
            </button>

            {/* AI IKPA Analysis */}
            <button
              id="btn-ai-analysis"
              onClick={() => setIsAiModalOpen(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-700 transition cursor-pointer"
              title="Analisis Cerdas IKPA & Evaluasi Capaian Kinerja"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Analisis IKPA</span>
            </button>

            {/* Print Official Report */}
            <button
              id="btn-print-report"
              onClick={() => setIsPrintViewOpen(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-700 transition cursor-pointer"
              title="Cetak & Unduh Format Laporan Resmi"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span>Cetak Laporan</span>
            </button>

            {/* Tambah Kegiatan */}
            {!isGuest && currentProfile.role !== 'pimpinan' && (
              <button
                id="btn-add-kegiatan"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] shadow-xs transition cursor-pointer"
                title="Tambah Data Kegiatan Baru"
              >
                <PlusCircle className="w-3.5 h-3.5 text-slate-950" />
                <span>Tambah Data</span>
              </button>
            )}

            {/* Logout / Switch Account */}
            <button
              id="btn-header-logout"
              onClick={logout}
              className="flex items-center gap-1 bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-300 px-2.5 py-1.5 rounded-lg text-xs border border-slate-700 hover:border-rose-700 transition cursor-pointer"
              title={isGuest ? 'Beralih ke Login Admin' : 'Keluar'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isGuest ? 'Login' : 'Keluar'}</span>
            </button>

          </div>

          {/* Mobile Right Controls: Fast Action + Hamburger Menu */}
          <div className="flex lg:hidden items-center gap-1.5">
            {/* Direct WA / Tanya button on mobile top */}
            <button
              onClick={() => setIsKonsultasiModalOpen(true)}
              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2 py-1.5 rounded-lg text-[11px] transition cursor-pointer"
              title="Tanya Admin Keuangan / WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-white" />
              <span>Tanya WA</span>
            </button>

            {/* Quick Add on Mobile if authorized */}
            {!isGuest && currentProfile.role !== 'pimpinan' && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-2 py-1.5 rounded-lg text-[10.5px] transition cursor-pointer"
                title="Tambah Data Kegiatan"
              >
                <PlusCircle className="w-3 h-3 text-slate-950" />
                <span>Tambah Data</span>
              </button>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition cursor-pointer flex items-center justify-center min-w-[38px] min-h-[38px]"
              aria-label="Toggle Mobile Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* MOBILE EXPANDED DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-t border-slate-800 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-150">
          
          {/* User Status Bar in Mobile Menu */}
          <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-3 h-3 rounded-full ${
                  isGuest
                    ? 'bg-amber-400 animate-pulse'
                    : currentProfile.role === 'superadmin'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-emerald-400'
                }`}
              />
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1">
                  <span>{isGuest ? 'Mode Tamu (Read-Only)' : currentProfile.name}</span>
                  {!isGuest && currentProfile.role === 'superadmin' && (
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </div>
                <div className="text-[10px] text-slate-400">
                  {isGuest ? 'Akses Laporan & Unduh Data' : `${currentProfile.jabatan} • ${currentProfile.bidang}`}
                </div>
              </div>
            </div>

            {!isGuest && (
              <button
                onClick={() => {
                  setIsRoleModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="px-2 py-1 bg-slate-800 text-[10px] font-bold text-amber-400 border border-slate-700 rounded-md"
              >
                Ganti Akun
              </button>
            )}
          </div>

          {/* Quick Menu Grid on Handphone */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            
            {/* Tanya Admin Keuangan / WhatsApp */}
            <button
              onClick={() => {
                setIsKonsultasiModalOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 bg-emerald-950/70 border border-emerald-500/50 rounded-xl text-emerald-200 font-bold hover:bg-emerald-900/50 transition text-left col-span-2"
            >
              <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-emerald-100">Tanya Admin Keuangan / WhatsApp</div>
                <div className="text-[10px] text-emerald-300 font-normal">Konsultasi DIPA, POK &amp; Chat Langsung WA</div>
              </div>
            </button>

            {/* Kelola User */}
            {!isGuest && canUserManageUsers && (
              <button
                onClick={() => {
                  setIsUserManagementModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-3 bg-amber-600/20 border border-amber-500/40 rounded-xl text-amber-300 font-bold hover:bg-amber-600/30 transition text-left"
              >
                <Users className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs">Kelola User</div>
                  <div className="text-[10px] text-amber-400/80 font-normal">Super Admin</div>
                </div>
              </button>
            )}

            {/* Ubah Pejabat */}
            {!isGuest && canUserEditPejabat && (
              <button
                onClick={() => {
                  setIsPejabatModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-3 bg-indigo-950/60 border border-indigo-500/40 rounded-xl text-indigo-200 font-bold hover:bg-indigo-900/40 transition text-left"
              >
                <FileSignature className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <div className="text-xs">Ubah Pejabat</div>
                  <div className="text-[10px] text-indigo-300/80 font-normal">KPA, PPK, PPSPM</div>
                </div>
              </button>
            )}

            {/* Google Sheets */}
            {!isGuest && canUserAccessSheet && (
              <button
                onClick={() => {
                  setIsSheetModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-200 font-bold hover:bg-emerald-900/40 transition text-left"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs">Google Sheets</div>
                  <div className="text-[10px] text-emerald-300/80 font-normal">Sinkronisasi</div>
                </div>
              </button>
            )}

            {/* Analisis IKPA */}
            <button
              onClick={() => {
                setIsAiModalOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-xl text-amber-300 font-bold hover:bg-slate-800 transition text-left"
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs">Analisis IKPA</div>
                <div className="text-[10px] text-slate-400 font-normal">Evaluasi Cerdas</div>
              </div>
            </button>

            {/* Cetak Laporan */}
            <button
              onClick={() => {
                setIsPrintViewOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-bold hover:bg-slate-800 transition text-left"
            >
              <Printer className="w-4 h-4 text-slate-300 shrink-0" />
              <div>
                <div className="text-xs">Cetak Laporan</div>
                <div className="text-[10px] text-slate-400 font-normal">Format Resmi</div>
              </div>
            </button>

            {/* Riwayat Audit */}
            {!isGuest && (
              <button
                onClick={() => {
                  setIsAuditModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-bold hover:bg-slate-800 transition text-left"
              >
                <History className="w-4 h-4 text-slate-300 shrink-0" />
                <div>
                  <div className="text-xs">Riwayat Audit</div>
                  <div className="text-[10px] text-slate-400 font-normal">Log Perubahan</div>
                </div>
              </button>
            )}

          </div>

          {/* Bottom Mobile Action Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => {
                logout();
                setIsMobileMenuOpen(false);
              }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 rounded-xl text-xs font-bold transition cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>{isGuest ? 'Login Portal Admin' : 'Keluar dari Akun'}</span>
            </button>
          </div>

        </div>
      )}
    </header>
  );
};

