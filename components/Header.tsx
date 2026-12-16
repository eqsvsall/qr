'use client';

import React from 'react';
import { QrCode, Sparkles, FileSpreadsheet } from 'lucide-react';

interface HeaderProps {
 onOpenBatch: () => void;
 onResetDefaults: () => void;
}

export default function Header({ onOpenBatch, onResetDefaults }: HeaderProps) {
 return (
 <header className="w-full border-b border-[var(--qr-border)] bg-[var(--qr-bg)]/95 backdrop-blur sticky top-0 z-40 px-3 sm:px-6 py-3">
 <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
 {/* Brand Title */}
 <div className="flex items-center gap-2.5">
 <div className="w-10 h-10 bg-[var(--qr-accent-soft)] text-[var(--qr-accent)] flex items-center justify-center rounded-xl border border-[var(--qr-border)]">
 <QrCode className="w-5 h-5" />
 </div>
 <div>
 <h1 className="font-display font-semibold text-lg sm:text-xl tracking-tight text-[var(--qr-text)]">
 QR Studio
 </h1>
 <p className="text-[11px] text-[var(--qr-text-muted)] hidden sm:block">
 Design, preview and export QR codes
 </p>
 </div>
 </div>

 {/* Action Buttons */}
 <div className="flex items-center gap-2 sm:gap-3">
 <button
 type="button"
 onClick={onResetDefaults}
 className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--qr-text-muted)] rounded-xl border border-[var(--qr-border)] hover:border-[var(--qr-border-strong)] hover:text-[var(--qr-text)] active:scale-[0.97] transition-all flex items-center gap-1.5"
 title="Reset to default design"
 >
 <Sparkles className="w-3.5 h-3.5" />
 <span className="hidden sm:inline">Reset</span>
 </button>

 <button
 type="button"
 onClick={onOpenBatch}
 className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl active:scale-[0.97] transition-all flex items-center gap-1.5 hover:opacity-90"
 >
 <FileSpreadsheet className="w-4 h-4" />
 <span>Batch QR</span>
 </button>
 </div>
 </div>
 </header>
 );
}
