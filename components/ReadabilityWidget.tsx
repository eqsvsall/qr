'use client';

import React from 'react';
import { ReadabilityCheckResult } from '@/types/qr';
import { ShieldCheck, AlertTriangle, CheckCircle2, Wrench, Info } from 'lucide-react';

interface ReadabilityWidgetProps {
 readability: ReadabilityCheckResult;
 onAutoFix: () => void;
}

export default function ReadabilityWidget({ readability, onAutoFix }: ReadabilityWidgetProps) {
 const { score, status, issues, recommendations, contrastRatio } = readability;

 let badgeBg = 'bg-[var(--qr-accent)] text-[var(--qr-bg)]'; // green
 let statusText = 'OPTIMAL READABILITY';
 if (status === 'warning') {
 badgeBg = 'bg-[var(--qr-accent)] text-[var(--qr-bg)]'; // yellow
 statusText = 'CAUTION: MAY BE HARD TO SCAN';
 } else if (status === 'critical') {
 badgeBg = 'bg-[var(--qr-danger)] text-[var(--qr-text)]'; // red
 statusText = 'CRITICAL: RISK OF SCAN FAILURE';
 }

 return (
 <div className="w-full bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-3.5 sm:p-4 shadow-[var(--qr-shadow)] space-y-3">
 {/* Header with Score */}
 <div className="flex items-center justify-between gap-2 border-b border-[var(--qr-border)] pb-2.5">
 <div className="flex items-center gap-2">
 <ShieldCheck className="w-5 h-5 text-[var(--qr-text)]" />
 <div>
 <h4 className="text-xs font-semibold text-[var(--qr-text)] font-sans">
 Scannability & Safety Engine
 </h4>
 <div className="text-[10px] text-[var(--qr-text-muted)] font-bold">
 Optical Contrast: {contrastRatio.toFixed(2)}:1
 </div>
 </div>
 </div>

 {/* Score Badge */}
 <div className="flex items-center gap-2">
 <div
 className={`px-2.5 py-1 text-xs font-semibold rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] font-sans ${badgeBg}`}
 >
 {score}% SCORE
 </div>
 </div>
 </div>

 {/* Status Bar */}
 <div className="w-full bg-[var(--qr-surface-2)] h-3 rounded-xl border border-[var(--qr-border)] overflow-hidden relative">
 <div
 className={`h-full transition-all duration-300 ${
 score >= 80 ? 'bg-[var(--qr-accent)]' : score >= 60 ? 'bg-[var(--qr-accent)]' : 'bg-[var(--qr-danger)]'
 }`}
 style={{ width: `${score}%` }}
 />
 </div>

 {/* Issues / Recommendations */}
 {issues.length > 0 ? (
 <div className="space-y-2 pt-1">
 <div className="space-y-1">
 {issues.map((issue, i) => (
 <div key={i} className="flex items-start gap-1.5 text-xs font-bold text-[var(--qr-danger)]">
 <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
 <span>{issue}</span>
 </div>
 ))}
 </div>

 {/* Auto Fix Button */}
 <button
 type="button"
 onClick={onAutoFix}
 className="w-full py-2 px-3 bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] font-semibold text-xs shadow-[var(--qr-shadow-sm)] hover:opacity-90 active:scale-[0.98] active:shadow-none transition-all flex items-center justify-center gap-2 font-sans"
 >
 <Wrench className="w-4 h-4" />
 <span>Auto-Fix Readability Settings</span>
 </button>
 </div>
 ) : (
 <div className="flex items-center gap-2 text-xs font-bold text-[var(--qr-accent)] bg-[var(--qr-accent-soft)] p-2 border border-[var(--qr-accent)]/40">
 <CheckCircle2 className="w-4 h-4 text-[var(--qr-accent)] flex-shrink-0" />
 <span>High optical safety score. Perfectly legible across iOS and Android barcode scanners.</span>
 </div>
 )}
 </div>
 );
}
