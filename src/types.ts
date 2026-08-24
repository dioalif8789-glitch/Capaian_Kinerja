export type BidangType =
  | 'Pembinaan'
  | 'Intelijen'
  | 'Tindak Pidana Umum'
  | 'Tindak Pidana Khusus'
  | 'Perdata dan Tata Usaha Negara'
  | 'Pengelolaan Barang Bukti & Barang Rampasan';

export type UserRole =
  | 'superadmin' // Super Administrator: Hak Akses Tertinggi, Kelola User, Pejabat & Seluruh Sistem
  | 'bendahara' // Bendahara Pengeluaran: Full Akses Keuangan, Google Sheets, Semua Bidang
  | 'ppk' // Pejabat Pembuat Komitmen: Akses Verifikasi, Realisasi & Cetak Laporan
  | 'admin_pembinaan' // PIC Bidang Subbag Pembinaan
  | 'admin_intelijen' // PIC Bidang Intelijen
  | 'admin_pidum' // PIC Bidang Tindak Pidana Umum
  | 'admin_pidsus' // PIC Bidang Tindak Pidana Khusus
  | 'admin_datun' // PIC Bidang Perdata & Tata Usaha Negara
  | 'admin_pb3r' // PIC Bidang PB3R
  | 'operator_keuangan' // Operator / Staf Penginput Transaksi & POK
  | 'pimpinan' // Kajari / Tim Monev / Pengawas (Read-only + Analytics + Print Report)
  | 'tamu'; // Mode Tamu / Publik (Hanya Lihat & Unduh/Cetak Laporan Saja)

export interface AdminProfile {
  id?: string;
  username?: string;
  role: UserRole;
  name: string;
  jabatan: string;
  nip: string;
  pangkatGolongan?: string;
  bidang: BidangType | 'Semua Bidang';
  pin: string;
  noTelepon?: string;
  isActive?: boolean;
  canEditBidang: (bidang: BidangType) => boolean;
  canAccessGoogleSheet: boolean;
  canManageUsers?: boolean;
  canEditPejabat?: boolean;
  canManagePok?: boolean;
  canDeleteData?: boolean;
  createdAt?: string;
}

export interface PejabatItem {
  nama: string;
  gelarDepan?: string;
  gelarBelakang?: string;
  jabatan: string;
  pangkatGolongan: string;
  nip: string;
}

export interface PejabatSignaturesConfig {
  kpa: PejabatItem; // Kuasa Pengguna Anggaran (Kepala Kejaksaan Negeri)
  ppk: PejabatItem; // Pejabat Pembuat Komitmen
  ppspm: PejabatItem; // Pejabat Penandatangan SPM
  bendahara: PejabatItem; // Bendahara Pengeluaran (Adiama Septiara, S.Kom)
  kotaPenetapan: string; // e.g. "Tarakan"
  namaSatker: string; // "Kejaksaan Negeri Tarakan"
  kodeSatker: string; // "007758"
  kejatiInduk: string; // "Kejaksaan Tinggi Kalimantan Utara"
  alamatKop?: string; // "Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113"
  websiteKop?: string; // "Website: kejari-tarakan.go.id"
  emailKop?: string; // "Email :kejari.tarakan@kejaksaan.go.id"
  logoKop?: string; // Base64 Data URL atau URL gambar logo kop surat resmi
  lastUpdated?: string;
  updatedBy?: string;
}

export interface KegiatanItem {
  id: string;
  kodeKegiatan: string; // e.g. "005.01.WA.1066.EAA.001"
  namaBidang: BidangType;
  namaKegiatan: string;
  paguAwal: number; // In Rupiah (Pagu DIPA Induk)
  paguSetelahRevisi: number; // In Rupiah (Pagu DIPA Revisi)
  realisasiAnggaran: number; // In Rupiah
  targetOutput: number;
  satuanTarget: string; // "Laporan", "Perkara", "Kegiatan", "Dokumen", "Layanan"
  realisasiTargetOutput: number;
  keterangan: string;
  kendala?: string;
  triwulanTarget?: 'TW I' | 'TW II' | 'TW III' | 'TW IV' | 'Tahunan';
  lastUpdated: string;
  updatedBy: string;
}

export interface GoogleSheetConfig {
  sheetUrl: string;
  sheetId: string;
  sheetName: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  apiKey?: string;
  webAppUrl?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SYNC_SHEET' | 'REVISION';
  kegiatanId?: string;
  kodeKegiatan?: string;
  details: string;
}

export interface BidangStats {
  bidang: BidangType;
  totalKegiatan: number;
  totalPaguAwal: number;
  totalPaguRevisi: number;
  totalRealisasi: number;
  persentaseRealisasi: number;
  totalSisa: number;
  rataRataCapaianOutput: number;
}

export type JenisBelanjaType = '51 Belanja Pegawai' | '52 Belanja Barang' | '53 Belanja Modal';

export interface PokItemKertasKerja {
  id: string;
  kodeProgram: string; // e.g. "005.01.WA" Program Dukungan Manajemen
  namaProgram: string;
  kodeKegiatan: string; // e.g. "1066"
  namaKegiatan: string;
  kodeKro: string; // e.g. "1066.EAA"
  namaKro: string;
  kodeRo: string; // e.g. "1066.EAA.001"
  namaRo: string;
  kodeKomponen: string; // e.g. "051"
  namaKomponen: string;
  kodeSubKomponen: string; // e.g. "A"
  namaSubKomponen: string;
  kodeAkun: string; // e.g. "521111"
  namaAkun: string;
  jenisBelanja: JenisBelanjaType;
  uraianItem: string;
  volume: number;
  satuan: string;
  hargaSatuan: number;
  totalPagu: number; // volume * hargaSatuan
  realisasi: number;
  sisa: number;
  bidang: BidangType;
  sumberDana: 'RM' | 'PNBP' | 'PL';
  statusBlokir: boolean;
  triwulanTarget?: 'TW I' | 'TW II' | 'TW III' | 'TW IV' | 'Tahunan';
  catatanSbm?: string;
  keterangan?: string;
  lastUpdated?: string;
  updatedBy?: string;
}

export interface PokKertasKerjaSummary {
  totalPagu: number;
  totalRealisasi: number;
  totalSisa: number;
  persenRealisasi: number;
  paguBelanjaPegawai: number;
  realisasiBelanjaPegawai: number;
  paguBelanjaBarang: number;
  realisasiBelanjaBarang: number;
  paguBelanjaModal: number;
  realisasiBelanjaModal: number;
  totalItem: number;
  totalItemBlokir: number;
}

export type KategoriPertanyaan =
  | 'Realisasi Anggaran'
  | 'POK / RKA Kertas Kerja'
  | 'Revisi Pagu & Pergeseran'
  | 'SPJ & Pembayaran'
  | 'IKPA & Capaian Output'
  | 'Akun / Hak Akses'
  | 'Lainnya';

export interface ConsultationQuestion {
  id: string;
  namaPenanya: string;
  nipOrKontak?: string;
  jabatan: string;
  bidang: BidangType | 'Semua Bidang' | 'Umum / Eksternal';
  kategori: KategoriPertanyaan;
  judul: string;
  pertanyaan: string;
  urgensi: 'Biasa' | 'Penting' | 'Mendesak';
  timestamp: string;
  status: 'Menunggu Tanggapan' | 'Dalam Proses' | 'Terjawab';
  tanggapanAdmin?: string;
  dijawabOleh?: string;
  tanggalDijawab?: string;
}

export interface FAQItem {
  id: string;
  pertanyaan: string;
  jawaban: string;
  kategori: KategoriPertanyaan;
  dasarHukum?: string;
}

export interface AdminWaContactConfig {
  phoneNumber: string; // e.g. "6282154326900"
  displayNumber: string; // e.g. "0821-5432-6900"
  namaPetugas: string; // e.g. "Sri Wahyuni, S.E. (Bendahara Pengeluaran)"
  jabatan: string; // e.g. "Admin Keuangan & Bendahara Pengeluaran Kejari Tarakan"
  jamLayanan: string; // e.g. "Senin - Jumat: 08.00 - 16.00 WITA"
  lokasiRuang?: string;
  keterangan?: string;
  lastUpdated?: string;
  updatedBy?: string;
}

