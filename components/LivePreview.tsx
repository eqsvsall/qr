'use client';

import React, { useState } from 'react';
import { Maximize2, Minimize2, Copy, Check, QrCode, CreditCard } from 'lucide-react';
import { ReadabilityCheckResult } from '@/types/qr';

interface LivePreviewProps {
 cardSvgMarkup?: string;
 svgMarkup: string;
 qrName: string;
 readability: ReadabilityCheckResult;
 isGenerating?: boolean;
}

export default function LivePreview({
 cardSvgMarkup,
 svgMarkup,
 qrName,
 readability,
 isGenerating,
}: LivePreviewProps) {
 const [viewMode, setViewMode] = useState<'card' | 'qr'>('card');
 const [isFullscreen, setIsFullscreen] = useState(false);
 const [copied, setCopied] = useState(false);

 // Active SVG based on toggle
 const activeSvg = viewMode === 'card' && cardSvgMarkup ? cardSvgMarkup : svgMarkup;

 const handleCopySVG = async () => {
 try {
 await navigator.clipboard.writeText(activeSvg);
 setCopied(true);
 setTimeout(() => setCopied(false), 2000);
 } catch {
 // fallback
 }
 };

 return (
 <>
 <div className="w-full bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-4 sm:p-5 shadow-[var(--qr-shadow-lg)] flex flex-col items-center">
 {/* Top bar */}
 <div className="w-full flex items-center justify-between border-b border-[var(--qr-border)] pb-3 mb-3">
 <div className="flex items-center gap-2">
 <span className="w-2.5 h-2.5 bg-[var(--qr-accent)] rounded-lg border border-[var(--qr-border)] inline-block animate-pulse"></span>
 <span className="text-xs font-semibold text-[var(--qr-text)] font-sans">
 Realtime Canvas Preview
 </span>
 </div>

 <div className="flex items-center gap-1.5">
 {/* Copy SVG code button */}
 <button
 type="button"
 onClick={handleCopySVG}
 className="p-1.5 bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] hover:bg-[var(--qr-surface)] active:scale-[0.98] shadow-[var(--qr-shadow-sm)] transition-all"
 title="Copy active SVG code"
 >
 {copied ? (
 <Check className="w-3.5 h-3.5 text-[var(--qr-accent)]" />
 ) : (
 <Copy className="w-3.5 h-3.5 text-[var(--qr-text)]" />
 )}
 </button>

 {/* Maximize preview */}
 <button
 type="button"
 onClick={() => setIsFullscreen(true)}
 className="p-1.5 bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] hover:bg-[var(--qr-surface)] active:scale-[0.98] shadow-[var(--qr-shadow-sm)] transition-all"
 title="Expand preview"
 >
 <Maximize2 className="w-3.5 h-3.5 text-[var(--qr-text)]" />
 </button>
 </div>
 </div>

 {/* View Mode Switcher */}
 <div className="w-full flex items-center gap-1.5 bg-[var(--qr-bg)] p-1 rounded-xl border border-[var(--qr-border)] mb-3">
 <button
 type="button"
 onClick={() => setViewMode('card')}
 className={`flex-1 py-1.5 px-2 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 font-sans ${
 viewMode === 'card'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'text-[var(--qr-text)] hover:bg-[var(--qr-surface-2)]'
 }`}
 >
 <CreditCard className="w-3.5 h-3.5" />
 <span>Kartu QR (Download)</span>
 </button>
 <button
 type="button"
 onClick={() => setViewMode('qr')}
 className={`flex-1 py-1.5 px-2 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 font-sans ${
 viewMode === 'qr'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'text-[var(--qr-text)] hover:bg-[var(--qr-surface-2)]'
 }`}
 >
 <QrCode className="w-3.5 h-3.5" />
 <span>QR Saja</span>
 </button>
 </div>

 {/* QR Stage with Checkerboard background for transparency preview */}
 <div
 className={`w-full flex items-center justify-center p-3 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] relative overflow-hidden transition-all duration-200 ${
 viewMode === 'card'
 ? 'max-w-[360px] min-h-[360px] bg-[var(--qr-surface)]'
 : 'max-w-[340px] aspect-square'
 }`}
 style={{
 backgroundImage:
 viewMode === 'qr'
 ? 'radial-gradient(#d4d4d8 1px, transparent 1px), radial-gradient(#d4d4d8 1px, #fafafa 1px)'
 : 'none',
 backgroundSize: '16px 16px',
 backgroundPosition: '0 0, 8px 8px',
 }}
 >
 {isGenerating ? (
 <div className="flex flex-col items-center gap-2 text-[var(--qr-text-muted)] font-bold text-xs">
 <QrCode className="w-8 h-8 animate-spin text-[var(--qr-text)]" />
 <span>Updating vector geometry...</span>
 </div>
 ) : activeSvg ? (
 <div
 className="w-full h-full flex items-center justify-center transition-all duration-200 [&>svg]:w-full [&>svg]:h-full [&>svg]:object-contain"
 dangerouslySetInnerHTML={{ __html: activeSvg }}
 />
 ) : (
 <div className="text-center text-xs font-bold text-[var(--qr-text-muted)]">
 Generating initial QR vector...
 </div>
 )}

 {/* Scannable Indicator pill */}
 <div className="absolute bottom-2 right-2 z-10">
 <span
 className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] font-sans ${
 readability.score >= 80
 ? 'bg-[var(--qr-accent)] text-[var(--qr-bg)]'
 : readability.score >= 60
 ? 'bg-[var(--qr-accent)] text-[var(--qr-bg)]'
 : 'bg-[var(--qr-danger)] text-[var(--qr-text)]'
 }`}
 >
 {readability.score >= 80 ? '✓ SCANNABLE' : '⚠ CHECK SCAN'}
 </span>
 </div>
 </div>

 {/* Caption */}
 <div className="mt-3 text-center">
 <div className="text-xs font-semibold font-sans text-[var(--qr-text)] truncate max-w-[300px]">
 {qrName || 'UNTITLED QR'}
 </div>
 <div className="text-[11px] text-[var(--qr-text-muted)] font-medium">
 {viewMode === 'card'
 ? 'Tampilan kartu pembayaran modern siap diunduh dan dibagikan'
 : 'Test scan on your phone camera directly from screen'}
 </div>
 </div>
 </div>

 {/* Fullscreen Modal Preview */}
 {isFullscreen && (
 <div className="fixed inset-0 z-50 bg-[var(--qr-surface-2)]/80 backdrop-blur-sm flex items-center justify-center p-4">
 <div className="bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-6 shadow-[0_0_32px_-4px_var(--qr-accent)] max-w-lg w-full relative">
 <div className="flex items-center justify-between border-b border-[var(--qr-border)] pb-3 mb-4">
 <h3 className="text-base font-semibold font-sans">{qrName || 'QR PREVIEW'}</h3>
 <button
 type="button"
 onClick={() => setIsFullscreen(false)}
 className="p-1.5 bg-[var(--qr-danger)] text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] font-semibold"
 >
 <Minimize2 className="w-4 h-4" />
 </button>
 </div>

 <div
 className={`w-full flex items-center justify-center p-4 rounded-xl border border-[var(--qr-border)] [&>svg]:w-full [&>svg]:h-full [&>svg]:object-contain ${
 viewMode === 'card' ? 'aspect-[640/880] max-h-[70vh]' : 'aspect-square'
 }`}
 dangerouslySetInnerHTML={{ __html: activeSvg }}
 />

 <div className="mt-4 flex justify-between items-center text-xs font-bold text-[var(--qr-text-muted)]">
 <span>Ready for high-speed camera recognition</span>
 <button
 type="button"
 onClick={() => setIsFullscreen(false)}
 className="px-4 py-1.5 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[0_0_20px_-4px_var(--qr-accent)]"
 >
 Close Preview
 </button>
 </div>
 </div>
 </div>
 )}
 </>
 );
}
