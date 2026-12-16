'use client';

import React, { useState, useRef } from 'react';
import { CardTheme, CustomImageSettings } from '@/types/cardTheme';
import { X, ZoomIn, ZoomOut, Move, Check, RefreshCw, Eye, Layers } from 'lucide-react';

interface CustomCardEditorModalProps {
 isOpen: boolean;
 onClose: () => void;
 imageUrl: string;
 initialSettings?: CustomImageSettings;
 currentQrName?: string;
 onApplyCustomCard: (theme: CardTheme) => void;
}

export default function CustomCardEditorModal({
 isOpen,
 onClose,
 imageUrl,
 initialSettings,
 currentQrName = 'SANN STORE',
 onApplyCustomCard,
}: CustomCardEditorModalProps) {
 const [ratio, setRatio] = useState<'portrait' | 'square'>(initialSettings?.ratio || 'portrait');
 const [zoom, setZoom] = useState<number>(initialSettings?.zoom || 1.15);
 const [cropX, setCropX] = useState<number>(initialSettings?.cropX ?? 50);
 const [cropY, setCropY] = useState<number>(initialSettings?.cropY ?? 50);
 const [overlayOpacity, setOverlayOpacity] = useState<number>(initialSettings?.overlayOpacity ?? 0.15);
 const [overlayColor, setOverlayColor] = useState<string>(initialSettings?.overlayColor || '#000000');
 const [showQROverlay, setShowQROverlay] = useState(true);
 const [borderColor, setBorderColor] = useState('#000000');
 const [cardTitleColor, setCardTitleColor] = useState('#000000');

 // Dragging state
 const isDraggingRef = useRef(false);
 const dragStartRef = useRef({ x: 0, y: 0, initialCropX: 50, initialCropY: 50 });
 const stageRef = useRef<HTMLDivElement>(null);

 // Handle Drag / Pan with mouse or touch
 const handlePointerDown = (e: React.PointerEvent) => {
 isDraggingRef.current = true;
 dragStartRef.current = {
 x: e.clientX,
 y: e.clientY,
 initialCropX: cropX,
 initialCropY: cropY,
 };
 (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
 };

 const handlePointerMove = (e: React.PointerEvent) => {
 if (!isDraggingRef.current || !stageRef.current) return;
 const rect = stageRef.current.getBoundingClientRect();
 const dx = e.clientX - dragStartRef.current.x;
 const dy = e.clientY - dragStartRef.current.y;

 // Movement speed proportional to zoom
 const sensitivityX = (100 / rect.width) * (1 / Math.max(0.5, zoom - 0.8));
 const sensitivityY = (100 / rect.height) * (1 / Math.max(0.5, zoom - 0.8));

 const nextX = Math.min(100, Math.max(0, dragStartRef.current.initialCropX - dx * sensitivityX * 0.4));
 const nextY = Math.min(100, Math.max(0, dragStartRef.current.initialCropY - dy * sensitivityY * 0.4));

 setCropX(nextX);
 setCropY(nextY);
 };

 const handlePointerUp = (e: React.PointerEvent) => {
 isDraggingRef.current = false;
 (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
 };

 // Build and emit full CardTheme
 const handleApply = () => {
 const isPortrait = ratio === 'portrait';
 const cardWidth = 640;
 const cardHeight = isPortrait ? 880 : 640;

 const customTheme: CardTheme = {
 id: `custom-card-${Date.now()}`,
 name: 'My Custom Card',
 category: 'Modern',
 description: 'Custom uploaded card template with user artwork background',
 layout: 'center-standard',
 isCustom: true,
 customBackgroundImage: imageUrl,
 customImageSettings: {
 ratio,
 zoom,
 cropX,
 cropY,
 overlayOpacity,
 overlayColor,
 },
 dimensions: {
 width: cardWidth,
 height: cardHeight,
 },
 cardBg: '#FFFFFF',
 cardBorder: {
 color: borderColor,
 width: borderColor === 'transparent' ? 0 : 3,
 radius: 20,
 },
 cardShadow: {
 color: '#000000',
 offsetX: 6,
 offsetY: 6,
 blur: 0,
 },
 qrContainer: {
 bg: '#FFFFFF',
 border: '#000000',
 borderWidth: 3,
 radius: 16,
 padding: 24,
 size: 380,
 yOffset: isPortrait ? 190 : 130,
 },
 header: {
 badgeText: 'CUSTOM CARD',
 badgeBg: '#FFE600',
 badgeTextColor: '#000000',
 badgeBorderColor: '#000000',
 titleColor: cardTitleColor,
 subtitleColor: cardTitleColor === '#FFFFFF' ? '#E5E7EB' : '#4B5563',
 fontSize: 28,
 align: 'center',
 },
 footer: {
 ctaText: 'SCAN ME',
 ctaBg: '#FFE600',
 ctaTextColor: '#000000',
 ctaBorderColor: '#000000',
 ctaRadius: 25,
 hintText: 'POINT CAMERA AT QR CODE',
 hintColor: cardTitleColor === '#FFFFFF' ? '#F3F4F6' : '#374151',
 showSecurityBadge: isPortrait,
 },
 decoration: {
 type: 'none',
 },
 };

 onApplyCustomCard(customTheme);
 onClose();
 };

 if (!isOpen) return null;

 const isPortrait = ratio === 'portrait';

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[var(--qr-surface-2)]/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
 <div className="w-full max-w-4xl bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-lg)] flex flex-col max-h-[92vh] overflow-hidden">
 {/* Modal Header */}
 <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-[var(--qr-accent)] border-b border-[var(--qr-border)]">
 <div className="flex items-center gap-2.5">
 <div className="p-1 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-lg border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)]">
 <Layers className="w-4 h-4" />
 </div>
 <div>
 <h3 className="text-sm sm:text-base font-semibold text-[var(--qr-text)] font-sans ">
 CUSTOM CARD EDITOR
 </h3>
 <p className="text-[11px] font-bold text-[var(--qr-text)]">
 Sesuaikan area gambar, rasio card, zoom, dan posisi agar pas di atas kartu QR.
 </p>
 </div>
 </div>
 <button
 type="button"
 onClick={onClose}
 className="p-1.5 bg-[var(--qr-surface-2)] text-[var(--qr-text)] hover:bg-[var(--qr-danger)] hover:text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] active:scale-[0.98] "
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Modal Body */}
 <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 bg-[var(--qr-surface)]">
 {/* LEFT: Live Interactive Preview Stage (cols 7) */}
 <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-3">
 <div className="flex items-center justify-between w-full max-w-[340px]">
 <span className="text-xs font-semibold font-sans text-[var(--qr-text)] flex items-center gap-1.5">
 <Move className="w-3.5 h-3.5 text-[var(--qr-text-muted)]" />
 Drag / Pan Preview Stage
 </span>
 <button
 type="button"
 onClick={() => setShowQROverlay((prev) => !prev)}
 className={`text-[11px] font-semibold font-sans px-2 py-0.5 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] flex items-center gap-1 ${
 showQROverlay ? 'bg-[var(--qr-accent)] text-[var(--qr-bg)]' : 'bg-[var(--qr-surface)] text-[var(--qr-text-muted)]'
 }`}
 >
 <Eye className="w-3 h-3" />
 {showQROverlay ? 'Hide QR Overlay' : 'Show QR Overlay'}
 </button>
 </div>

 {/* Draggable Stage Container */}
 <div
 ref={stageRef}
 onPointerDown={handlePointerDown}
 onPointerMove={handlePointerMove}
 onPointerUp={handlePointerUp}
 className={`w-full max-w-[340px] relative rounded-2xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-lg)] cursor-grab active:cursor-grabbing select-none overflow-hidden bg-[var(--qr-surface-2)] rounded-[16px] transition-all duration-200 ${
 isPortrait ? 'aspect-[640/880]' : 'aspect-square'
 }`}
 >
 {/* Background Image with Zoom & Pan */}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img
 src={imageUrl}
 alt="Custom Card Artwork"
 draggable={false}
 style={{
 width: `${zoom * 100}%`,
 height: `${zoom * 100}%`,
 objectFit: 'cover',
 transform: `translate(${-(cropX / 100) * (zoom - 1) * 100}%, ${-(cropY / 100) * (zoom - 1) * 100}%)`,
 transformOrigin: 'top left',
 }}
 className="absolute inset-0 pointer-events-none transition-transform duration-75 max-w-none"
 />

 {/* Tint / Contrast Overlay */}
 {overlayOpacity > 0 && (
 <div
 className="absolute inset-0 pointer-events-none"
 style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
 />
 )}

 {/* QR Elements Overlay (Shows actual card composition) */}
 {showQROverlay && (
 <div className="absolute inset-0 p-4 flex flex-col justify-between items-center pointer-events-none">
 {/* Top: Header Badge & QR Name */}
 <div className="flex flex-col items-center space-y-1 mt-1 text-center">
 <span className="px-3 py-0.5 bg-[var(--qr-accent)] text-[var(--qr-bg)] text-[9px] font-semibold font-sans rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)]">
 CUSTOM CARD
 </span>
 <h4
 className="text-base sm:text-lg font-semibold drop-shadow font-sans max-w-[260px] truncate"
 style={{ color: cardTitleColor }}
 >
 {currentQrName}
 </h4>
 <span
 className="text-[9px] font-bold opacity-80"
 style={{ color: cardTitleColor }}
 >
 SCANNABLE PRESENTATION CARD
 </span>
 </div>

 {/* Center: QR Container Mockup */}
 <div className="w-[58%] aspect-square bg-[var(--qr-surface)] border border-[var(--qr-border)] rounded-[12px] p-2 flex items-center justify-center shadow-[var(--qr-shadow)]">
 <div className="w-full h-full border-2 border-dashed border-[var(--qr-border)] flex flex-col items-center justify-center text-center p-1">
 <span className="text-[10px] font-sans font-semibold text-[var(--qr-text)]">[ QR CODE ]</span>
 <span className="text-[8px] font-bold text-[var(--qr-text-muted)]">Live QR Sits Here</span>
 </div>
 </div>

 {/* Bottom: CTA Button */}
 <div className="flex flex-col items-center space-y-1 mb-1">
 <div className="px-5 py-1 bg-[var(--qr-accent)] text-[var(--qr-bg)] text-[10px] font-semibold font-sans border border-[var(--qr-border)] rounded-full shadow-[var(--qr-shadow-sm)]">
 SCAN ME
 </div>
 {isPortrait && (
 <span
 className="text-[8px] font-sans font-bold opacity-80"
 style={{ color: cardTitleColor }}
 >
 POINT CAMERA HERE
 </span>
 )}
 </div>
 </div>
 )}

 {/* Drag instruction overlay badge */}
 <div className="absolute top-2 left-2 pointer-events-none bg-[var(--qr-surface-2)]/75 text-[var(--qr-text)] px-2 py-0.5 text-[9px] font-sans font-bold rounded">
 Pan: {Math.round(cropX)}% , {Math.round(cropY)}%
 </div>
 </div>

 <p className="text-[11px] text-[var(--qr-text-muted)] font-sans text-center">
 💡 Klik & geser gambar di preview atau gunakan kontrol slider di sebelah kanan.
 </p>
 </div>

 {/* RIGHT: Controls & Settings (cols 5) */}
 <div className="lg:col-span-5 space-y-4">
 {/* 1. Ratio Selector */}
 <div className="bg-[var(--qr-surface)] p-3.5 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] space-y-2">
 <label className="text-xs font-semibold font-sans text-[var(--qr-text)]">
 1. Pilih Rasio Card
 </label>
 <div className="grid grid-cols-2 gap-2">
 <button
 type="button"
 onClick={() => setRatio('portrait')}
 className={`py-2 px-3 rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans flex flex-col items-center gap-1 transition-all ${
 ratio === 'portrait'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)]'
 }`}
 >
 <span>Portrait Standee</span>
 <span className="text-[10px] opacity-75">640 × 880 (Stand)</span>
 </button>
 <button
 type="button"
 onClick={() => setRatio('square')}
 className={`py-2 px-3 rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans flex flex-col items-center gap-1 transition-all ${
 ratio === 'square'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)]'
 }`}
 >
 <span>Square Card</span>
 <span className="text-[10px] opacity-75">640 × 640 (1:1)</span>
 </button>
 </div>
 </div>

 {/* 2. Zoom & Crop Controls */}
 <div className="bg-[var(--qr-surface)] p-3.5 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] space-y-3">
 <div className="flex items-center justify-between">
 <label className="text-xs font-semibold font-sans text-[var(--qr-text)]">
 2. Zoom & Reposisi
 </label>
 <button
 type="button"
 onClick={() => {
 setZoom(1.15);
 setCropX(50);
 setCropY(50);
 }}
 className="text-[10px] font-semibold font-sans text-[var(--qr-text-muted)] hover:text-[var(--qr-text)] flex items-center gap-1"
 >
 <RefreshCw className="w-3 h-3" /> Reset
 </button>
 </div>

 {/* Zoom Slider */}
 <div className="space-y-1">
 <div className="flex justify-between text-xs font-bold">
 <span>Zoom Level</span>
 <span className="font-sans">{zoom.toFixed(2)}x</span>
 </div>
 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => setZoom((prev) => Math.max(1.0, +(prev - 0.1).toFixed(2)))}
 className="p-1 rounded-lg border border-[var(--qr-border)] bg-[var(--qr-surface)] hover:bg-[var(--qr-surface-2)]"
 >
 <ZoomOut className="w-3.5 h-3.5" />
 </button>
 <input
 type="range"
 min={1.0}
 max={3.0}
 step={0.05}
 value={zoom}
 onChange={(e) => setZoom(Number(e.target.value))}
 className="flex-1 accent-black cursor-pointer"
 />
 <button
 type="button"
 onClick={() => setZoom((prev) => Math.min(3.0, +(prev + 0.1).toFixed(2)))}
 className="p-1 rounded-lg border border-[var(--qr-border)] bg-[var(--qr-surface)] hover:bg-[var(--qr-surface-2)]"
 >
 <ZoomIn className="w-3.5 h-3.5" />
 </button>
 </div>
 </div>

 {/* Horizontal Position */}
 <div className="space-y-1">
 <div className="flex justify-between text-xs font-bold">
 <span>Posisi Horizontal (X)</span>
 <span className="font-sans">{Math.round(cropX)}%</span>
 </div>
 <input
 type="range"
 min={0}
 max={100}
 value={cropX}
 onChange={(e) => setCropX(Number(e.target.value))}
 className="w-full accent-black cursor-pointer"
 />
 </div>

 {/* Vertical Position */}
 <div className="space-y-1">
 <div className="flex justify-between text-xs font-bold">
 <span>Posisi Vertikal (Y)</span>
 <span className="font-sans">{Math.round(cropY)}%</span>
 </div>
 <input
 type="range"
 min={0}
 max={100}
 value={cropY}
 onChange={(e) => setCropY(Number(e.target.value))}
 className="w-full accent-black cursor-pointer"
 />
 </div>
 </div>

 {/* 3. Contrast & Readability Tint */}
 <div className="bg-[var(--qr-surface)] p-3.5 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] space-y-2.5">
 <label className="text-xs font-semibold font-sans text-[var(--qr-text)]">
 3. Tint / Overlay Keterbacaan
 </label>
 <p className="text-[10px] text-[var(--qr-text-muted)]">
 Beri sedikit lapisan gelap atau terang agar teks dan QR terlihat kontras.
 </p>
 <div className="grid grid-cols-5 gap-1.5">
 {[
 { label: 'None', opacity: 0, color: '#000000' },
 { label: 'Dark 15%', opacity: 0.15, color: '#000000' },
 { label: 'Dark 30%', opacity: 0.3, color: '#000000' },
 { label: 'Light 15%', opacity: 0.15, color: '#FFFFFF' },
 { label: 'Light 30%', opacity: 0.3, color: '#FFFFFF' },
 ].map((tint, idx) => {
 const isSelected =
 overlayOpacity === tint.opacity && overlayColor === tint.color;
 return (
 <button
 key={idx}
 type="button"
 onClick={() => {
 setOverlayOpacity(tint.opacity);
 setOverlayColor(tint.color);
 }}
 className={`py-1.5 px-1 text-[10px] font-semibold rounded-xl border border-[var(--qr-border)] font-sans transition-all text-center ${
 isSelected
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)]'
 }`}
 >
 {tint.label}
 </button>
 );
 })}
 </div>

 {/* Title text color toggle */}
 <div className="flex items-center justify-between pt-1 border-t border-[var(--qr-border)]/10">
 <span className="text-xs font-bold text-[var(--qr-text)]">Warna Teks Judul</span>
 <div className="flex gap-1">
 <button
 type="button"
 onClick={() => setCardTitleColor('#000000')}
 className={`px-2.5 py-0.5 text-xs font-semibold rounded-xl border border-[var(--qr-border)] font-sans ${
 cardTitleColor === '#000000' ? 'bg-[var(--qr-surface-2)] text-[var(--qr-text)]' : 'bg-[var(--qr-surface)] text-[var(--qr-text)]'
 }`}
 >
 Hitam
 </button>
 <button
 type="button"
 onClick={() => setCardTitleColor('#FFFFFF')}
 className={`px-2.5 py-0.5 text-xs font-semibold rounded-xl border border-[var(--qr-border)] font-sans ${
 cardTitleColor === '#FFFFFF' ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)]' : 'bg-[var(--qr-surface)] text-[var(--qr-text)]'
 }`}
 >
 Putih
 </button>
 </div>
 </div>
 </div>

 {/* Modal Actions */}
 <div className="flex items-center gap-3 pt-2">
 <button
 type="button"
 onClick={onClose}
 className="flex-1 py-2.5 px-4 text-xs font-semibold font-sans bg-[var(--qr-surface)] hover:bg-[var(--qr-surface)] text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] active:scale-[0.98] "
 >
 Batal
 </button>
 <button
 type="button"
 onClick={handleApply}
 className="flex-1 py-2.5 px-4 text-xs font-semibold font-sans bg-[var(--qr-accent)] hover:bg-[var(--qr-accent)]/90 text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] active:scale-[0.98] flex items-center justify-center gap-1.5"
 >
 <Check className="w-4 h-4 stroke-[3]" />
 Terapkan Custom Card
 </button>
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}
