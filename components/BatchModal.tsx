'use client';

import React, { useState } from 'react';
import { QRDesignConfig, BatchQRItem } from '@/types/qr';
import { X, FileSpreadsheet, Download, Sparkles, Check, AlertCircle } from 'lucide-react';

interface BatchModalProps {
 isOpen: boolean;
 onClose: () => void;
 currentConfig: QRDesignConfig;
}

export default function BatchModal({ isOpen, onClose, currentConfig }: BatchModalProps) {
 const [inputText, setInputText] = useState<string>(
 `Store Alpha,https://mystore.com/alpha\nStore Beta,https://mystore.com/beta\nVIP Lounge,https://mystore.com/vip\nEvent Table 1,https://mystore.com/table-1\nEvent Table 2,https://mystore.com/table-2`
 );
 const [isProcessing, setIsProcessing] = useState(false);
 const [errorMsg, setErrorMsg] = useState<string | null>(null);

 if (!isOpen) return null;

 const handleDownloadBatch = async () => {
 setIsProcessing(true);
 setErrorMsg(null);

 try {
 // Parse CSV or newline text
 const lines = inputText.trim().split('\n');
 const items: BatchQRItem[] = [];

 lines.forEach((line, idx) => {
 const trimmed = line.trim();
 if (!trimmed) return;

 // Comma separated or single url
 if (trimmed.includes(',')) {
 const parts = trimmed.split(',');
 const name = parts[0].trim();
 const payload = parts.slice(1).join(',').trim();
 items.push({ id: `qr-${idx + 1}`, name, payload });
 } else {
 items.push({ id: `qr-${idx + 1}`, name: `QR Code ${idx + 1}`, payload: trimmed });
 }
 });

 if (items.length === 0) {
 throw new Error('Please enter at least one item to generate.');
 }

 const res = await fetch('/api/qr/batch', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 items,
 config: currentConfig,
 format: 'zip',
 }),
 });

 if (!res.ok) {
 const data = await res.json().catch(() => ({}));
 throw new Error(data.error || 'Server failed to build batch ZIP archive');
 }

 const blob = await res.blob();
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.download = 'qr-batch-designs.zip';
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
 setTimeout(() => URL.revokeObjectURL(url), 1000);

 onClose();
 } catch (err: any) {
 setErrorMsg(err?.message || 'Failed to process batch generation');
 } finally {
 setIsProcessing(false);
 }
 };

 const handleLoadSample = () => {
 setInputText(
 `Menu Table 1,https://restaurant.com/menu?table=1\nMenu Table 2,https://restaurant.com/menu?table=2\nMenu Table 3,https://restaurant.com/menu?table=3\nWiFi Guest,WIFI:S:CafeWiFi;T:WPA;P:guest123;;\nSupport WhatsApp,https://wa.me/628123456789\nStaff Badge Alex,MECARD:N:Morgan,Alex;TEL:5550199;;`
 );
 };

 return (
 <div className="fixed inset-0 z-50 bg-[var(--qr-surface-2)]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
 <div className="bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-5 sm:p-6 shadow-[0_0_32px_-4px_var(--qr-accent)] max-w-xl w-full relative space-y-4">
 {/* Header */}
 <div className="flex items-center justify-between border-b border-[var(--qr-border)] pb-3">
 <div className="flex items-center gap-2">
 <div className="w-8 h-8 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] flex items-center justify-center rounded-lg border border-[var(--qr-border)] font-semibold">
 <FileSpreadsheet className="w-5 h-5" />
 </div>
 <div>
 <h3 className="text-base font-semibold font-sans">BATCH QR GENERATOR (ZIP)</h3>
 <p className="text-[11px] text-[var(--qr-text-muted)] font-bold">
 Batch encode up to 100 QR codes using your active visual styling
 </p>
 </div>
 </div>
 <button
 type="button"
 onClick={onClose}
 className="p-1 bg-[var(--qr-danger)] text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] font-semibold hover:opacity-90"
 >
 <X className="w-4 h-4" />
 </button>
 </div>

 {/* Instructions */}
 <div className="bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] p-3 text-xs space-y-1">
 <div className="font-bold flex items-center justify-between">
 <span>Format: <code>Name,Payload</code> (one entry per line)</span>
 <button
 type="button"
 onClick={handleLoadSample}
 className="text-[10px] font-semibold bg-[var(--qr-accent)] px-2 py-0.5 rounded-lg border border-[var(--qr-border)] hover:opacity-90"
 >
 Load Sample Data
 </button>
 </div>
 <p className="text-[var(--qr-text-muted)] text-[11px]">
 Example: <code>Table 01,https://menu.io/01</code>
 </p>
 </div>

 {/* Text Area */}
 <div className="space-y-1">
 <textarea
 rows={7}
 value={inputText}
 onChange={(e) => setInputText(e.target.value)}
 className="w-full p-3 font-sans text-xs rounded-xl border border-[var(--qr-border)] focus:outline-none bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]"
 placeholder="Name,URL..."
 />
 </div>

 {errorMsg && (
 <div className="p-2 bg-[var(--qr-danger)]/10 border-2 border-[var(--qr-danger)]/40 text-[var(--qr-danger)] text-xs font-bold flex items-center gap-1.5">
 <AlertCircle className="w-4 h-4 flex-shrink-0" />
 <span>{errorMsg}</span>
 </div>
 )}

 {/* Footer actions */}
 <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
 <div className="text-[11px] font-bold text-[var(--qr-text-muted)]">
 Active preset: <span className="font-sans text-[var(--qr-text)] font-semibold">{currentConfig.dotStyle} dots / {currentConfig.cornerSquareStyle} corners</span>
 </div>
 <div className="flex items-center gap-2 w-full sm:w-auto">
 <button
 type="button"
 onClick={onClose}
 className="flex-1 sm:flex-initial px-4 py-2 text-xs font-bold rounded-xl border border-[var(--qr-border)] bg-[var(--qr-surface)] hover:bg-[var(--qr-surface)]"
 >
 Cancel
 </button>
 <button
 type="button"
 onClick={handleDownloadBatch}
 disabled={isProcessing}
 className="flex-1 sm:flex-initial px-5 py-2 text-xs font-semibold bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] shadow-[0_0_24px_-4px_var(--qr-accent)] hover:bg-[var(--qr-surface-2)] active:scale-[0.98] active:shadow-none flex items-center justify-center gap-1.5 font-sans disabled:opacity-50"
 >
 <Download className="w-4 h-4" />
 <span>{isProcessing ? 'BUILDING ZIP...' : 'GENERATE & DOWNLOAD ZIP'}</span>
 </button>
 </div>
 </div>
 </div>
 </div>
 );
}
