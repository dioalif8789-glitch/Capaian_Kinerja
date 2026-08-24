import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { KegiatanItem, PejabatSignaturesConfig } from '../types';
import { DEFAULT_PEJABAT_SIGNATURES } from '../data/initialData';
import { LOGO_KEJAKSAAN_BASE64 } from '../assets/logoBase64';
import { formatRupiah, formatPercent, calculateActualPercent } from './formatters';

export interface PdfGenerationOptions {
  kegiatanList: KegiatanItem[];
  totalPaguAwal: number;
  totalPaguRevisi: number;
  totalRealisasiAnggaran: number;
  totalSisaAnggaran: number;
  persentaseRealisasiKeseluruhan: number;
  rataRataCapaianOutputKeseluruhan: number;
  periodeDate?: string;
  filteredBidang?: string | string[];
  pejabatSignatures?: PejabatSignaturesConfig;
}

/**
 * Builds the official jsPDF instance for Kejaksaan Negeri Tarakan DIPA Report
 */
export function buildDipaPdfDoc(options: PdfGenerationOptions): jsPDF {
  const {
    kegiatanList,
    totalPaguAwal,
    totalPaguRevisi,
    totalRealisasiAnggaran,
    totalSisaAnggaran,
    persentaseRealisasiKeseluruhan,
    rataRataCapaianOutputKeseluruhan,
    periodeDate,
    filteredBidang,
    pejabatSignatures = DEFAULT_PEJABAT_SIGNATURES,
  } = options;

  const currentDateStr =
    periodeDate ||
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

  const kota = pejabatSignatures.kotaPenetapan || 'Tarakan';
  const namaSatker = (pejabatSignatures.namaSatker || 'Kejaksaan Negeri Tarakan').toUpperCase();
  const kejatiInduk = (pejabatSignatures.kejatiInduk || 'Kejaksaan Tinggi Kalimantan Utara').toUpperCase();
  const kodeSatker = pejabatSignatures.kodeSatker || '007758';
  const alamatKop =
    pejabatSignatures.alamatKop ||
    'Jl.P.Kalimantan, No.07, Kel. Kampung Satu Skip, Kec.Tarakan Tengah Kota Tarakan, Kalimantan Utara 77113';
  const websiteKop = pejabatSignatures.websiteKop || 'Website: kejari-tarakan.go.id';
  const emailKop = pejabatSignatures.emailKop || 'Email :kejari.tarakan@kejaksaan.go.id';

  // Landscape A4 (width: 297mm, height: 210mm)
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;

  // --- KOP SURAT RESMI KEJAKSAAN RI DENGAN LOGO ---
  const activeLogo = pejabatSignatures.logoKop || LOGO_KEJAKSAAN_BASE64;
  try {
    if (activeLogo) {
      const isPng = activeLogo.startsWith('data:image/png') || !activeLogo.startsWith('data:image/jpeg');
      doc.addImage(activeLogo, isPng ? 'PNG' : 'JPEG', marginX + 2, 8.5, 22, 22);
    }
  } catch (e) {
    console.warn('Could not add logo to PDF:', e);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(20, 20, 20);
  doc.text('KEJAKSAAN REPUBLIK INDONESIA', pageWidth / 2, 12.5, { align: 'center' });

  doc.setFontSize(10);
  doc.text(kejatiInduk, pageWidth / 2, 17, { align: 'center' });

  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(namaSatker, pageWidth / 2, 22, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(70, 70, 70);
  doc.text(alamatKop, pageWidth / 2, 26.5, { align: 'center' });
  doc.text(`${websiteKop} | ${emailKop} | Kode Satker: ${kodeSatker}`, pageWidth / 2, 30, {
    align: 'center',
  });

  // Double Divider Lines
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.8);
  doc.line(marginX, 33, pageWidth - marginX, 33);
  doc.setLineWidth(0.2);
  doc.line(marginX, 34, pageWidth - marginX, 34);

  // --- REPORT TITLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  
  let bidangLabel = '';
  if (Array.isArray(filteredBidang)) {
    if (filteredBidang.length > 0 && filteredBidang.length < 6) {
      bidangLabel = filteredBidang.join(', ').toUpperCase();
    }
  } else if (filteredBidang && filteredBidang !== 'Semua Bidang' && filteredBidang !== 'Semua') {
    bidangLabel = filteredBidang.toUpperCase();
  }

  const titleText = bidangLabel
    ? `LAPORAN REALISASI ANGGARAN DIPA & OUTPUT KINERJA - BIDANG: ${bidangLabel}`
    : 'LAPORAN REALISASI ANGGARAN DIPA & CAPAIAN TARGET OUTPUT KINERJA';
  
  // Wrap title if it's long
  const maxTitleWidth = pageWidth - marginX * 2;
  const splitTitle = doc.splitTextToSize(titleText, maxTitleWidth);
  const titleY = splitTitle.length > 1 ? 39 : 41;
  doc.text(splitTitle, pageWidth / 2, titleY, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  const subtitleY = splitTitle.length > 1 ? 46.5 : 45.5;
  doc.text(`Tahun Anggaran 2026 | Periode Pemantauan per ${currentDateStr}`, pageWidth / 2, subtitleY, {
    align: 'center',
  });

  // --- EXECUTIVE SUMMARY STATS BAR ---
  const boxY = 48.5;
  const boxHeight = 10;
  const boxWidth = (pageWidth - marginX * 2) / 4;

  // Box Background
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, boxY, pageWidth - marginX * 2, boxHeight, 1, 1, 'FD');

  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');

  // Col 1: Pagu Revisi
  doc.text('TOTAL PAGU REVISI', marginX + boxWidth * 0.5, boxY + 3.5, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(formatRupiah(totalPaguRevisi), marginX + boxWidth * 0.5, boxY + 7.5, { align: 'center' });

  // Col 2: Realisasi Keuangan
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL REALISASI KEUANGAN', marginX + boxWidth * 1.5, boxY + 3.5, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(2, 132, 199);
  doc.text(
    `${formatRupiah(totalRealisasiAnggaran)} (${formatPercent(persentaseRealisasiKeseluruhan)})`,
    marginX + boxWidth * 1.5,
    boxY + 7.5,
    { align: 'center' }
  );

  // Col 3: Sisa Anggaran
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('SISA ANGGARAN DIPA', marginX + boxWidth * 2.5, boxY + 3.5, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(formatRupiah(totalSisaAnggaran), marginX + boxWidth * 2.5, boxY + 7.5, { align: 'center' });

  // Col 4: Rata-Rata Output
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('CAPAIAN TARGET OUTPUT', marginX + boxWidth * 3.5, boxY + 3.5, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(16, 185, 129);
  doc.text(formatPercent(rataRataCapaianOutputKeseluruhan), marginX + boxWidth * 3.5, boxY + 7.5, {
    align: 'center',
  });

  // Vertical dividers in stats bar
  doc.setDrawColor(226, 232, 240);
  doc.line(marginX + boxWidth, boxY + 1.5, marginX + boxWidth, boxY + boxHeight - 1.5);
  doc.line(marginX + boxWidth * 2, boxY + 1.5, marginX + boxWidth * 2, boxY + boxHeight - 1.5);
  doc.line(marginX + boxWidth * 3, boxY + 1.5, marginX + boxWidth * 3, boxY + boxHeight - 1.5);

  // --- AUTO TABLE: KEGIATAN ROWS ---
  const tableRows = kegiatanList.map((item, index) => {
    const paguAktif = item.paguSetelahRevisi || item.paguAwal;
    const persenSerapan = calculateActualPercent(item.realisasiAnggaran, paguAktif);
    const sisa = paguAktif - item.realisasiAnggaran;
    const persenOutput = calculateActualPercent(item.realisasiTargetOutput, item.targetOutput);

    return [
      index + 1,
      item.kodeKegiatan,
      item.namaBidang,
      item.namaKegiatan,
      formatRupiah(item.paguAwal),
      formatRupiah(item.paguSetelahRevisi),
      formatRupiah(item.realisasiAnggaran),
      formatPercent(persenSerapan),
      formatRupiah(sisa),
      `${item.targetOutput} ${item.satuanTarget}`,
      `${item.realisasiTargetOutput} ${item.satuanTarget}`,
      formatPercent(persenOutput),
    ];
  });

  const totalLabel = bidangLabel
    ? `TOTAL BIDANG: ${bidangLabel} (${kegiatanList.length} KEGIATAN)`
    : `TOTAL KESELURUHAN DIPA TA 2026 (${kegiatanList.length} KEGIATAN)`;

  const totalRow = [
    '',
    '',
    totalLabel,
    '',
    formatRupiah(totalPaguAwal),
    formatRupiah(totalPaguRevisi),
    formatRupiah(totalRealisasiAnggaran),
    formatPercent(persentaseRealisasiKeseluruhan),
    formatRupiah(totalSisaAnggaran),
    '',
    'RATA-RATA OUTPUT',
    formatPercent(rataRataCapaianOutputKeseluruhan),
  ];

  autoTable(doc, {
    startY: 61,
    margin: { left: marginX, right: marginX, bottom: 38 },
    head: [
      [
        'No',
        'Kode Kegiatan',
        'Bidang',
        'Nama Kegiatan / Komponen',
        'Pagu Awal',
        'Pagu Revisi',
        'Realisasi (Rp)',
        '% Serapan',
        'Sisa Anggaran',
        'Target',
        'Realisasi',
        '% Fisik',
      ],
    ],
    body: tableRows,
    foot: [totalRow],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 6.5,
      cellPadding: 1.5,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [15, 23, 42], // slate-900
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 7,
    },
    footStyles: {
      fillColor: [241, 245, 249], // slate-100
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 7,
      lineWidth: 0.3,
      lineColor: [100, 116, 139],
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 26, font: 'courier', fontStyle: 'bold', halign: 'left' },
      2: { cellWidth: 26, halign: 'left' },
      3: { cellWidth: 'auto', halign: 'left' },
      4: { cellWidth: 22, halign: 'right', font: 'courier' },
      5: { cellWidth: 22, halign: 'right', font: 'courier', fontStyle: 'bold' },
      6: { cellWidth: 22, halign: 'right', font: 'courier', fontStyle: 'bold' },
      7: { cellWidth: 15, halign: 'center', fontStyle: 'bold' },
      8: { cellWidth: 22, halign: 'right', font: 'courier' },
      9: { cellWidth: 17, halign: 'center' },
      10: { cellWidth: 17, halign: 'center', fontStyle: 'bold' },
      11: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: (data) => {
      // Page Number Footer
      const str = `Halaman ${data.pageNumber} | ${namaSatker} - DIPA TA 2026`;
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);
      doc.text(str, pageWidth - marginX, pageHeight - 6, { align: 'right' });
      doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, marginX, pageHeight - 6);
    },
  });

  // --- OFFICIAL SIGNATURE BLOCK (DYNAMIC FROM PEJABAT CONFIG) ---
  // @ts-ignore
  const lastTableY = (doc as any).lastAutoTable.finalY || 140;
  let signY = lastTableY + 8;

  // If table ended near bottom, add page for signature
  if (signY > pageHeight - 35) {
    doc.addPage('a4', 'landscape');
    signY = 20;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);

  // Left Signature: Kuasa Pengguna Anggaran (KPA) / Kepala Kejaksaan Negeri
  const leftX = marginX + 32;
  doc.text('Mengetahui / Mengesahkan,', leftX, signY, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('KEPALA KEJAKSAAN NEGERI TARAKAN', leftX, signY + 4, { align: 'center' });
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.8);
  doc.text('selaku', leftX, signY + 7.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('KUASA PENGGUNA ANGGARAN', leftX, signY + 11, { align: 'center' });

  doc.text(pejabatSignatures.kpa.nama.toUpperCase(), leftX, signY + 28, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(`${pejabatSignatures.kpa.pangkatGolongan} / NIP. ${pejabatSignatures.kpa.nip}`, leftX, signY + 31.5, { align: 'center' });

  // Right Signature: Bendahara Pengeluaran
  const rightX = pageWidth - marginX - 32;
  doc.setFontSize(7.5);
  doc.text(`${kota}, ${currentDateStr}`, rightX, signY, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text((pejabatSignatures.bendahara.jabatan || 'BENDAHARA PENGELUARAN').toUpperCase(), rightX, signY + 4, { align: 'center' });

  doc.text(pejabatSignatures.bendahara.nama.toUpperCase(), rightX, signY + 28, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(`${pejabatSignatures.bendahara.pangkatGolongan} / NIP. ${pejabatSignatures.bendahara.nip}`, rightX, signY + 31.5, { align: 'center' });

  return doc;
}

/**
 * Downloads the official DIPA PDF directly to user's computer
 */
export function downloadDipaPdf(options: PdfGenerationOptions, filename?: string): void {
  const doc = buildDipaPdfDoc(options);
  const dateStr = new Date().toISOString().slice(0, 10);
  const cleanName = filename || `Laporan_Realisasi_DIPA_Kejari_Tarakan_${dateStr}.pdf`;
  doc.save(cleanName);
}

/**
 * Generates PDF Blob URL for viewing or inline iframe
 */
export function getDipaPdfBlobUrl(options: PdfGenerationOptions): string {
  const doc = buildDipaPdfDoc(options);
  const output = doc.output('bloburl');
  return typeof output === 'string' ? output : output.toString();
}
