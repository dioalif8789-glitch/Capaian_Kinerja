import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, BidangType, AdminProfile } from '../types';
import { ROLE_DEFINITIONS } from '../data/initialData';
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  KeyRound,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  X,
  AlertCircle,
  Search,
  Lock,
  Building2,
  Award,
  FileSpreadsheet,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  FileSignature,
  Crown,
} from 'lucide-react';

const BIDANG_OPTIONS: (BidangType | 'Semua Bidang')[] = [
  'Semua Bidang',
  'Pembinaan',
  'Intelijen',
  'Tindak Pidana Umum',
  'Tindak Pidana Khusus',
  'Perdata dan Tata Usaha Negara',
  'Pengelolaan Barang Bukti & Barang Rampasan',
];

export const UserManagementModal: React.FC = () => {
  const {
    isUserManagementModalOpen,
    setIsUserManagementModalOpen,
    userAccounts,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resetUserPin,
    resetToInitialUsers,
    currentProfile,
  } = useApp();

  const [searchFilter, setSearchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // In-app Delete Confirmation Modal State
  const [userToDelete, setUserToDelete] = useState<AdminProfile | null>(null);
  const [isResetAllConfirmOpen, setIsResetAllConfirmOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formNip, setFormNip] = useState('');
  const [formNoTelepon, setFormNoTelepon] = useState('');
  const [formPangkat, setFormPangkat] = useState('');
  const [formJabatan, setFormJabatan] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('admin_pembinaan');
  const [formBidang, setFormBidang] = useState<BidangType | 'Semua Bidang'>('Pembinaan');
  const [formPin, setFormPin] = useState('1234');
  const [formCanEditPejabat, setFormCanEditPejabat] = useState(false);
  const [formCanAccessSheet, setFormCanAccessSheet] = useState(false);
  const [formCanManageUsers, setFormCanManageUsers] = useState(false);
  const [formCanDeleteData, setFormCanDeleteData] = useState(false);

  // Feedback State
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [pinModalUser, setPinModalUser] = useState<AdminProfile | null>(null);
  const [newPinInput, setNewPinInput] = useState('');

  if (!isUserManagementModalOpen) return null;

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleOpenAddForm = () => {
    setEditingUserId(null);
    setFormName('');
    setFormUsername('');
    setFormNip('');
    setFormNoTelepon('');
    setFormPangkat('');
    setFormJabatan('');
    setFormRole('admin_pembinaan');
    setFormBidang('Pembinaan');
    setFormPin('1234');
    setFormCanEditPejabat(false);
    setFormCanAccessSheet(false);
    setFormCanManageUsers(false);
    setFormCanDeleteData(false);
    setIsFormOpen(true);
  };

  const handleRoleChangeInForm = (role: UserRole) => {
    setFormRole(role);
    const def = ROLE_DEFINITIONS[role];
    if (def) {
      setFormBidang(def.defaultBidang);
      setFormCanEditPejabat(def.defaultCanEditPejabat);
      setFormCanAccessSheet(def.defaultCanAccessGoogleSheet);
      setFormCanManageUsers(def.defaultCanManageUsers);
      setFormCanDeleteData(def.defaultCanDeleteData);
    }
  };

  const handleOpenEditForm = (user: AdminProfile) => {
    setEditingUserId(user.id || user.username || user.role);
    setFormName(user.name);
    setFormUsername(user.username || '');
    setFormNip(user.nip || '');
    setFormNoTelepon(user.noTelepon || '');
    setFormPangkat(user.pangkatGolongan || '');
    setFormJabatan(user.jabatan || '');
    setFormRole(user.role);
    setFormBidang(user.bidang);
    setFormPin(user.pin);
    setFormCanEditPejabat(!!user.canEditPejabat);
    setFormCanAccessSheet(!!user.canAccessGoogleSheet);
    setFormCanManageUsers(!!user.canManageUsers);
    setFormCanDeleteData(!!user.canDeleteData);
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      showNotification('error', 'Nama lengkap wajib diisi.');
      return;
    }

    if (!formPin || formPin.trim().length < 4) {
      showNotification('error', 'PIN otorisasi minimal 4 digit angka.');
      return;
    }

    if (editingUserId) {
      const res = updateUser(editingUserId, {
        name: formName.trim(),
        username: formUsername.trim() || undefined,
        nip: formNip.trim() || '-',
        noTelepon: formNoTelepon.trim() || undefined,
        pangkatGolongan: formPangkat.trim() || undefined,
        jabatan: formJabatan.trim(),
        role: formRole,
        bidang: formBidang,
        pin: formPin.trim(),
        canEditPejabat: formCanEditPejabat,
        canAccessGoogleSheet: formCanAccessSheet,
        canManageUsers: formCanManageUsers,
        canDeleteData: formCanDeleteData,
      });

      if (res.success) {
        showNotification('success', res.message);
        setIsFormOpen(false);
      } else {
        showNotification('error', res.message);
      }
    } else {
      const res = addUser({
        name: formName.trim(),
        username: formUsername.trim() || formName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        nip: formNip.trim() || '-',
        noTelepon: formNoTelepon.trim() || undefined,
        pangkatGolongan: formPangkat.trim() || undefined,
        jabatan: formJabatan.trim() || ROLE_DEFINITIONS[formRole]?.label || 'Pengguna',
        role: formRole,
        bidang: formBidang,
        pin: formPin.trim(),
        isActive: true,
        canEditPejabat: formCanEditPejabat,
        canAccessGoogleSheet: formCanAccessSheet,
        canManageUsers: formCanManageUsers,
        canDeleteData: formCanDeleteData,
        canEditBidang: () => true,
      });

      if (res.success) {
        showNotification('success', res.message);
        setIsFormOpen(false);
      } else {
        showNotification('error', res.message);
      }
    }
  };

  const handleConfirmDeleteUser = () => {
    if (!userToDelete) return;
    const targetId = userToDelete.id || userToDelete.username || userToDelete.role;
    const res = deleteUser(targetId);
    if (res.success) {
      showNotification('success', res.message);
      setUserToDelete(null);
    } else {
      showNotification('error', res.message);
      setUserToDelete(null);
    }
  };

  const handleToggleStatus = (user: AdminProfile) => {
    const targetId = user.id || user.username || user.role;
    const res = toggleUserStatus(targetId);
    if (res.success) {
      showNotification('success', res.message);
    } else {
      showNotification('error', res.message);
    }
  };

  const handleSaveResetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalUser) return;
    const targetId = pinModalUser.id || pinModalUser.username || pinModalUser.role;
    if (newPinInput.length < 4) {
      showNotification('error', 'PIN baru minimal 4 karakter.');
      return;
    }

    const res = resetUserPin(targetId, newPinInput);
    if (res.success) {
      showNotification('success', `PIN untuk ${pinModalUser.name} berhasil diubah menjadi: ${newPinInput}`);
      setPinModalUser(null);
      setNewPinInput('');
    } else {
      showNotification('error', res.message);
    }
  };

  const filteredUsers = userAccounts.filter((user) => {
    const q = searchFilter.toLowerCase();
    const matchSearch =
      user.name.toLowerCase().includes(q) ||
      (user.username && user.username.toLowerCase().includes(q)) ||
      (user.nip && user.nip.includes(q)) ||
      user.jabatan.toLowerCase().includes(q) ||
      user.bidang.toLowerCase().includes(q);

    if (roleFilter !== 'all' && user.role !== roleFilter) {
      return false;
    }

    return matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[96vh] sm:max-h-[92vh] overflow-hidden flex flex-col border border-slate-200 animate-in fade-in zoom-in duration-150 my-auto">
        
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-4 sm:px-6 py-3.5 sm:py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-tight">
                  Manajemen Pengguna
                </h3>
                <span className="px-1.5 sm:px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] sm:text-[11px] font-bold">
                  Super Admin
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 line-clamp-1">
                Kelola akun personel, pembagian role, PIN login &amp; hak akses DIPA
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsUserManagementModalOpen(false)}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition cursor-pointer shrink-0"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div
            className={`px-4 sm:px-6 py-2.5 text-xs font-semibold flex items-center justify-between border-b ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span className="leading-snug">{notification.message}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-slate-500 hover:text-slate-800 p-1">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Toolbar & Filter Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-3.5 sm:px-6 py-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Cari nama, NIP, jabatan..."
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">Semua Role ({userAccounts.length})</option>
              <option value="superadmin">Super Admin</option>
              <option value="bendahara">Bendahara</option>
              <option value="ppk">PPK</option>
              <option value="admin_pembinaan">PIC Pembinaan</option>
              <option value="admin_intelijen">PIC Intelijen</option>
              <option value="admin_pidum">PIC Pidum</option>
              <option value="admin_pidsus">PIC Pidsus</option>
              <option value="admin_datun">PIC Datun</option>
              <option value="admin_pb3r">PIC PB3R</option>
              <option value="pimpinan">Pimpinan / Kajari</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenAddForm}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition cursor-pointer min-h-[38px] sm:min-h-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah User</span>
            </button>
            <button
              onClick={() => setIsResetAllConfirmOpen(true)}
              title="Reset ke akun standar Kejari Tarakan"
              className="p-2 sm:p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs transition cursor-pointer min-h-[38px] sm:min-h-0 min-w-[38px] sm:min-w-0 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3">
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total User</span>
              <p className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{userAccounts.length}</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 sm:p-3">
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Akun Aktif</span>
              <p className="text-lg sm:text-xl font-black text-emerald-800 mt-0.5">
                {userAccounts.filter((u) => u.isActive !== false).length}
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 sm:p-3">
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-800 uppercase tracking-wider">Akses Pejabat</span>
              <p className="text-lg sm:text-xl font-black text-amber-900 mt-0.5">
                {userAccounts.filter((u) => u.canEditPejabat || u.role === 'superadmin' || u.role === 'bendahara').length}
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 sm:p-3">
              <span className="text-[10px] sm:text-[11px] font-bold text-blue-700 uppercase tracking-wider">PIC Bidang</span>
              <p className="text-lg sm:text-xl font-black text-blue-900 mt-0.5">
                {userAccounts.filter((u) => u.role.startsWith('admin_')).length}
              </p>
            </div>
          </div>

          {/* MOBILE CARD VIEW (Optimized for Handphone) */}
          <div className="sm:hidden space-y-3">
            {filteredUsers.length === 0 ? (
              <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                Tidak ada data pengguna yang cocok.
              </div>
            ) : (
              filteredUsers.map((user) => {
                const roleDef = ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS.admin_pembinaan;
                const isSuper = user.role === 'superadmin';
                const isSelf = user.id === currentProfile.id;

                return (
                  <div
                    key={user.id || user.username || user.role}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 text-xs">{user.name}</span>
                          {isSuper && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-black border border-amber-300">
                              ROOT
                            </span>
                          )}
                          {isSelf && (
                            <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">{user.jabatan}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          NIP: <span className="font-mono">{user.nip || '-'}</span>
                          {user.username && <span className="ml-1.5 text-slate-600 bg-slate-100 px-1 rounded">@{user.username}</span>}
                        </p>
                      </div>

                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          roleDef.badgeColor || 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {roleDef.label.split('(')[0]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1 text-slate-600 font-semibold">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{user.bidang}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setPinModalUser(user);
                            setNewPinInput(user.pin);
                          }}
                          className="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded text-slate-700 font-mono text-[10px] border border-slate-200 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3 text-slate-500" />
                          <span>{user.pin ? `PIN: ••••` : 'Tanpa PIN'}</span>
                        </button>

                        <button
                          onClick={() => !isSuper && handleToggleStatus(user)}
                          disabled={isSuper}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            user.isActive !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-slate-100 text-slate-500 border-slate-300'
                          }`}
                        >
                          {user.isActive !== false ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </div>
                    </div>

                    {/* Permissions tags */}
                    <div className="flex flex-wrap items-center gap-1">
                      {user.canEditPejabat && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[9px] font-bold">
                          Ubah Pejabat
                        </span>
                      )}
                      {user.canAccessGoogleSheet && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold">
                          Google Sheet
                        </span>
                      )}
                      {user.canManageUsers && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[9px] font-bold">
                          Kelola User
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => handleOpenEditForm(user)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold transition cursor-pointer min-h-[38px]"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-amber-700" />
                        <span>Edit User</span>
                      </button>

                      {!isSuper && (
                        <button
                          onClick={() => setUserToDelete(user)}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition cursor-pointer min-h-[38px]"
                          title="Hapus Akun User"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* DESKTOP TABLE VIEW */}
          <div className="hidden sm:block border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Nama &amp; Jabatan Personel</th>
                  <th className="py-3 px-3">Role &amp; Bidang Akses</th>
                  <th className="py-3 px-3 text-center">Hak Khusus</th>
                  <th className="py-3 px-3 text-center">PIN Login</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Tidak ada data pengguna yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const roleDef = ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS.admin_pembinaan;
                    const isSelf = user.id === currentProfile.id;
                    const isSuper = user.role === 'superadmin';

                    return (
                      <tr key={user.id || user.username || user.role} className="hover:bg-slate-50 transition">
                        {/* Name & NIP & Phone */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            {user.name}
                            {isSuper && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-black border border-amber-300">
                                ROOT
                              </span>
                            )}
                            {isSelf && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                                Anda
                              </span>
                            )}
                          </div>
                          <div className="text-slate-500 text-[11px]">{user.jabatan}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2">
                            <span>NIP: <span className="font-mono text-slate-700">{user.nip || '-'}</span></span>
                            {user.username && (
                              <span className="font-mono text-slate-600 bg-slate-100 px-1 rounded">
                                @{user.username}
                              </span>
                            )}
                            {user.noTelepon && (
                              <span className="text-emerald-700 font-mono font-medium">
                                WA: {user.noTelepon}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Role & Bidang */}
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold shadow-2xs ${
                              roleDef.badgeColor || 'bg-slate-200 text-slate-800'
                            }`}
                          >
                            {roleDef.label}
                          </span>
                          <div className="text-slate-600 font-semibold text-[11px] mt-1 flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            <span>{user.bidang}</span>
                          </div>
                        </td>

                        {/* Special Permissions */}
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap items-center justify-center gap-1">
                            {user.canEditPejabat && (
                              <span
                                className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold"
                                title="Memiliki hak untuk mengubah struktur Pejabat Penandatangan Resmi"
                              >
                                Edit Pejabat
                              </span>
                            )}
                            {user.canAccessGoogleSheet && (
                              <span
                                className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold"
                                title="Akses Integrasi Google Spreadsheet"
                              >
                                Spreadsheet
                              </span>
                            )}
                            {user.canManageUsers && (
                              <span
                                className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold"
                                title="Kewenangan Manajemen Pengguna"
                              >
                                Kelola User
                              </span>
                            )}
                            {!user.canEditPejabat && !user.canAccessGoogleSheet && !user.canManageUsers && (
                              <span className="text-slate-400 text-[11px] italic">Standar Bidang</span>
                            )}
                          </div>
                        </td>

                        {/* PIN */}
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => {
                              setPinModalUser(user);
                              setNewPinInput(user.pin);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs border border-slate-200 cursor-pointer transition"
                            title="Klik untuk ubah PIN"
                          >
                            <KeyRound className="w-3 h-3 text-slate-500" />
                            <span>{user.pin ? `••••` : 'Tanpa PIN'}</span>
                          </button>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => !isSuper && handleToggleStatus(user)}
                            disabled={isSuper}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition ${
                              user.isActive !== false
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-500 border-slate-300 hover:bg-slate-200'
                            } ${isSuper ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'}`}
                          >
                            {user.isActive !== false ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Aktif</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 text-slate-400" />
                                <span>Nonaktif</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEditForm(user)}
                              className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded transition cursor-pointer"
                              title="Edit Detail Pengguna & Hak Akses"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {!isSuper && (
                              <button
                                onClick={() => setUserToDelete(user)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                                title="Hapus Pengguna"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Info Card on Role Hierarchy */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 sm:p-4 text-xs text-slate-800 space-y-1.5 sm:space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Panduan Pengelolaan Akun Kejaksaan Negeri Tarakan:</span>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Super Admin memiliki kewenangan penuh untuk mendaftarkan personel baru, mengatur PIC bidang DIPA/POK, memberikan izin integrasi <strong>Google Spreadsheet</strong>, serta memberikan hak otorisasi untuk <strong>mengubah pejabat penandatangan resmi (KPA, PPK, PPSPM, Bendahara)</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between text-xs text-slate-500">
          <span>Total {userAccounts.length} akun terdaftar</span>
          <button
            onClick={() => setIsUserManagementModalOpen(false)}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>

      {/* SUB-MODAL: In-App Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 border border-slate-200 animate-in fade-in zoom-in duration-150 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Konfirmasi Hapus Pengguna
                </h4>
                <p className="text-xs text-slate-500">Tindakan ini akan menghapus akun secara permanen.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Nama:</span>
                <span className="font-bold text-slate-900">{userToDelete.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Jabatan:</span>
                <span className="text-slate-700">{userToDelete.jabatan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Bidang:</span>
                <span className="text-slate-700">{userToDelete.bidang}</span>
              </div>
              {userToDelete.nip && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">NIP:</span>
                  <span className="font-mono text-slate-700">{userToDelete.nip}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus akun ini dari sistem SIMK DIPA Kejari Tarakan? Pengguna bersangkutan tidak akan dapat login lagi.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer min-h-[40px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUser}
                className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer shadow-sm flex items-center gap-1.5 min-h-[40px]"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Hapus Pengguna</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL: Reset All Users Confirmation */}
      {isResetAllConfirmOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 border border-slate-200 animate-in fade-in zoom-in duration-150 space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  Reset Daftar Pengguna
                </h4>
                <p className="text-xs text-slate-500">Kembalikan akun ke setelan standar Kejari Tarakan.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Tindakan ini akan mengembalikan daftar pengguna dan hak akses ke konfigurasi awal standar Kejaksaan Negeri Tarakan.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsResetAllConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer min-h-[40px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  resetToInitialUsers();
                  showNotification('success', 'Daftar pengguna berhasil dikembalikan ke akun standar.');
                  setIsResetAllConfirmOpen(false);
                }}
                className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer shadow-sm min-h-[40px]"
              >
                Ya, Reset User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL: Add / Edit User Form */}
      {isFormOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[94vh] sm:max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 animate-in fade-in zoom-in duration-150 my-auto">
            <div className="bg-slate-900 px-5 sm:px-6 py-3.5 text-white flex items-center justify-between border-b border-amber-500">
              <h4 className="text-sm font-bold flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-amber-400" />
                <span>{editingUserId ? 'Edit Data Pengguna & Hak Akses' : 'Tambah Pengguna Baru'}</span>
              </h4>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap &amp; Gelar <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Rahmat Kurniawan, S.H., M.H."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Username / ID Login
                  </label>
                  <input
                    type="text"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="contoh: admin_intel"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* NIP */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    NIP Pegawai
                  </label>
                  <input
                    type="text"
                    value={formNip}
                    onChange={(e) => setFormNip(e.target.value)}
                    placeholder="19900322 201403 1 001"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* No. HP / WhatsApp Terverifikasi */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    No. HP / WhatsApp Terverifikasi
                  </label>
                  <input
                    type="text"
                    value={formNoTelepon}
                    onChange={(e) => setFormNoTelepon(e.target.value)}
                    placeholder="Contoh: 0812-5401-8899"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* Jabatan */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Jabatan Struktural / Fungsional
                  </label>
                  <input
                    type="text"
                    value={formJabatan}
                    onChange={(e) => setFormJabatan(e.target.value)}
                    placeholder="Contoh: PIC Seksi Intelijen"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* Pangkat Golongan */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pangkat / Golongan Ruang
                  </label>
                  <input
                    type="text"
                    value={formPangkat}
                    onChange={(e) => setFormPangkat(e.target.value)}
                    placeholder="Contoh: Penata (III/c) / Jaksa Muda"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  />
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pilihan Role Kewenangan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => handleRoleChangeInForm(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  >
                    <option value="superadmin">👑 Super Admin (Akses Tertinggi)</option>
                    <option value="bendahara">💼 Bendahara Pengeluaran</option>
                    <option value="ppk">🏛️ Pejabat Pembuat Komitmen (PPK)</option>
                    <option value="admin_pembinaan">📂 Admin Subbag Pembinaan</option>
                    <option value="admin_intelijen">📂 Admin Seksi Intelijen</option>
                    <option value="admin_pidum">📂 Admin Seksi Pidum</option>
                    <option value="admin_pidsus">📂 Admin Seksi Pidsus</option>
                    <option value="admin_datun">📂 Admin Seksi Datun</option>
                    <option value="admin_pb3r">📂 Admin Seksi PB3R</option>
                    <option value="operator_keuangan">📝 Operator / Staf Keuangan</option>
                    <option value="pimpinan">📊 Pimpinan / Kajari (Read-only &amp; Monev)</option>
                  </select>
                </div>

                {/* Bidang Assignment */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Bidang Otorisasi Edit DIPA &amp; POK <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formBidang}
                    onChange={(e) => setFormBidang(e.target.value as BidangType | 'Semua Bidang')}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
                  >
                    {BIDANG_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* PIN */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    PIN Login Otorisasi (Minimal 4 Angka) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    maxLength={10}
                    required
                    value={formPin}
                    onChange={(e) => setFormPin(e.target.value)}
                    placeholder="1234"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-center tracking-widest text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    PIN ini digunakan personel bersangkutan saat memilih akun pada portal login.
                  </p>
                </div>
              </div>

              {/* Special Permissions Section */}
              <div className="mt-4 pt-4 border-t border-slate-200 space-y-2.5">
                <label className="block font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                  Hak Akses &amp; Izin Khusus:
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition">
                    <input
                      type="checkbox"
                      checked={formCanEditPejabat}
                      onChange={(e) => setFormCanEditPejabat(e.target.checked)}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <span className="font-bold text-slate-900">Ubah Pejabat Penandatangan</span>
                      <p className="text-[10px] text-slate-500">
                        Hak akses mengedit KPA, PPK, PPSPM &amp; Bendahara resmi.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition">
                    <input
                      type="checkbox"
                      checked={formCanAccessSheet}
                      onChange={(e) => setFormCanAccessSheet(e.target.checked)}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <span className="font-bold text-slate-900">Akses Google Spreadsheet</span>
                      <p className="text-[10px] text-slate-500">
                        Sinkronisasi dan import otomatis data dari Google Sheets.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition">
                    <input
                      type="checkbox"
                      checked={formCanManageUsers}
                      onChange={(e) => setFormCanManageUsers(e.target.checked)}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <span className="font-bold text-slate-900">Manajemen Pengguna</span>
                      <p className="text-[10px] text-slate-500">
                        Dapat menambah, mengubah role, dan mereset PIN user.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition">
                    <input
                      type="checkbox"
                      checked={formCanDeleteData}
                      onChange={(e) => setFormCanDeleteData(e.target.checked)}
                      className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <span className="font-bold text-slate-900">Izin Hapus Data Master</span>
                      <p className="text-[10px] text-slate-500">
                        Dapat menghapus baris kegiatan DIPA dan rincian belanja POK.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer min-h-[40px]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-sm cursor-pointer min-h-[40px]"
                >
                  {editingUserId ? 'Simpan Perubahan' : 'Tambah User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-MODAL: Reset PIN Form */}
      {pinModalUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-2 mb-3 text-slate-900">
              <KeyRound className="w-5 h-5 text-amber-500" />
              <h4 className="text-sm font-bold">Ubah / Reset PIN Otorisasi</h4>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              Masukkan PIN baru untuk akun <strong className="text-slate-900">{pinModalUser.name}</strong>:
            </p>

            <form onSubmit={handleSaveResetPin} className="space-y-3">
              <input
                type="password"
                maxLength={10}
                required
                autoFocus
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                placeholder="Masukkan 4 digit PIN baru"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-center text-lg tracking-widest focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalUser(null)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer min-h-[38px]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer min-h-[38px]"
                >
                  Simpan PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
