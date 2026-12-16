'use client';

import React, { useState } from 'react';
import { exportSVG, exportRasterImage, exportPDF } from '@/lib/qr/exporter';
import { Download, FileDown, Image as ImageIcon, FileCode, Printer, CreditCard, QrCode } from 'lucide-react';

interface ExportBarProps {
 cardSvgMarkup?: string;
 svgMarkup: string;
 qrName: string;
}

export default function ExportBar({ cardSvgMarkup, svgMarkup, qrName }: ExportBarProps) {
 const [exportLayout, setExportLayout] = useState<'card' | 'standalone'>('card');
 const [resolution, setResolution] = useState<number>(1024); // 512, 1024, 2048
 const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);

 const activeSvg = exportLayout === 'card' && cardSvgMarkup ? cardSvgMarkup : svgMarkup;

 const handleDownload = async (format: 'png' | 'svg' | 'jpeg' | 'pdf') => {
 if (!activeSvg) return;
 setDownloadingFormat(format);

 try {
 if (format === 'svg') {
 exportSVG(activeSvg, qrName);
 } else if (format === 'png' || format === 'jpeg') {
 // Base SVG scale calculation based on resolution
 const scale = exportLayout === 'card' ? resolution / 640 : resolution / 500;
 await exportRasterImage(activeSvg, qrName, format, scale);
 } else if (format === 'pdf') {
 await exportPDF(activeSvg, qrName);
 }
 } catch (err: any) {
 console.error('Export error:', err);
 alert('Failed to export image: ' + (err?.message || 'Unknown error'));
 } finally {
 setTimeout(() => setDownloadingFormat(null), 800);
 }
 };

 return (
 <div className="w-full bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-4 sm:p-5 shadow-[var(--qr-shadow-lg)] space-y-3.5">
 {/* Header */}
 <div className="flex items-center justify-between border-b border-[var(--qr-border)] pb-2.5">
 <label className="text-xs font-semibold text-[var(--qr-text)] flex items-center gap-1.5 font-sans">
 <Download className="w-4 h-4 text-[var(--qr-text)]" />
 5. Download & Export Assets
 </label>
 <span className="text-[11px] font-sans font-bold text-[var(--qr-text-muted)]">Lossless Master Files</span>
 </div>

 {/* Export Layout Format Selector */}
 <div className="space-y-1.5 pb-1">
 <div className="flex justify-between text-xs font-bold text-[var(--qr-text)]">
 <span>Format Hasil Download</span>
 <span className="text-[11px] font-sans text-[var(--qr-text-muted)] font-normal">
 {exportLayout === 'card' ? 'Kartu QR (Modern Card Style)' : 'QR Code Standalone'}
 </span>
 </div>
 <div className="grid grid-cols-2 gap-2">
 <button
 type="button"
 onClick={() => setExportLayout('card')}
 className={`py-2 px-3 rounded-xl border border-[var(--qr-border)] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 font-sans ${
 exportLayout === 'card'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <CreditCard className="w-4 h-4" />
 <span>Kartu QR (Card Style)</span>
 </button>
 <button
 type="button"
 onClick={() => setExportLayout('standalone')}
 className={`py-2 px-3 rounded-xl border border-[var(--qr-border)] text-xs font-semibold transition-all flex items-center justify-center gap-1.5 font-sans ${
 exportLayout === 'standalone'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <QrCode className="w-4 h-4" />
 <span>QR Saja (Raw)</span>
 </button>
 </div>
 </div>

 {/* Resolution Selector */}
 <div className="space-y-1.5">
 <div className="flex justify-between text-xs font-bold text-[var(--qr-text)]">
 <span>Raster Resolution (PNG & JPG)</span>
 <span className="font-sans">{resolution} x {exportLayout === 'card' ? Math.round((resolution * 880) / 640) : resolution} px</span>
 </div>
 <div className="grid grid-cols-3 gap-2">
 {[
 { size: 512, label: '512px', tag: 'Web' },
 { size: 1024, label: '1024px', tag: 'Standard' },
 { size: 2048, label: '2048px', tag: 'Ultra 4K' },
 ].map((item) => (
 <button
 key={item.size}
 type="button"
 onClick={() => setResolution(item.size)}
 className={`py-1.5 px-2 rounded-xl border border-[var(--qr-border)] text-center text-xs transition-all ${
 resolution === item.size
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] font-semibold shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] font-bold hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <div>{item.label}</div>
 <div className="text-[9px] opacity-80 ">{item.tag}</div>
 </button>
 ))}
 </div>
 </div>

 {/* Export Action Buttons */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
 {/* PNG Button */}
 <button
 type="button"
 onClick={() => handleDownload('png')}
 disabled={!!downloadingFormat}
 className="p-3 bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[var(--qr-shadow)] hover:opacity-90 active:scale-[0.97] active:shadow-none transition-all flex flex-col items-center justify-center gap-1 font-sans disabled:opacity-50"
 >
 <ImageIcon className="w-5 h-5" />
 <span>{downloadingFormat === 'png' ? 'EXPORTING...' : 'DOWNLOAD PNG'}</span>
 <span className="text-[9px] font-sans font-bold">Siap Dibagikan</span>
 </button>

 {/* SVG Button */}
 <button
 type="button"
 onClick={() => handleDownload('svg')}
 disabled={!!downloadingFormat}
 className="p-3 bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[var(--qr-shadow)] hover:opacity-90 active:scale-[0.97] active:shadow-none transition-all flex flex-col items-center justify-center gap-1 font-sans disabled:opacity-50"
 >
 <FileCode className="w-5 h-5" />
 <span>{downloadingFormat === 'svg' ? 'SAVING...' : 'DOWNLOAD SVG'}</span>
 <span className="text-[9px] font-sans font-bold">Infinite Vector</span>
 </button>

 {/* JPG Button */}
 <button
 type="button"
 onClick={() => handleDownload('jpeg')}
 disabled={!!downloadingFormat}
 className="p-3 bg-[var(--qr-danger)] text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[var(--qr-shadow)] hover:opacity-90 active:scale-[0.97] active:shadow-none transition-all flex flex-col items-center justify-center gap-1 font-sans disabled:opacity-50"
 >
 <FileDown className="w-5 h-5" />
 <span>{downloadingFormat === 'jpeg' ? 'SAVING...' : 'DOWNLOAD JPG'}</span>
 <span className="text-[9px] font-sans font-bold">Solid Base</span>
 </button>

 {/* PDF Button */}
 <button
 type="button"
 onClick={() => handleDownload('pdf')}
 disabled={!!downloadingFormat}
 className="p-3 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[0_0_24px_-4px_var(--qr-accent)] hover:bg-[var(--qr-surface-2)] active:scale-[0.97] active:shadow-none transition-all flex flex-col items-center justify-center gap-1 font-sans disabled:opacity-50"
 >
 <Printer className="w-5 h-5" />
 <span>{downloadingFormat === 'pdf' ? 'BUILDING...' : 'PRINT PDF (A4)'}</span>
 <span className="text-[9px] font-sans font-bold text-[var(--qr-text-faint)]">Ready to Print</span>
 </button>
 </div>
 </div>
 );
}
