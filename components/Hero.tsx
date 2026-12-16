'use client';

import React from 'react';
import { ShieldCheck, Sparkles, Zap, Download } from 'lucide-react';

export default function Hero() {
 return (
 <section className="w-full bg-[var(--qr-bg)] border-b border-[var(--qr-border)] py-6 sm:py-9 px-3 sm:px-6">
 <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
 {/* Left Headline */}
 <div className="space-y-2.5 max-w-2xl">
 <div className="inline-flex items-center gap-1.5 text-[var(--qr-accent)] text-xs font-medium">
 <Sparkles className="w-3.5 h-3.5" />
 <span>100+ styles, 100+ frames, built-in readability check</span>
 </div>
 <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--qr-text)] leading-[1.05]">
 Generate <span className="text-[var(--qr-accent)]">scannable</span> art
 </h2>
 <p className="text-sm text-[var(--qr-text-muted)] max-w-lg">
 Turn a plain QR code into a branded visual asset — live preview, contrast safety checks, and lossless vector export.
 </p>
 </div>

 {/* Right: quiet feature list */}
 <div className="flex flex-col gap-2 text-xs text-[var(--qr-text-muted)] shrink-0">
 <div className="flex items-center gap-2">
 <Zap className="w-3.5 h-3.5 text-[var(--qr-info)]" />
 <span>Fast, stateless rendering engine</span>
 </div>
 <div className="flex items-center gap-2">
 <ShieldCheck className="w-3.5 h-3.5 text-[var(--qr-accent)]" />
 <span>Scan-readability checked before export</span>
 </div>
 <div className="flex items-center gap-2">
 <Download className="w-3.5 h-3.5 text-[var(--qr-text-muted)]" />
 <span>Export as SVG, PNG or PDF</span>
 </div>
 </div>
 </div>
 </section>
 );
}
