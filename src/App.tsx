import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { BidangSummaryTable } from './components/BidangSummaryTable';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { KegiatanTable } from './components/KegiatanTable';
import { PokRkaView } from './components/PokRkaView';
import { RoleSelectorModal } from './components/RoleSelectorModal';
import { UserManagementModal } from './components/UserManagementModal';
import { PejabatModal } from './components/PejabatModal';
import { KonsultasiPertanyaanModal } from './components/KonsultasiPertanyaanModal';
import { KegiatanModal } from './components/KegiatanModal';
import { GoogleSheetModal } from './components/GoogleSheetModal';
import { AiAnalysisModal } from './components/AiAnalysisModal';
import { PrintReportView } from './components/PrintReportView';
import { AuditLogModal } from './components/AuditLogModal';
import { LoginScreen } from './components/LoginScreen';
import {
  Landmark,
  ShieldCheck,
  FileSpreadsheet,
  Users,
  RotateCcw,
  Sparkles,
  HelpCircle,
  LayoutDashboard,
  Layers,
  FileSignature,
  Crown,
  KeyRound,
  Download,
  MessageCircle,
} from 'lucide-react';

const DashboardContent: React.FC = () => {
  const {
    activeMainView,
    setActiveMainView,
    currentProfile,
    isGuest,
    resetToInitialData,
    setIsSheetModalOpen,
    canUserAccessSheet,
    setIsPrintViewOpen,
    setIsAiModalOpen,
    setIsAuditModalOpen,
    setIsUserManagementModalOpen,
    setIsPejabatModalOpen,
    setIsKonsultasiModalOpen,
    canUserManageUsers,
    canUserEditPejabat,
    pokSummary,
    adminWaContact,
    logout,
  } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-amber-500 selection:text-slate-950 font-sans">
      {/* Official Header */}
      <Header />

      {/* Sub-Navigation & Access Status Bar */}
      <nav className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between text-xs font-semibold text-slate-600 shadow-2xs gap-3">
        <div className="flex items-center space-x-1 sm:space-x-3 overflow-x-auto py-0.5">
          {/* Menu 1: Dashboard Realisasi Anggaran */}
          <button
            id="tab-main-dashboard"
            onClick={() => setActiveMainView('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeMainView === 'dashboard'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard Realisasi DIPA</span>
          </button>

          {/* Menu 2: POK / RKA Kertas Kerja Belanja */}
          <button
            id="tab-pok-rka"
            onClick={() => setActiveMainView('pok_rka')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer shrink-0 ${
              activeMainView === 'pok_rka'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-900" />
            <span>POK / RKA Kertas Kerja</span>
            <span className="bg-slate-900 text-amber-300 text-[10px] font-mono px-1.5 py-0.2 rounded-md">
              {pokSummary.totalItem} Item
            </span>
          </button>

          <span className="text-slate-300 hidden md:inline">|</span>

          {/* Menu 3: Ubah Pejabat (Khusus Akun Terpilih / Super Admin) */}
          {!isGuest && canUserEditPejabat && (
            <button
              id="nav-btn-edit-pejabat"
              onClick={() => setIsPejabatModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-indigo-700 hover:bg-indigo-50 font-bold transition cursor-pointer shrink-0 border border-indigo-200"
              title="Ubah Pejabat Penandatangan Resmi (KPA, PPK, PPSPM, Bendahara)"
            >
              <FileSignature className="w-3.5 h-3.5 text-indigo-600" />
              <span>Ubah Pejabat</span>
            </button>
          )}

          {/* Menu 4: Manajemen Pengguna & Role (Khusus Super Admin) */}
          {!isGuest && canUserManageUsers && (
            <button
              id="nav-btn-kelola-users"
              onClick={() => setIsUserManagementModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-amber-900 hover:bg-amber-100 font-bold transition cursor-pointer shrink-0 border border-amber-300 bg-amber-50"
              title="Kelola Akun Personel & Role User"
            >
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>Kelola User &amp; Role</span>
            </button>
          )}

          <button
            id="nav-btn-laporan-kinerja"
            onClick={() => setIsPrintViewOpen(true)}
            className="hover:text-slate-900 transition-colors cursor-pointer hidden lg:inline px-2 py-1 shrink-0"
          >
            Laporan Kinerja
          </button>
          <button
            id="nav-btn-evaluasi-ikpa"
            onClick={() => setIsAiModalOpen(true)}
            className="hover:text-amber-600 transition-colors cursor-pointer hidden lg:inline px-2 py-1 text-amber-700 font-bold shrink-0"
          >
            Evaluasi IKPA
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Button Kolom Pertanyaan & WhatsApp Admin Keuangan */}
          <button
            id="btn-tanya-admin-subnav"
            onClick={() => setIsKonsultasiModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs transition cursor-pointer border border-emerald-500"
            title="Tanya Admin Keuangan / Terhubung ke WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-200" />
            <span className="hidden sm:inline">Tanya Admin Keuangan / WA</span>
            <span className="sm:hidden">Tanya WA</span>
          </button>

          {isGuest ? (
            <div className="flex items-center space-x-2 bg-amber-50/80 px-2.5 py-1 rounded text-amber-900 text-xs border border-amber-300">
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
              <span className="font-semibold">Mode Tamu (Read-Only)</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-slate-100 px-2.5 py-1 rounded-lg text-slate-800 text-xs border border-slate-200">
              <span
                className={`w-2 h-2 rounded-full ${
                  currentProfile.role === 'superadmin'
                    ? 'bg-amber-500'
                    : currentProfile.role === 'bendahara'
                    ? 'bg-emerald-500'
                    : 'bg-indigo-500'
                }`}
              />
              <span className="truncate max-w-[140px] sm:max-w-none">
                {currentProfile.role === 'superadmin' ? '👑 Super Admin' : currentProfile.name}
              </span>
            </div>
          )}

          {!isGuest && canUserAccessSheet && (
            <button
              onClick={() => setIsSheetModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md border border-emerald-300 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Google Sheet</span>
            </button>
          )}
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {activeMainView === 'pok_rka' ? (
          /* View: POK / RKA Rincian Kertas Kerja Kejaksaan Negeri Tarakan */
          <PokRkaView />
        ) : (
          /* View: Dashboard Realisasi Anggaran DIPA */
          <>
            {/* 1. KPI Statistics Overview */}
            <StatsOverview />

            {/* 2. Visual Analytics & Charts */}
            <AnalyticsCharts />

            {/* 3. Recap Table per Bidang */}
            <BidangSummaryTable />

            {/* 4. Primary Interactive Kegiatan & Realisasi Anggaran Table */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    Data Realisasi Anggaran &amp; Capaian Output Kinerja
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pemantauan Pagu Awal, Pagu Revisi, Realisasi Anggaran, Sisa, dan Target Fisik Per Komponen
                  </p>
                </div>
              </div>

              <KegiatanTable />
            </div>
          </>
        )}
      </main>

      {/* Professional Polish Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t-4 border-amber-500 mt-12 py-5 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-amber-500 rounded flex items-center justify-center font-bold text-slate-900 text-xs">
              KN
            </div>
            <div>
              <span className="font-bold text-white text-xs">Kejaksaan Negeri Tarakan</span>
              <span className="text-slate-400 text-[11px] ml-2">Sistem Informasi Kinerja &amp; Realisasi Anggaran</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
            <button
              onClick={() => setIsKonsultasiModalOpen(true)}
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
              title="Konsultasi DIPA & WhatsApp Admin Keuangan"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Pusat Konsultasi &amp; WA: {adminWaContact.displayNumber}</span>
            </button>
            <span>&bull;</span>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-slate-300 font-semibold">Database DIPA Sinkron</span>
            </div>
            <span>&bull;</span>
            {!isGuest && (
              <>
                <button
                  onClick={() => {
                    if (confirm('Apakah Anda ingin mereset seluruh data ke data awal DIPA Kejaksaan Negeri Tarakan?')) {
                      resetToInitialData();
                    }
                  }}
                  className="text-amber-400 hover:text-amber-300 transition cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Data DIPA</span>
                </button>
                <span>&bull;</span>
              </>
            )}
            <span>TA 2026</span>
          </div>
        </div>
      </footer>

      {/* All Modal Overlays */}
      <RoleSelectorModal />
      <UserManagementModal />
      <PejabatModal />
      <KonsultasiPertanyaanModal />
      <KegiatanModal />
      <GoogleSheetModal />
      <AiAnalysisModal />
      <PrintReportView />
      <AuditLogModal />
    </div>
  );
};

const MainApp: React.FC = () => {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <DashboardContent />;
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

