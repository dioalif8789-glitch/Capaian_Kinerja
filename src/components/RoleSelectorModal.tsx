import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AdminProfile } from '../types';
import { ROLE_DEFINITIONS } from '../data/initialData';
import {
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  X,
  UserCheck,
  Building2,
  FileSpreadsheet,
  AlertCircle,
  LogOut,
  Users,
  FileSignature,
  Crown,
} from 'lucide-react';

export const RoleSelectorModal: React.FC = () => {
  const {
    currentProfile,
    userAccounts,
    switchProfile,
    isRoleModalOpen,
    setIsRoleModalOpen,
    setIsUserManagementModalOpen,
    setIsPejabatModalOpen,
    canUserManageUsers,
    canUserEditPejabat,
    logout,
  } = useApp();

  const [selectedTargetId, setSelectedTargetId] = useState<string>(currentProfile.id || 'usr-superadmin-01');
  const [pinInput, setPinInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isRoleModalOpen) return null;

  const targetAdmin: AdminProfile =
    userAccounts.find((p) => p.id === selectedTargetId) || userAccounts[0];

  const handleSwitch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const result = switchProfile(selectedTargetId, pinInput);
    if (result.success) {
      setSuccessMessage(result.message);
      setTimeout(() => {
        setIsRoleModalOpen(false);
        setSuccessMessage('');
        setPinInput('');
      }, 700);
    } else {
      setErrorMessage(result.message);
    }
  };

  const handleQuickSelect = (user: AdminProfile) => {
    if (!user.id) return;
    setSelectedTargetId(user.id);
    setPinInput(user.pin);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                Ganti Akun Personel &amp; Hak Akses
              </h3>
              <p className="text-xs text-slate-300">
                Pilih profil Super Admin, Admin Bidang, atau Bendahara untuk beralih sesi
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsRoleModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Quick Management Short-bar for Super Admin / Authorized */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-2 text-slate-700">
              <UserCheck className="w-4 h-4 text-slate-500" />
              <span>
                Akun aktif saat ini: <strong className="text-slate-900">{currentProfile.name}</strong> ({currentProfile.jabatan})
              </span>
            </div>

            <div className="flex items-center gap-2">
              {canUserManageUsers && (
                <button
                  onClick={() => {
                    setIsRoleModalOpen(false);
                    setIsUserManagementModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-md shadow-xs transition cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Kelola Akun User</span>
                </button>
              )}

              {canUserEditPejabat && (
                <button
                  onClick={() => {
                    setIsRoleModalOpen(false);
                    setIsPejabatModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-md shadow-xs transition cursor-pointer"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Ubah Pejabat</span>
                </button>
              )}
            </div>
          </div>

          {/* User List Grid */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Daftar Akun Terdaftar ({userAccounts.length} Pengguna)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {userAccounts.map((p) => {
                const isSelected = selectedTargetId === p.id;
                const isCurrent = currentProfile.id === p.id;
                const roleDef = ROLE_DEFINITIONS[p.role];
                const isSuper = p.role === 'superadmin';

                return (
                  <div
                    key={p.id || p.role}
                    onClick={() => handleQuickSelect(p)}
                    className={`p-3.5 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/70 shadow-xs ring-2 ring-amber-500/30'
                        : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5 truncate">
                          {p.name}
                          {isSuper && <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                          {isCurrent && (
                            <span className="text-[10px] bg-slate-900 text-white px-1.5 py-0.2 rounded font-semibold shrink-0">
                              Aktif
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            roleDef?.badgeColor || 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {roleDef?.label || p.role}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 font-medium truncate">
                        {p.jabatan}
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1 truncate">
                          <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{p.bidang}</span>
                        </span>
                        <span className="font-mono text-slate-500 bg-slate-100 px-1 rounded shrink-0">
                          PIN: {p.pin}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PIN Input & Confirmation */}
          {targetAdmin && (
            <form onSubmit={handleSwitch} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800">
                    PIN Otorisasi untuk Akun: <span className="text-amber-700 font-extrabold">{targetAdmin.name}</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Masukkan PIN akun (Default pengujian: <span className="font-mono font-bold text-amber-700">{targetAdmin.pin}</span>)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      maxLength={10}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="PIN"
                      className="w-28 pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-mono tracking-widest text-center focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition shadow-xs cursor-pointer shrink-0 uppercase tracking-tight"
                  >
                    Beralih Akun
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-lg p-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMessage}</span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <button
            onClick={() => {
              setIsRoleModalOpen(false);
              logout();
            }}
            className="text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Sesi (Logout)</span>
          </button>

          <button
            onClick={() => setIsRoleModalOpen(false)}
            className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer px-3 py-1 bg-slate-200 hover:bg-slate-300 rounded-md transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
