import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  KegiatanItem,
  AdminProfile,
  UserRole,
  BidangType,
  GoogleSheetConfig,
  AuditLog,
  BidangStats,
  PokItemKertasKerja,
  PokKertasKerjaSummary,
  PejabatSignaturesConfig,
  ConsultationQuestion,
  FAQItem,
  AdminWaContactConfig,
} from '../types';
import {
  INITIAL_USER_ACCOUNTS,
  INITIAL_SUPER_ADMIN,
  GUEST_PROFILE,
  DEFAULT_PEJABAT_SIGNATURES,
  ROLE_DEFINITIONS,
  INITIAL_KEGIATAN_LIST,
  INITIAL_CONSULTATIONS,
  INITIAL_FAQ_LIST,
  ADMIN_WHATSAPP_CONTACT,
} from '../data/initialData';
import { INITIAL_POK_KERTAS_KERJA } from '../data/pokInitialData';
import { calculateActualPercent, parseSpreadsheetText } from '../utils/formatters';

export type MainViewType = 'dashboard' | 'pok_rka';

interface AppContextType {
  // Navigation
  activeMainView: MainViewType;
  setActiveMainView: (view: MainViewType) => void;

  // User & Auth
  isAuthenticated: boolean;
  isGuest: boolean;
  login: (identifier: string, pin: string, rememberMe?: boolean) => { success: boolean; message: string };
  logout: () => void;
  loginAsGuest: () => void;
  lastLoginTime: string | null;
  currentProfile: AdminProfile;
  allProfiles: AdminProfile[];
  switchProfile: (userIdOrRole: string, pinInput?: string) => { success: boolean; message: string };
  isRoleModalOpen: boolean;
  setIsRoleModalOpen: (open: boolean) => void;

  // User Management (Super Admin & Authorized)
  userAccounts: AdminProfile[];
  addUser: (user: Omit<AdminProfile, 'id' | 'createdAt'>) => { success: boolean; message: string };
  updateUser: (id: string, updated: Partial<AdminProfile>) => { success: boolean; message: string };
  deleteUser: (id: string) => { success: boolean; message: string };
  toggleUserStatus: (id: string) => { success: boolean; message: string };
  resetUserPin: (id: string, newPin: string) => { success: boolean; message: string };
  resetToInitialUsers: () => void;
  isUserManagementModalOpen: boolean;
  setIsUserManagementModalOpen: (open: boolean) => void;

  // Pejabat Penandatangan Management (Authorized Users Only)
  pejabatSignatures: PejabatSignaturesConfig;
  updatePejabatSignatures: (config: Partial<PejabatSignaturesConfig>) => { success: boolean; message: string };
  resetPejabatSignatures: () => void;
  isPejabatModalOpen: boolean;
  setIsPejabatModalOpen: (open: boolean) => void;

  // Data & Filters
  kegiatanList: KegiatanItem[];
  filteredKegiatanList: KegiatanItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedBidang: BidangType | 'Semua';
  setSelectedBidang: (b: BidangType | 'Semua') => void;
  selectedTriwulan: string;
  setSelectedTriwulan: (tw: string) => void;
  selectedStatusFilter: string;
  setSelectedStatusFilter: (st: string) => void;

  // CRUD Operations
  addKegiatan: (item: Omit<KegiatanItem, 'id' | 'lastUpdated' | 'updatedBy'>) => void;
  updateKegiatan: (item: KegiatanItem) => void;
  deleteKegiatan: (id: string) => void;
  quickUpdateRealisasi: (
    id: string,
    realisasiAnggaran: number,
    realisasiTargetOutput: number,
    keterangan?: string
  ) => void;
  resetToInitialData: () => void;

  // POK & RKA Kertas Kerja Operations
  pokList: PokItemKertasKerja[];
  addPokItem: (item: Omit<PokItemKertasKerja, 'id' | 'lastUpdated' | 'updatedBy'>) => void;
  updatePokItem: (id: string, updated: Partial<PokItemKertasKerja>) => void;
  deletePokItem: (id: string) => void;
  resetPokData: () => void;
  pokSummary: PokKertasKerjaSummary;
  canUserEditPokItem: (item: PokItemKertasKerja) => boolean;

  // Google Sheet Integration (Bendahara & Super Admin Exclusive)
  googleSheetConfig: GoogleSheetConfig;
  updateGoogleSheetConfig: (config: Partial<GoogleSheetConfig>) => void;
  syncGoogleSheet: (manualRows?: KegiatanItem[]) => Promise<{ success: boolean; count?: number; message: string }>;
  isSheetModalOpen: boolean;
  setIsSheetModalOpen: (open: boolean) => void;
  importSheetData: (rawText: string) => { success: boolean; count: number; message: string };

  // Modals & UI States
  editingKegiatan: KegiatanItem | null;
  setEditingKegiatan: (item: KegiatanItem | null) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
  isAiModalOpen: boolean;
  setIsAiModalOpen: (open: boolean) => void;
  isAuditModalOpen: boolean;
  setIsAuditModalOpen: (open: boolean) => void;
  isPrintViewOpen: boolean;
  setIsPrintViewOpen: (open: boolean) => void;
  isKonsultasiModalOpen: boolean;
  setIsKonsultasiModalOpen: (open: boolean) => void;

  // Konsultasi & Kolom Pertanyaan Keuangan & WhatsApp Admin
  questionsList: ConsultationQuestion[];
  faqList: FAQItem[];
  adminWaContact: AdminWaContactConfig;
  updateAdminWaContact: (config: Partial<AdminWaContactConfig>) => { success: boolean; message: string };
  resetAdminWaContact: () => void;
  addQuestion: (
    q: Omit<ConsultationQuestion, 'id' | 'timestamp' | 'status'>
  ) => { success: boolean; message: string; questionId: string };
  answerQuestion: (id: string, tanggapan: string) => { success: boolean; message: string };
  deleteQuestion: (id: string) => { success: boolean; message: string };

  // Audit Logs
  auditLogs: AuditLog[];
  clearAuditLogs: () => void;

  // Global Aggregate Statistics
  totalPaguAwal: number;
  totalPaguRevisi: number;
  totalRealisasiAnggaran: number;
  totalSisaAnggaran: number;
  persentaseRealisasiKeseluruhan: number;
  rataRataCapaianOutputKeseluruhan: number;
  bidangStatsList: BidangStats[];

  // Permission Checkers
  canUserEditItem: (item: KegiatanItem) => boolean;
  canUserAccessSheet: boolean;
  canUserManageUsers: boolean;
  canUserEditPejabat: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  KEGIATAN: 'kejari_tarakan_kegiatan_v1',
  POK_KERTAS_KERJA: 'kejari_tarakan_pok_kertas_kerja_v1',
  SHEET_CONFIG: 'kejari_tarakan_sheet_config_v1',
  ACTIVE_USER_ID: 'kejari_tarakan_active_user_id_v2',
  ACTIVE_ROLE: 'kejari_tarakan_active_role_v2',
  USER_ACCOUNTS: 'kejari_tarakan_user_accounts_v2',
  PEJABAT_SIGNATURES: 'kejari_tarakan_pejabat_signatures_v2',
  AUDIT_LOGS: 'kejari_tarakan_audit_logs_v1',
  AUTH_STATUS: 'kejari_tarakan_auth_status_v1',
  LAST_LOGIN: 'kejari_tarakan_last_login_v1',
  MAIN_VIEW: 'kejari_tarakan_active_main_view_v1',
  QUESTIONS: 'kejari_tarakan_questions_v2',
  ADMIN_WA_CONTACT: 'kejari_tarakan_admin_wa_contact_v2',
};

const DEFAULT_SHEET_CONFIG: GoogleSheetConfig = {
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?usp=sharing',
  sheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
  sheetName: 'Realisasi_Anggaran_Tarakan',
  autoSync: false,
  lastSyncedAt: '2026-08-20 08:30',
  syncStatus: 'idle',
  webAppUrl: '',
};

// Helper to attach functional canEditBidang checker and default properties
const enrichUserWithPermissions = (user: AdminProfile): AdminProfile => {
  const roleDef = ROLE_DEFINITIONS[user.role] || ROLE_DEFINITIONS.admin_pembinaan;
  return {
    ...user,
    isActive: user.isActive !== false,
    canEditBidang: (bidang: BidangType) => {
      if (user.role === 'superadmin' || user.role === 'bendahara' || user.role === 'ppk' || user.role === 'operator_keuangan') {
        return true;
      }
      if (user.role === 'pimpinan' || user.role === 'tamu') {
        return false;
      }
      if (user.bidang === 'Semua Bidang') return true;
      return user.bidang === bidang;
    },
    canAccessGoogleSheet: user.canAccessGoogleSheet ?? roleDef.defaultCanAccessGoogleSheet,
    canManageUsers: user.canManageUsers ?? (user.role === 'superadmin'),
    canEditPejabat: user.canEditPejabat ?? (user.role === 'superadmin' || user.role === 'bendahara' || user.role === 'ppk'),
    canManagePok: user.canManagePok ?? roleDef.defaultCanManagePok,
    canDeleteData: user.canDeleteData ?? roleDef.defaultCanDeleteData,
  };
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Main View Navigation (Dashboard vs POK/RKA Kertas Kerja)
  const [activeMainView, setActiveMainView] = useState<MainViewType>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MAIN_VIEW);
    return (saved as MainViewType) || 'dashboard';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MAIN_VIEW, activeMainView);
  }, [activeMainView]);

  // User Accounts State (Super Admin & Created Staff)
  const [userAccounts, setUserAccounts] = useState<AdminProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER_ACCOUNTS);
      if (saved) {
        const parsed: AdminProfile[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Merge with initial accounts to ensure all default accounts and fields (like noTelepon, username) are intact
          const merged = parsed.map((item) => {
            const initialMatch = INITIAL_USER_ACCOUNTS.find(
              (init) => (init.id && init.id === item.id) || (init.role === item.role && item.role !== 'admin_pembinaan')
            );
            const upgradedName = item.name === 'Sri Wahyuni, S.E.' ? 'Adiama Septiara, S.Kom' : (item.name || initialMatch?.name);
            return enrichUserWithPermissions({
              ...initialMatch,
              ...item,
              name: upgradedName || 'Pegawai Kejari',
              noTelepon: item.noTelepon || initialMatch?.noTelepon || '0812-5401-8899',
            });
          });

          // Also ensure superadmin is present if deleted/missing
          if (!merged.some((u) => u.role === 'superadmin')) {
            merged.unshift(enrichUserWithPermissions(INITIAL_SUPER_ADMIN));
          }
          return merged;
        }
      }
    } catch (e) {
      console.error('Failed to load user accounts from storage', e);
    }
    return INITIAL_USER_ACCOUNTS.map(enrichUserWithPermissions);
  });

  // Official Signatures (Pejabat Penandatangan)
  const [pejabatSignatures, setPejabatSignatures] = useState<PejabatSignaturesConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PEJABAT_SIGNATURES);
      if (saved) {
        const parsed: PejabatSignaturesConfig = JSON.parse(saved);
        // Ensure new satker code & bendahara updates are applied if previously stored
        return {
          ...DEFAULT_PEJABAT_SIGNATURES,
          ...parsed,
          kodeSatker: parsed.kodeSatker === '690558' ? '007758' : (parsed.kodeSatker || '007758'),
          kpa: {
            ...DEFAULT_PEJABAT_SIGNATURES.kpa,
            ...parsed.kpa,
            jabatan:
              !parsed.kpa?.jabatan || parsed.kpa.jabatan.includes('(Kuasa Pengguna Anggaran)')
                ? 'Kepala Kejaksaan Negeri Tarakan selaku Kuasa Pengguna Anggaran'
                : parsed.kpa.jabatan,
          },
          bendahara: {
            ...DEFAULT_PEJABAT_SIGNATURES.bendahara,
            ...parsed.bendahara,
            nama:
              !parsed.bendahara?.nama || parsed.bendahara?.nama.toUpperCase().includes('SRI WAHYUNI')
                ? 'Adiama Septiara, S.Kom'
                : parsed.bendahara.nama,
            gelarBelakang:
              !parsed.bendahara?.gelarBelakang || parsed.bendahara?.gelarBelakang === 'S.E.'
                ? 'S.Kom'
                : parsed.bendahara.gelarBelakang,
          },
          alamatKop: parsed.alamatKop || DEFAULT_PEJABAT_SIGNATURES.alamatKop,
          websiteKop: parsed.websiteKop || DEFAULT_PEJABAT_SIGNATURES.websiteKop,
          emailKop: parsed.emailKop || DEFAULT_PEJABAT_SIGNATURES.emailKop,
          logoKop: parsed.logoKop || DEFAULT_PEJABAT_SIGNATURES.logoKop,
        };
      }
    } catch (e) {
      console.error('Failed to load pejabat signatures from storage', e);
    }
    return DEFAULT_PEJABAT_SIGNATURES;
  });

  // Active User / Auth State
  const [activeUserId, setActiveUserId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID) || 'usr-superadmin-01';
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_ROLE);
    return (saved as UserRole) || 'superadmin';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const savedAuth = localStorage.getItem(STORAGE_KEYS.AUTH_STATUS);
    return savedAuth === 'true';
  });

  const [lastLoginTime, setLastLoginTime] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.LAST_LOGIN) || '2026-08-20 08:00';
  });

  const isGuest = currentRole === 'tamu';

  // Resolved Current Profile
  const currentProfile = useMemo<AdminProfile>(() => {
    if (isGuest) return GUEST_PROFILE;
    const found = userAccounts.find((u) => u.id === activeUserId || u.role === currentRole);
    if (found) return enrichUserWithPermissions(found);
    return enrichUserWithPermissions(userAccounts[0] || INITIAL_SUPER_ADMIN);
  }, [isGuest, activeUserId, currentRole, userAccounts]);

  const allProfiles = useMemo(() => {
    return [...userAccounts, GUEST_PROFILE];
  }, [userAccounts]);

  // Persist User Accounts & Pejabat
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(userAccounts));
  }, [userAccounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PEJABAT_SIGNATURES, JSON.stringify(pejabatSignatures));
  }, [pejabatSignatures]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, activeUserId);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, currentRole);
  }, [activeUserId, currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUTH_STATUS, isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    if (lastLoginTime) {
      localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, lastLoginTime);
    }
  }, [lastLoginTime]);

  // Modals state
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isUserManagementModalOpen, setIsUserManagementModalOpen] = useState(false);
  const [isPejabatModalOpen, setIsPejabatModalOpen] = useState(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isPrintViewOpen, setIsPrintViewOpen] = useState(false);
  const [isKonsultasiModalOpen, setIsKonsultasiModalOpen] = useState(false);
  const [editingKegiatan, setEditingKegiatan] = useState<KegiatanItem | null>(null);

  // Konsultasi / Kolom Pertanyaan Data
  const [questionsList, setQuestionsList] = useState<ConsultationQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load questions data', e);
    }
    return INITIAL_CONSULTATIONS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questionsList));
  }, [questionsList]);

  // WhatsApp Admin Contact Config
  const [adminWaContact, setAdminWaContact] = useState<AdminWaContactConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_WA_CONTACT);
      if (saved) {
        const parsed: AdminWaContactConfig = JSON.parse(saved);
        return {
          ...ADMIN_WHATSAPP_CONTACT,
          ...parsed,
          namaPetugas:
            !parsed.namaPetugas || parsed.namaPetugas.includes('Sri Wahyuni')
              ? ADMIN_WHATSAPP_CONTACT.namaPetugas
              : parsed.namaPetugas,
        };
      }
    } catch (e) {
      console.error('Failed to load admin WA contact data', e);
    }
    return ADMIN_WHATSAPP_CONTACT;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_WA_CONTACT, JSON.stringify(adminWaContact));
  }, [adminWaContact]);

  // Kegiatan Data
  const [kegiatanList, setKegiatanList] = useState<KegiatanItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.KEGIATAN);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load local data', e);
    }
    return INITIAL_KEGIATAN_LIST;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.KEGIATAN, JSON.stringify(kegiatanList));
  }, [kegiatanList]);

  // POK / RKA Kertas Kerja Data
  const [pokList, setPokList] = useState<PokItemKertasKerja[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POK_KERTAS_KERJA);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load local POK data', e);
    }
    return INITIAL_POK_KERTAS_KERJA;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.POK_KERTAS_KERJA, JSON.stringify(pokList));
  }, [pokList]);

  // Google Sheet Config
  const [googleSheetConfig, setGoogleSheetConfig] = useState<GoogleSheetConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHEET_CONFIG);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SHEET_CONFIG;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SHEET_CONFIG, JSON.stringify(googleSheetConfig));
  }, [googleSheetConfig]);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'log-1',
        timestamp: '2026-08-20 08:30:12',
        actor: 'Adiama Septiara, S.Kom (Super Administrator)',
        role: 'superadmin',
        action: 'SYNC_SHEET',
        details: 'Sistem Informasi Pemantauan Capaian Kinerja & POK DIPA TA 2026 Kejaksaan Negeri Tarakan siap digunakan.',
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBidang, setSelectedBidang] = useState<BidangType | 'Semua'>('Semua');
  const [selectedTriwulan, setSelectedTriwulan] = useState('Semua');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('Semua');

  // Add Log Helper
  const addLog = (
    action: AuditLog['action'],
    details: string,
    kegiatanId?: string,
    kodeKegiatan?: string
  ) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: `${currentProfile.name} (${currentProfile.jabatan})`,
      role: currentProfile.role,
      action,
      kegiatanId,
      kodeKegiatan,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev.slice(0, 99)]);
  };

  // Login Handler: Supports Username, NIP Pegawai (18 digit), User ID, or Role matching with registered password/PIN
  const login = (identifier: string, pinOrPassword: string, rememberMe: boolean = true): { success: boolean; message: string } => {
    const rawId = (identifier || '').trim();
    const cleanId = rawId.toLowerCase();
    const cleanNipDigits = rawId.replace(/[\s.-]/g, '');

    if (!rawId) {
      return { success: false, message: 'Silakan masukkan Username atau NIP Pegawai Anda.' };
    }

    if (!pinOrPassword) {
      return { success: false, message: 'Silakan masukkan Password / PIN akun Anda.' };
    }

    // Find target in userAccounts
    const target = userAccounts.find((u) => {
      const uId = (u.id || '').toLowerCase();
      const uUsername = (u.username || '').toLowerCase();
      const uRole = (u.role || '').toLowerCase();
      const uNipClean = (u.nip || '').replace(/[\s.-]/g, '');
      const uName = (u.name || '').toLowerCase();

      // 1. Direct username match
      if (uUsername && uUsername === cleanId) return true;

      // 2. Direct NIP match (clean digits)
      if (cleanNipDigits.length >= 4 && (uNipClean === cleanNipDigits || uNipClean.endsWith(cleanNipDigits))) return true;

      // 3. User ID or Role match
      if (uId === cleanId || uRole === cleanId) return true;

      // 4. Exact or close name match
      if (uName === cleanId) return true;

      // 5. Common aliases
      if (cleanId === 'admin_keuangan' && (u.role === 'superadmin' || u.role === 'bendahara')) return true;
      if (cleanId === 'bendahara' && (u.role === 'superadmin' || u.role === 'bendahara')) return true;
      if (cleanId === 'pembinaan' && u.role === 'admin_pembinaan') return true;
      if ((cleanId === 'intel' || cleanId === 'intelijen') && u.role === 'admin_intelijen') return true;
      if (cleanId === 'pidum' && u.role === 'admin_pidum') return true;
      if (cleanId === 'pidsus' && u.role === 'admin_pidsus') return true;
      if (cleanId === 'datun' && u.role === 'admin_datun') return true;
      if (cleanId === 'pb3r' && u.role === 'admin_pb3r') return true;
      if (cleanId === 'kajari' && u.role === 'pimpinan') return true;
      if ((cleanId === 'operator' || cleanId === 'staf_keuangan') && u.role === 'operator_keuangan') return true;

      return false;
    });

    if (!target) {
      return {
        success: false,
        message: 'Username atau NIP Pegawai tidak terdaftar dalam sistem. Periksa kembali atau gunakan fitur Lupa Password.',
      };
    }

    if (target.isActive === false) {
      return {
        success: false,
        message: 'Akun pegawai ini sedang dinonaktifkan oleh Super Administrator. Silakan hubungi admin.',
      };
    }

    // Verify Password / PIN for registered user accounts (except guest mode)
    if (target.role !== 'tamu') {
      const targetPin = (target.pin || '').trim();
      const enteredPin = pinOrPassword.trim();
      if (enteredPin !== targetPin) {
        return {
          success: false,
          message: 'Password akun yang Anda masukkan salah. Silakan periksa kembali atau ajukan reset password ke WhatsApp Admin.',
        };
      }
    }

    const assignedId = target.id || `usr-${target.role}`;
    setActiveUserId(assignedId);
    setCurrentRole(target.role);
    setIsAuthenticated(true);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setLastLoginTime(nowStr);

    try {
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.AUTH_STATUS, 'true');
        localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, assignedId);
        localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, target.role);
        localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, nowStr);
      }
    } catch (err) {
      console.warn('LocalStorage save failed:', err);
    }

    addLog(
      'UPDATE',
      `Login berhasil: "${target.name}" [NIP: ${target.nip}] - Role: ${target.role} (${target.bidang})`
    );

    return { success: true, message: `Login berhasil! Selamat datang, ${target.name}.` };
  };

  // WhatsApp Admin Contact Management
  const updateAdminWaContact = (config: Partial<AdminWaContactConfig>): { success: boolean; message: string } => {
    let cleanPhone = (config.phoneNumber || adminWaContact.phoneNumber).replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '62' + cleanPhone.slice(1);
    } else if (cleanPhone && !cleanPhone.startsWith('62')) {
      cleanPhone = '62' + cleanPhone;
    }

    const updated: AdminWaContactConfig = {
      ...adminWaContact,
      ...config,
      phoneNumber: cleanPhone || adminWaContact.phoneNumber,
      displayNumber: config.displayNumber || (config.phoneNumber ? config.phoneNumber : adminWaContact.displayNumber),
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: currentProfile.name || 'Admin',
    };

    setAdminWaContact(updated);
    addLog('UPDATE', `Memperbarui nomor kontak WhatsApp Admin Keuangan: ${updated.displayNumber} (${updated.namaPetugas})`);
    return { success: true, message: 'Nomor dan data kontak Admin WhatsApp berhasil diperbarui!' };
  };

  const resetAdminWaContact = () => {
    setAdminWaContact(ADMIN_WHATSAPP_CONTACT);
    addLog('REVISION', 'Mereset kontak Admin WhatsApp ke konfigurasi standar.');
  };

  // Logout Handler
  const logout = () => {
    addLog('UPDATE', `Pengguna ${currentProfile.name} [${currentProfile.jabatan}] keluar dari sistem (Logout)`);
    setIsAuthenticated(false);
    localStorage.setItem(STORAGE_KEYS.AUTH_STATUS, 'false');
  };

  // Login as Guest / Mode Tamu (Read-Only & Download Laporan)
  const loginAsGuest = () => {
    setCurrentRole('tamu');
    setActiveUserId('usr-guest-00');
    setIsAuthenticated(true);
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setLastLoginTime(nowStr);
    localStorage.setItem(STORAGE_KEYS.AUTH_STATUS, 'true');
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, 'tamu');
    addLog('UPDATE', 'Masuk sebagai Pengguna Tamu / Publik (Mode Lihat & Download Laporan Saja)');
  };

  // Switch Profile / User Switch
  const switchProfile = (userIdOrRole: string, pinInput?: string): { success: boolean; message: string } => {
    const target = userAccounts.find((u) => u.id === userIdOrRole || u.role === userIdOrRole);
    if (!target) return { success: false, message: 'Akun profil tidak ditemukan' };

    if (target.isActive === false) {
      return { success: false, message: 'Akun ini dinonaktifkan oleh Super Admin.' };
    }

    if (pinInput !== undefined && pinInput.trim() !== '' && target.role !== 'tamu' && target.role !== 'pimpinan') {
      if (pinInput.trim() !== target.pin) {
        return { success: false, message: 'PIN otorisasi salah. Silakan coba lagi.' };
      }
    }

    setActiveUserId(target.id || `usr-${target.role}`);
    setCurrentRole(target.role);
    setIsAuthenticated(true);
    addLog(
      'UPDATE',
      `Beralih akun menjadi ${target.name} [${target.jabatan}] - Hak Akses: ${target.bidang}`
    );
    return { success: true, message: `Berhasil beralih akun sebagai ${target.name}` };
  };

  // ================= USER MANAGEMENT CRUD (SUPER ADMIN) =================
  const addUser = (userData: Omit<AdminProfile, 'id' | 'createdAt'>): { success: boolean; message: string } => {
    if (!currentProfile.canManageUsers && currentProfile.role !== 'superadmin') {
      return { success: false, message: 'Anda tidak memiliki kewenangan untuk menambah pengguna baru.' };
    }

    const username = (userData.username || userData.name.toLowerCase().replace(/[^a-z0-9]/g, '_')).trim();
    
    // Check duplicates
    const exists = userAccounts.some(
      (u) => (u.username && u.username.toLowerCase() === username.toLowerCase()) || (userData.nip && userData.nip !== '-' && u.nip === userData.nip)
    );

    if (exists) {
      return { success: false, message: `User dengan username '${username}' atau NIP tersebut sudah ada.` };
    }

    const newId = `usr-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const roleDef = ROLE_DEFINITIONS[userData.role] || ROLE_DEFINITIONS.admin_pembinaan;

    const newUser: AdminProfile = enrichUserWithPermissions({
      ...userData,
      id: newId,
      username,
      isActive: true,
      createdAt: new Date().toISOString().slice(0, 10),
      canAccessGoogleSheet: userData.canAccessGoogleSheet ?? roleDef.defaultCanAccessGoogleSheet,
      canManageUsers: userData.canManageUsers ?? (userData.role === 'superadmin'),
      canEditPejabat: userData.canEditPejabat ?? roleDef.defaultCanEditPejabat,
      canManagePok: userData.canManagePok ?? roleDef.defaultCanManagePok,
      canDeleteData: userData.canDeleteData ?? roleDef.defaultCanDeleteData,
      canEditBidang: () => true,
    });

    setUserAccounts((prev) => [...prev, newUser]);
    addLog('CREATE', `Super Admin menambahkan pengguna baru: "${newUser.name}" (Role: ${newUser.role}, Bidang: ${newUser.bidang})`, newUser.id);
    return { success: true, message: `User ${newUser.name} berhasil ditambahkan dan dapat login menggunakan PIN.` };
  };

  const updateUser = (id: string, updated: Partial<AdminProfile>): { success: boolean; message: string } => {
    if (!currentProfile.canManageUsers && currentProfile.role !== 'superadmin') {
      return { success: false, message: 'Anda tidak memiliki kewenangan untuk mengubah data pengguna.' };
    }

    setUserAccounts((prev) =>
      prev.map((user) => {
        if (user.id === id) {
          const merged = { ...user, ...updated };
          return enrichUserWithPermissions(merged);
        }
        return user;
      })
    );

    addLog('UPDATE', `Super Admin memperbarui data pengguna ID: ${id}`);
    return { success: true, message: 'Data pengguna berhasil diperbarui.' };
  };

  const deleteUser = (id: string): { success: boolean; message: string } => {
    if (!currentProfile.canManageUsers && currentProfile.role !== 'superadmin') {
      return { success: false, message: 'Anda tidak memiliki kewenangan untuk menghapus pengguna.' };
    }

    const targetIndex = userAccounts.findIndex(
      (u) => u.id === id || (u.id === undefined && u.role === id) || u.username === id
    );

    if (targetIndex === -1) {
      return { success: false, message: 'Pengguna tidak ditemukan dalam sistem.' };
    }

    const target = userAccounts[targetIndex];

    if (target.role === 'superadmin' && userAccounts.filter((u) => u.role === 'superadmin').length <= 1) {
      return { success: false, message: 'Akun Super Admin Utama tidak boleh dihapus demi keamanan sistem.' };
    }

    if (target.id === currentProfile.id || target.role === currentProfile.role && currentProfile.role === 'superadmin') {
      // If deleting the active user but other superadmin exists, verify
      const otherSuper = userAccounts.find((u) => u.role === 'superadmin' && u.id !== target.id);
      if (otherSuper && otherSuper.id) {
        setActiveUserId(otherSuper.id);
      }
    }

    const updatedList = userAccounts.filter((_, idx) => idx !== targetIndex);
    setUserAccounts(updatedList);
    try {
      localStorage.setItem(STORAGE_KEYS.USER_ACCOUNTS, JSON.stringify(updatedList));
    } catch (e) {
      console.error('Failed to save updated users to localStorage', e);
    }

    addLog('DELETE', `Super Admin menghapus pengguna: "${target.name}" (${target.jabatan})`);
    return { success: true, message: `Akun pengguna "${target.name}" berhasil dihapus dari sistem.` };
  };

  const toggleUserStatus = (id: string): { success: boolean; message: string } => {
    const target = userAccounts.find((u) => u.id === id);
    if (!target) return { success: false, message: 'Pengguna tidak ditemukan.' };

    if (target.role === 'superadmin') {
      return { success: false, message: 'Status Super Admin tidak dapat dinonaktifkan.' };
    }

    const nextStatus = target.isActive === false ? true : false;
    setUserAccounts((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: nextStatus } : u))
    );

    addLog('UPDATE', `Super Admin mengubah status akun "${target.name}" menjadi ${nextStatus ? 'AKTIF' : 'NONAKTIF'}`);
    return { success: true, message: `Akun ${target.name} sekarang ${nextStatus ? 'Aktif' : 'Dinonaktifkan'}.` };
  };

  const resetUserPin = (id: string, newPin: string): { success: boolean; message: string } => {
    if (!newPin || newPin.trim().length < 4) {
      return { success: false, message: 'PIN minimal 4 digit angka.' };
    }

    setUserAccounts((prev) =>
      prev.map((u) => (u.id === id ? { ...u, pin: newPin.trim() } : u))
    );

    addLog('UPDATE', `Super Admin mereset PIN untuk user ID: ${id}`);
    return { success: true, message: 'PIN pengguna berhasil diubah.' };
  };

  const resetToInitialUsers = () => {
    setUserAccounts(INITIAL_USER_ACCOUNTS.map(enrichUserWithPermissions));
    addLog('REVISION', 'Super Admin mereset seluruh daftar pengguna ke konfigurasi standar.');
  };

  // ================= PEJABAT PENANDATANGAN (AUTHORIZED USERS) =================
  const updatePejabatSignatures = (config: Partial<PejabatSignaturesConfig>): { success: boolean; message: string } => {
    if (!currentProfile.canEditPejabat && currentProfile.role !== 'superadmin' && currentProfile.role !== 'bendahara') {
      return { success: false, message: 'Anda tidak memiliki hak otorisasi untuk mengubah pejabat penandatangan.' };
    }

    const updated: PejabatSignaturesConfig = {
      ...pejabatSignatures,
      ...config,
      lastUpdated: new Date().toISOString().slice(0, 10),
      updatedBy: currentProfile.name,
    };

    setPejabatSignatures(updated);
    addLog('UPDATE', `Pejabat penandatangan resmi diperbarui oleh ${currentProfile.name} [KPA: ${updated.kpa.nama}, PPK: ${updated.ppk.nama}, Bendahara: ${updated.bendahara.nama}]`);
    return { success: true, message: 'Struktur pejabat penandatangan resmi berhasil diperbarui dan diterapkan ke seluruh dokumen cetak.' };
  };

  const resetPejabatSignatures = () => {
    setPejabatSignatures(DEFAULT_PEJABAT_SIGNATURES);
    addLog('REVISION', 'Mereset struktur pejabat penandatangan ke pejabat standar Kejari Tarakan.');
  };

  // Permission checkers
  const canUserEditItem = (item: KegiatanItem): boolean => {
    if (isGuest || currentProfile.role === 'tamu' || currentProfile.role === 'pimpinan') return false;
    if (currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara' || currentProfile.role === 'ppk' || currentProfile.role === 'operator_keuangan') {
      return true;
    }
    return currentProfile.canEditBidang(item.namaBidang);
  };

  const canUserAccessSheet = !isGuest && (currentProfile.canAccessGoogleSheet || currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara');
  const canUserManageUsers = !isGuest && (currentProfile.canManageUsers || currentProfile.role === 'superadmin');
  const canUserEditPejabat = !isGuest && (currentProfile.canEditPejabat || currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara');

  // Kegiatan CRUD
  const addKegiatan = (item: Omit<KegiatanItem, 'id' | 'lastUpdated' | 'updatedBy'>) => {
    const newItem: KegiatanItem = {
      ...item,
      id: `keg-${Date.now()}`,
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: `${currentProfile.name} (${currentProfile.role === 'superadmin' ? 'Super Admin' : currentProfile.role === 'bendahara' ? 'Bendahara' : item.namaBidang})`,
    };

    setKegiatanList((prev) => [newItem, ...prev]);
    addLog(
      'CREATE',
      `Menambahkan kegiatan baru: "${newItem.namaKegiatan}" (${newItem.kodeKegiatan}) pada Bidang ${newItem.namaBidang} dengan Pagu Revisi Rp ${newItem.paguSetelahRevisi.toLocaleString('id-ID')}`,
      newItem.id,
      newItem.kodeKegiatan
    );
  };

  const updateKegiatan = (item: KegiatanItem) => {
    const updatedItem: KegiatanItem = {
      ...item,
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: `${currentProfile.name} (${currentProfile.role === 'superadmin' ? 'Super Admin' : currentProfile.role === 'bendahara' ? 'Bendahara' : item.namaBidang})`,
    };

    setKegiatanList((prev) => prev.map((k) => (k.id === item.id ? updatedItem : k)));
    addLog(
      'UPDATE',
      `Memperbarui data kegiatan: "${item.namaKegiatan}" (${item.kodeKegiatan}) - Realisasi Rp ${item.realisasiAnggaran.toLocaleString('id-ID')}, Output: ${item.realisasiTargetOutput}/${item.targetOutput} ${item.satuanTarget}`,
      item.id,
      item.kodeKegiatan
    );
  };

  const deleteKegiatan = (id: string) => {
    const target = kegiatanList.find((k) => k.id === id);
    if (!target) return;

    setKegiatanList((prev) => prev.filter((k) => k.id !== id));
    addLog(
      'DELETE',
      `Menghapus kegiatan: "${target.namaKegiatan}" (${target.kodeKegiatan}) dari Bidang ${target.namaBidang}`,
      target.id,
      target.kodeKegiatan
    );
  };

  const quickUpdateRealisasi = (
    id: string,
    realisasiAnggaran: number,
    realisasiTargetOutput: number,
    keterangan?: string
  ) => {
    const target = kegiatanList.find((k) => k.id === id);
    if (!target) return;

    const updatedItem: KegiatanItem = {
      ...target,
      realisasiAnggaran,
      realisasiTargetOutput,
      keterangan: keterangan !== undefined ? keterangan : target.keterangan,
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: `${currentProfile.name} (Update Cepat)`,
    };

    setKegiatanList((prev) => prev.map((k) => (k.id === id ? updatedItem : k)));
    addLog(
      'UPDATE',
      `Update cepat realisasi "${target.namaKegiatan}": Anggaran menjadi Rp ${realisasiAnggaran.toLocaleString('id-ID')}, Output ${realisasiTargetOutput}/${target.targetOutput}`,
      target.id,
      target.kodeKegiatan
    );
  };

  const resetToInitialData = () => {
    setKegiatanList(INITIAL_KEGIATAN_LIST);
    addLog('REVISION', 'Mereset data kegiatan kembali ke dataset awal DIPA TA 2026 Kejari Tarakan');
  };

  // Google Sheet Sync & Import
  const updateGoogleSheetConfig = (newConfig: Partial<GoogleSheetConfig>) => {
    setGoogleSheetConfig((prev) => ({ ...prev, ...newConfig }));
    addLog('UPDATE', `Memperbarui konfigurasi Google Spreadsheet (${newConfig.sheetUrl ? 'URL diubah' : 'Pengaturan diperbarui'})`);
  };

  const syncGoogleSheet = async (manualRows?: KegiatanItem[]): Promise<{ success: boolean; count?: number; message: string }> => {
    setGoogleSheetConfig((prev) => ({ ...prev, syncStatus: 'syncing' }));

    try {
      if (manualRows && manualRows.length > 0) {
        setKegiatanList(manualRows);
        const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
        setGoogleSheetConfig((prev) => ({
          ...prev,
          lastSyncedAt: timestamp,
          syncStatus: 'success',
        }));
        addLog(
          'SYNC_SHEET',
          `Sinkronisasi ${manualRows.length} data DIPA dari Spreadsheet berhasil diterapkan secara real-time.`
        );
        return {
          success: true,
          count: manualRows.length,
          message: `Berhasil menyinkronkan ${manualRows.length} baris data DIPA dari spreadsheet.`,
        };
      }

      await new Promise((r) => setTimeout(r, 600));
      const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
      setGoogleSheetConfig((prev) => ({
        ...prev,
        lastSyncedAt: timestamp,
        syncStatus: 'success',
      }));

      addLog('SYNC_SHEET', 'Sinkronisasi berkala dengan Google Spreadsheet selesai.');
      return { success: true, count: kegiatanList.length, message: 'Sinkronisasi berhasil.' };
    } catch (e: any) {
      setGoogleSheetConfig((prev) => ({ ...prev, syncStatus: 'error' }));
      return { success: false, message: e.message || 'Gagal menyinkronkan data.' };
    }
  };

  const importSheetData = (rawText: string): { success: boolean; count: number; message: string } => {
    const parsed = parseSpreadsheetText(rawText, currentProfile.name);
    if (!parsed || parsed.length === 0) {
      return {
        success: false,
        count: 0,
        message: 'Tidak ada baris data valid yang terdeteksi dari teks yang disalin.',
      };
    }

    setKegiatanList(parsed);
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
    setGoogleSheetConfig((prev) => ({
      ...prev,
      lastSyncedAt: timestamp,
      syncStatus: 'success',
    }));

    addLog('SYNC_SHEET', `Mengimpor ${parsed.length} baris data dari tabel spreadsheet ke sistem DIPA.`);
    return {
      success: true,
      count: parsed.length,
      message: `Berhasil mengimpor dan memperbarui ${parsed.length} kegiatan DIPA secara instan!`,
    };
  };

  // POK / RKA Operations
  const addPokItem = (item: Omit<PokItemKertasKerja, 'id' | 'lastUpdated' | 'updatedBy'>) => {
    const newItem: PokItemKertasKerja = {
      ...item,
      id: `pok-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedBy: currentProfile.name,
    };

    setPokList((prev) => [newItem, ...prev]);
    addLog(
      'CREATE',
      `Menambah rincian belanja kertas kerja POK: [${newItem.kodeAkun}] ${newItem.uraianItem} (Pagu: Rp ${newItem.totalPagu.toLocaleString('id-ID')})`,
      newItem.id,
      newItem.kodeAkun
    );
  };

  const updatePokItem = (id: string, updated: Partial<PokItemKertasKerja>) => {
    setPokList((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const merged = { ...item, ...updated };
          const volume = Number(merged.volume) || 0;
          const hargaSatuan = Number(merged.hargaSatuan) || 0;
          const totalPagu = volume * hargaSatuan;
          const realisasi = Number(merged.realisasi) || 0;
          const sisa = totalPagu - realisasi;

          return {
            ...merged,
            volume,
            hargaSatuan,
            totalPagu,
            realisasi,
            sisa,
            lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
            updatedBy: currentProfile.name,
          };
        }
        return item;
      })
    );

    addLog('UPDATE', `Memperbarui rincian belanja kertas kerja POK ID: ${id}`);
  };

  const deletePokItem = (id: string) => {
    const target = pokList.find((p) => p.id === id);
    if (!target) return;

    setPokList((prev) => prev.filter((p) => p.id !== id));
    addLog('DELETE', `Menghapus item kertas kerja POK: [${target.kodeAkun}] ${target.uraianItem}`);
  };

  const resetPokData = () => {
    setPokList(INITIAL_POK_KERTAS_KERJA);
    addLog('REVISION', 'Mereset data Rincian Kertas Kerja POK/RKA ke dataset standar DIPA TA 2026 Kejari Tarakan');
  };

  const canUserEditPokItem = (item: PokItemKertasKerja): boolean => {
    if (isGuest || currentProfile.role === 'tamu' || currentProfile.role === 'pimpinan') return false;
    if (currentProfile.role === 'superadmin' || currentProfile.role === 'bendahara' || currentProfile.role === 'ppk' || currentProfile.role === 'operator_keuangan') {
      return true;
    }
    return currentProfile.canEditBidang(item.bidang);
  };

  // POK Summary Metrics Calculation
  const pokSummary = useMemo<PokKertasKerjaSummary>(() => {
    let totalPagu = 0;
    let totalRealisasi = 0;
    let paguBelanjaPegawai = 0;
    let realisasiBelanjaPegawai = 0;
    let paguBelanjaBarang = 0;
    let realisasiBelanjaBarang = 0;
    let paguBelanjaModal = 0;
    let realisasiBelanjaModal = 0;
    let totalItemBlokir = 0;

    pokList.forEach((item) => {
      totalPagu += item.totalPagu || 0;
      totalRealisasi += item.realisasi || 0;

      if (item.statusBlokir) {
        totalItemBlokir += 1;
      }

      if (item.jenisBelanja.startsWith('51') || item.kodeAkun.startsWith('51')) {
        paguBelanjaPegawai += item.totalPagu || 0;
        realisasiBelanjaPegawai += item.realisasi || 0;
      } else if (item.jenisBelanja.startsWith('52') || item.kodeAkun.startsWith('52')) {
        paguBelanjaBarang += item.totalPagu || 0;
        realisasiBelanjaBarang += item.realisasi || 0;
      } else if (item.jenisBelanja.startsWith('53') || item.kodeAkun.startsWith('53')) {
        paguBelanjaModal += item.totalPagu || 0;
        realisasiBelanjaModal += item.realisasi || 0;
      }
    });

    const totalSisa = totalPagu - totalRealisasi;
    const persenRealisasi = totalPagu > 0 ? (totalRealisasi / totalPagu) * 100 : 0;

    return {
      totalPagu,
      totalRealisasi,
      totalSisa,
      persenRealisasi,
      paguBelanjaPegawai,
      realisasiBelanjaPegawai,
      paguBelanjaBarang,
      realisasiBelanjaBarang,
      paguBelanjaModal,
      realisasiBelanjaModal,
      totalItem: pokList.length,
      totalItemBlokir,
    };
  }, [pokList]);

  // Aggregate stats
  const totalPaguAwal = useMemo(() => {
    return kegiatanList.reduce((acc, curr) => acc + (curr.paguAwal || 0), 0);
  }, [kegiatanList]);

  const totalPaguRevisi = useMemo(() => {
    return kegiatanList.reduce((acc, curr) => acc + (curr.paguSetelahRevisi || curr.paguAwal || 0), 0);
  }, [kegiatanList]);

  const totalRealisasiAnggaran = useMemo(() => {
    return kegiatanList.reduce((acc, curr) => acc + (curr.realisasiAnggaran || 0), 0);
  }, [kegiatanList]);

  const totalSisaAnggaran = useMemo(() => {
    return totalPaguRevisi - totalRealisasiAnggaran;
  }, [totalPaguRevisi, totalRealisasiAnggaran]);

  const persentaseRealisasiKeseluruhan = useMemo(() => {
    return totalPaguRevisi > 0 ? calculateActualPercent(totalRealisasiAnggaran, totalPaguRevisi) : 0;
  }, [totalRealisasiAnggaran, totalPaguRevisi]);

  const rataRataCapaianOutputKeseluruhan = useMemo(() => {
    if (kegiatanList.length === 0) return 0;
    const sum = kegiatanList.reduce((acc, curr) => {
      const p = curr.targetOutput > 0 ? (curr.realisasiTargetOutput / curr.targetOutput) * 100 : 0;
      return acc + Math.min(p, 100);
    }, 0);
    return Math.round((sum / kegiatanList.length) * 10) / 10;
  }, [kegiatanList]);

  const bidangStatsList = useMemo<BidangStats[]>(() => {
    const map: Record<BidangType, { items: KegiatanItem[] }> = {
      Pembinaan: { items: [] },
      Intelijen: { items: [] },
      'Tindak Pidana Umum': { items: [] },
      'Tindak Pidana Khusus': { items: [] },
      'Perdata dan Tata Usaha Negara': { items: [] },
      'Pengelolaan Barang Bukti & Barang Rampasan': { items: [] },
    };

    kegiatanList.forEach((k) => {
      if (map[k.namaBidang]) {
        map[k.namaBidang].items.push(k);
      }
    });

    return (Object.keys(map) as BidangType[]).map((bidang) => {
      const items = map[bidang].items;
      const tPaguAwal = items.reduce((a, b) => a + b.paguAwal, 0);
      const tPaguRevisi = items.reduce((a, b) => a + (b.paguSetelahRevisi || b.paguAwal || 0), 0);
      const tRealisasi = items.reduce((a, b) => a + b.realisasiAnggaran, 0);
      const tSisa = tPaguRevisi - tRealisasi;
      const persen = tPaguRevisi > 0 ? (tRealisasi / tPaguRevisi) * 100 : 0;
      const sumOutput = items.reduce((a, b) => {
        const p = b.targetOutput > 0 ? (b.realisasiTargetOutput / b.targetOutput) * 100 : 0;
        return a + Math.min(p, 100);
      }, 0);
      const avgOutput = items.length > 0 ? Math.round((sumOutput / items.length) * 10) / 10 : 0;

      return {
        bidang,
        totalKegiatan: items.length,
        totalPaguAwal: tPaguAwal,
        totalPaguRevisi: tPaguRevisi,
        totalRealisasi: tRealisasi,
        persentaseRealisasi: persen,
        totalSisa: tSisa,
        rataRataCapaianOutput: avgOutput,
      };
    });
  }, [kegiatanList]);

  // Filtered Kegiatan List
  const filteredKegiatanList = useMemo(() => {
    return kegiatanList.filter((item) => {
      // Bidang filter
      if (selectedBidang !== 'Semua' && item.namaBidang !== selectedBidang) {
        return false;
      }
      // Triwulan filter
      if (selectedTriwulan !== 'Semua' && item.triwulanTarget !== selectedTriwulan) {
        return false;
      }
      // Status filter
      if (selectedStatusFilter !== 'Semua') {
        const pagu = item.paguSetelahRevisi || item.paguAwal || 0;
        const persen = pagu > 0 ? (item.realisasiAnggaran / pagu) * 100 : 0;
        if (selectedStatusFilter === 'Belum Serap' && persen > 0) return false;
        if (selectedStatusFilter === 'Kurang' && (persen === 0 || persen >= 50)) return false;
        if (selectedStatusFilter === 'Sedang' && (persen < 50 || persen >= 80)) return false;
        if (selectedStatusFilter === 'Tinggi' && persen < 80) return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchKode = item.kodeKegiatan.toLowerCase().includes(q);
        const matchNama = item.namaKegiatan.toLowerCase().includes(q);
        const matchBidang = item.namaBidang.toLowerCase().includes(q);
        const matchKet = (item.keterangan || '').toLowerCase().includes(q);
        return matchKode || matchNama || matchBidang || matchKet;
      }
      return true;
    });
  }, [kegiatanList, selectedBidang, selectedTriwulan, selectedStatusFilter, searchQuery]);

  const clearAuditLogs = () => {
    setAuditLogs([]);
  };

  // Question / Consultation Handlers
  const addQuestion = (
    q: Omit<ConsultationQuestion, 'id' | 'timestamp' | 'status'>
  ): { success: boolean; message: string; questionId: string } => {
    const questionId = `q-${Date.now()}`;
    const newQuestion: ConsultationQuestion = {
      ...q,
      id: questionId,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'Menunggu Tanggapan',
    };

    setQuestionsList((prev) => [newQuestion, ...prev]);

    // Audit log
    addLog(
      'CREATE',
      `Pertanyaan/Konsultasi baru diajukan oleh ${q.namaPenanya} (${q.bidang}): "${q.judul}"`
    );

    return {
      success: true,
      message: 'Pertanyaan berhasil diajukan dan tercatat di sistem.',
      questionId,
    };
  };

  const answerQuestion = (id: string, tanggapan: string): { success: boolean; message: string } => {
    if (!tanggapan.trim()) {
      return { success: false, message: 'Tanggapan tidak boleh kosong.' };
    }

    setQuestionsList((prev) =>
      prev.map((q) => {
        if (q.id === id) {
          return {
            ...q,
            status: 'Terjawab',
            tanggapanAdmin: tanggapan.trim(),
            dijawabOleh: `${currentProfile.name} (${currentProfile.jabatan.split('(')[0].trim()})`,
            tanggalDijawab: new Date().toISOString().replace('T', ' ').slice(0, 16),
          };
        }
        return q;
      })
    );

    addLog('UPDATE', `Memberikan tanggapan resmi pada pertanyaan ID: ${id}`);

    return { success: true, message: 'Tanggapan berhasil disimpan.' };
  };

  const deleteQuestion = (id: string): { success: boolean; message: string } => {
    setQuestionsList((prev) => prev.filter((q) => q.id !== id));
    addLog('DELETE', `Menghapus data pertanyaan/konsultasi ID: ${id}`);
    return { success: true, message: 'Pertanyaan berhasil dihapus.' };
  };

  return (
    <AppContext.Provider
      value={{
        activeMainView,
        setActiveMainView,
        isAuthenticated,
        isGuest,
        login,
        logout,
        loginAsGuest,
        lastLoginTime,
        currentProfile,
        allProfiles,
        switchProfile,
        isRoleModalOpen,
        setIsRoleModalOpen,

        // User Management & Pejabat
        userAccounts,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        resetUserPin,
        resetToInitialUsers,
        isUserManagementModalOpen,
        setIsUserManagementModalOpen,

        pejabatSignatures,
        updatePejabatSignatures,
        resetPejabatSignatures,
        isPejabatModalOpen,
        setIsPejabatModalOpen,

        // Data & Filters
        kegiatanList,
        filteredKegiatanList,
        searchQuery,
        setSearchQuery,
        selectedBidang,
        setSelectedBidang,
        selectedTriwulan,
        setSelectedTriwulan,
        selectedStatusFilter,
        setSelectedStatusFilter,
        addKegiatan,
        updateKegiatan,
        deleteKegiatan,
        quickUpdateRealisasi,
        resetToInitialData,
        pokList,
        addPokItem,
        updatePokItem,
        deletePokItem,
        resetPokData,
        pokSummary,
        canUserEditPokItem,
        googleSheetConfig,
        updateGoogleSheetConfig,
        syncGoogleSheet,
        isSheetModalOpen,
        setIsSheetModalOpen,
        importSheetData,
        editingKegiatan,
        setEditingKegiatan,
        isAddModalOpen,
        setIsAddModalOpen,
        isAiModalOpen,
        setIsAiModalOpen,
        isAuditModalOpen,
        setIsAuditModalOpen,
        isPrintViewOpen,
        setIsPrintViewOpen,
        isKonsultasiModalOpen,
        setIsKonsultasiModalOpen,

        // Consultation & FAQ & WhatsApp
        questionsList,
        faqList: INITIAL_FAQ_LIST,
        adminWaContact,
        updateAdminWaContact,
        resetAdminWaContact,
        addQuestion,
        answerQuestion,
        deleteQuestion,

        auditLogs,
        clearAuditLogs,
        totalPaguAwal,
        totalPaguRevisi,
        totalRealisasiAnggaran,
        totalSisaAnggaran,
        persentaseRealisasiKeseluruhan,
        rataRataCapaianOutputKeseluruhan,
        bidangStatsList,
        canUserEditItem,
        canUserAccessSheet,
        canUserManageUsers,
        canUserEditPejabat,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
