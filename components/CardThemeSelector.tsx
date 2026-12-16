'use client';

import React, { useState, useMemo, useRef, useCallback, useEffect, useTransition } from 'react';
import { CardTheme, CardCategory } from '@/types/cardTheme';
import { CARD_CATEGORIES, ALL_CARD_THEMES } from '@/lib/constants/cardThemes';
import { renderCardThemeMiniPreviewSVG } from '@/lib/qr/cardRenderer';
import CustomCardEditorModal from '@/components/CustomCardEditorModal';
import {
 Layers,
 Search,
 Check,
 ChevronDown,
 Upload,
 Edit3,
 Image as ImageIcon,
 Trash2,
} from 'lucide-react';

interface CardThemeSelectorProps {
 selectedThemeId: string;
 onSelectTheme: (theme: CardTheme) => void;
 qrName?: string;
 currentTheme?: CardTheme;
}

const ThemeCardItem = React.memo(function ThemeCardItem({
 theme,
 isSelected,
 onSelect,
}: {
 theme: CardTheme;
 isSelected: boolean;
 onSelect: (theme: CardTheme) => void;
}) {
 const miniSvg = useMemo(() => {
 return renderCardThemeMiniPreviewSVG(theme, 'SANN STORE');
 }, [theme]);

 return (
 <div
 onClick={(e) => {
 e.preventDefault();
 onSelect(theme);
 }}
 className={`group relative flex flex-col bg-[var(--qr-surface)] rounded-2xl border cursor-pointer transition-all ${
 isSelected
 ? 'border-[var(--qr-accent)] ring-4 ring-[var(--qr-accent)]/25 shadow-[var(--qr-shadow)] scale-[1.01]'
 : 'border-[var(--qr-border)] hover:border-[var(--qr-accent)]/50 hover:shadow-[var(--qr-shadow)]'
 }`}
 >
 {/* Selected Floating Checkmark Badge */}
 {isSelected && (
 <div className="absolute top-2 right-2 z-10 w-5 h-5 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] border-2 border-[var(--qr-accent)] flex items-center justify-center rounded-full shadow-md">
 <Check className="w-3.5 h-3.5 stroke-[3]" />
 </div>
 )}

 {/* Miniature Card Canvas Preview */}
 <div className="w-full aspect-[3/4] bg-[var(--qr-surface)] p-2 flex items-center justify-center overflow-hidden border-b border-[var(--qr-border)]">
 <div
 className="w-full h-full flex items-center justify-center transition-transform group-hover:scale-105 duration-200"
 dangerouslySetInnerHTML={{ __html: miniSvg }}
 />
 </div>

 {/* Theme Details Footer */}
 <div className="p-2 sm:p-2.5 flex flex-col justify-between flex-1 bg-[var(--qr-surface)]">
 <div>
 <div className="flex items-center justify-between gap-1 mb-1">
 <span className="text-[10px] font-sans font-bold px-1.5 py-0.2 bg-[var(--qr-bg)] text-[var(--qr-text)] border border-[var(--qr-border)]/30 rounded truncate">
 {theme.category}
 </span>
 <span className="text-[9px] font-sans text-[var(--qr-text-muted)] ">
 {theme.dimensions.height === 640 ? '1:1 Sq' : 'Stand'}
 </span>
 </div>
 <h4 className="text-xs font-semibold text-[var(--qr-text)] leading-tight line-clamp-1">
 {theme.name}
 </h4>
 </div>

 <p className="text-[10px] text-[var(--qr-text-muted)] leading-snug line-clamp-1 mt-1 font-sans">
 {theme.description}
 </p>
 </div>
 </div>
 );
});

function CardThemeSelectorComponent({
 selectedThemeId,
 onSelectTheme,
 qrName = 'SANN STORE',
 currentTheme,
}: CardThemeSelectorProps) {
 // Tab Switcher: 'presets' (100+ themes) vs 'custom' (Upload & Edit)
 const [activeTab, setActiveTab] = useState<'presets' | 'custom'>(() =>
 selectedThemeId.startsWith('custom-card') ? 'custom' : 'presets'
 );

 // Local optimistic selection for zero-delay visual response
 const [optimisticThemeId, setOptimisticThemeId] = useState<string | null>(null);
 const activeSelectedId = optimisticThemeId ?? selectedThemeId;
 const [, startTransition] = useTransition();

 if (optimisticThemeId !== null && optimisticThemeId === selectedThemeId) {
 setOptimisticThemeId(null);
 }

 const handleSelectThemeOptimistic = useCallback((theme: CardTheme) => {
 setOptimisticThemeId(theme.id);
 startTransition(() => {
 onSelectTheme(theme);
 });
 }, [onSelectTheme]);

 // Existing themes state
 const [activeCategory, setActiveCategory] = useState<CardCategory | 'All'>('All');
 const [searchQuery, setSearchQuery] = useState('');
 const [displayCount, setDisplayCount] = useState(16);

 // Custom Card state
 const [customTheme, setCustomTheme] = useState<CardTheme | null>(() => {
 if (currentTheme?.isCustom) return currentTheme;
 return null;
 });
 const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
 const [isEditorOpen, setIsEditorOpen] = useState(false);
 const [uploadError, setUploadError] = useState<string | null>(null);
 const fileInputRef = useRef<HTMLInputElement>(null);

 // Filter existing themes
 const filteredThemes = useMemo(() => {
 return ALL_CARD_THEMES.filter((theme) => {
 const matchCategory = activeCategory === 'All' || theme.category === activeCategory;
 const matchSearch =
 searchQuery.trim() === '' ||
 theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
 theme.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
 theme.description.toLowerCase().includes(searchQuery.toLowerCase());
 return matchCategory && matchSearch;
 });
 }, [activeCategory, searchQuery]);

 const visibleThemes = useMemo(() => {
 return filteredThemes.slice(0, displayCount);
 }, [filteredThemes, displayCount]);

 // Determine active theme name for display
 const activeThemeDisplay = useMemo(() => {
 if (selectedThemeId.startsWith('custom-card')) {
 return customTheme?.name || 'Custom Card Theme';
 }
 const found = ALL_CARD_THEMES.find((t) => t.id === selectedThemeId);
 return found?.name || ALL_CARD_THEMES[0].name;
 }, [selectedThemeId, customTheme]);

 // Handle custom image file upload
 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;
 processImageFile(file);
 };

 const processImageFile = (file: File) => {
 setUploadError(null);

 // Validate type: PNG, JPG/JPEG, WEBP
 const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
 if (!validTypes.includes(file.type)) {
 setUploadError('Format tidak didukung. Harap upload gambar PNG, JPG, atau WEBP.');
 return;
 }

 // Validate size: max 5MB
 const maxSize = 5 * 1024 * 1024;
 if (file.size > maxSize) {
 setUploadError('Ukuran file terlalu besar (maksimal 5MB).');
 return;
 }

 const reader = new FileReader();
 reader.onload = (event) => {
 const dataUrl = event.target?.result as string;
 if (dataUrl) {
 setPendingImageUrl(dataUrl);
 // Automatically open editor modal so user can crop & position properly
 setIsEditorOpen(true);
 }
 };
 reader.onerror = () => {
 setUploadError('Gagal membaca file gambar. Silakan coba lagi.');
 };
 reader.readAsDataURL(file);
 };

 // Drag and drop handlers
 const handleDragOver = (e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 };

 const handleDrop = (e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 const file = e.dataTransfer.files?.[0];
 if (file) {
 processImageFile(file);
 }
 };

 // Called when user finishes editing in CustomCardEditorModal
 const handleApplyCustomCard = (savedTheme: CardTheme) => {
 setCustomTheme(savedTheme);
 onSelectTheme(savedTheme);
 setActiveTab('custom');
 };

 // Remove / reset custom card
 const handleRemoveCustomCard = () => {
 setCustomTheme(null);
 setPendingImageUrl(null);
 if (selectedThemeId.startsWith('custom-card')) {
 onSelectTheme(ALL_CARD_THEMES[0]);
 setActiveTab('presets');
 }
 };

 return (
 <div className="w-full bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-4 sm:p-5 shadow-[var(--qr-shadow-lg)] space-y-4">
 {/* Header with Title & Active Indicator */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--qr-border)] pb-3">
 <div className="flex items-center gap-2">
 <div className="p-1.5 bg-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)]">
 <Layers className="w-4 h-4 text-[var(--qr-text)]" />
 </div>
 <div>
 <div className="flex items-center gap-2">
 <label className="text-sm font-semibold text-[var(--qr-text)] font-sans">
 CHOOSE CARD THEME
 </label>
 <span className="px-2 py-0.5 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] text-[10px] font-semibold font-sans">
 100+ THEMES &amp; CUSTOM
 </span>
 </div>
 <p className="text-[11px] text-[var(--qr-text-muted)] font-sans">
 Pilih template kartu modern atau upload background kartu kustom Anda sendiri.
 </p>
 </div>
 </div>

 {/* Selected Theme Badge */}
 <div className="flex items-center gap-1.5 self-start sm:self-auto bg-[var(--qr-bg)] px-2.5 py-1 rounded-xl border border-[var(--qr-border)] text-xs font-bold font-sans">
 <span className="text-[var(--qr-text-muted)]">Active:</span>
 <span className="text-[var(--qr-text)] truncate max-w-[140px] sm:max-w-[180px] font-semibold">
 {activeThemeDisplay}
 </span>
 </div>
 </div>

 {/* Primary Tab Switcher: Existing Themes (100+) vs Custom Card */}
 <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)]">
 <button
 type="button"
 onClick={() => setActiveTab('presets')}
 className={`py-2 px-3 text-xs font-semibold font-sans rounded-xl border border-[var(--qr-border)] flex items-center justify-center gap-2 transition-all ${
 activeTab === 'presets'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <Layers className="w-4 h-4" />
 <span>CARD THEMES ({ALL_CARD_THEMES.length}+)</span>
 </button>
 <button
 type="button"
 onClick={() => setActiveTab('custom')}
 className={`py-2 px-3 text-xs font-semibold font-sans rounded-xl border border-[var(--qr-border)] flex items-center justify-center gap-2 transition-all ${
 activeTab === 'custom'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <Upload className="w-4 h-4" />
 <span>CUSTOM CARD {customTheme ? '●' : ''}</span>
 </button>
 </div>

 {/* TAB 1: EXISTING CARD THEMES (100+) */}
 {activeTab === 'presets' && (
 <div className="space-y-4">
 {/* Search Bar & Category Filter */}
 <div className="space-y-2.5">
 {/* Search Bar */}
 <div className="relative">
 <Search className="w-4 h-4 text-[var(--qr-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
 <input
 type="text"
 value={searchQuery}
 onChange={(e) => {
 setSearchQuery(e.target.value);
 setDisplayCount(16);
 }}
 placeholder="Cari tema kartu (e.g. Coral Wave, QRIS, Neo Brutal, Slated, VIP, Cafe)..."
 className="w-full pl-9 pr-3 py-2 text-xs font-bold bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] focus:outline-none focus:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]"
 />
 {searchQuery && (
 <button
 type="button"
 onClick={() => setSearchQuery('')}
 className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--qr-text-muted)] hover:text-[var(--qr-text)] font-sans"
 >
 ✕
 </button>
 )}
 </div>

 {/* Category Filter Pills */}
 <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 scrollbar-thin">
 <button
 type="button"
 onClick={() => {
 setActiveCategory('All');
 setDisplayCount(16);
 }}
 className={`px-3 py-1 text-xs font-semibold whitespace-nowrap transition-all rounded-xl border border-[var(--qr-border)] font-sans ${
 activeCategory === 'All'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-bg)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 All ({ALL_CARD_THEMES.length})
 </button>
 {CARD_CATEGORIES.map((category) => {
 const count = ALL_CARD_THEMES.filter((t) => t.category === category).length;
 const isSelected = activeCategory === category;
 return (
 <button
 key={category}
 type="button"
 onClick={() => {
 setActiveCategory(category);
 setDisplayCount(16);
 }}
 className={`px-3 py-1 text-xs font-semibold whitespace-nowrap transition-all rounded-xl border border-[var(--qr-border)] font-sans ${
 isSelected
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-bg)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 {category} ({count})
 </button>
 );
 })}
 </div>
 </div>

 {/* Miniature Card Previews Grid */}
 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pt-1">
 {visibleThemes.map((theme) => (
 <ThemeCardItem
 key={theme.id}
 theme={theme}
 isSelected={theme.id === activeSelectedId}
 onSelect={handleSelectThemeOptimistic}
 />
 ))}
 </div>

 {/* Empty State */}
 {filteredThemes.length === 0 && (
 <div className="py-10 text-center bg-[var(--qr-surface)] rounded-xl border border-dashed border-[var(--qr-border-strong)]">
 <p className="text-sm font-bold text-[var(--qr-text)] font-sans">
 Tidak ada tema kartu yang cocok dengan pencarian &quot;{searchQuery}&quot;
 </p>
 <button
 type="button"
 onClick={() => {
 setSearchQuery('');
 setActiveCategory('All');
 }}
 className="mt-3 px-4 py-1.5 text-xs font-semibold bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)]"
 >
 Reset Filter
 </button>
 </div>
 )}

 {/* Pagination / Expand More */}
 {filteredThemes.length > displayCount && (
 <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-[var(--qr-border)]/20">
 <span className="text-xs font-sans font-bold text-[var(--qr-text-muted)]">
 Menampilkan {visibleThemes.length} dari {filteredThemes.length} Card Themes
 </span>
 <button
 type="button"
 onClick={() => setDisplayCount((prev) => Math.min(prev + 24, filteredThemes.length))}
 className="w-full sm:w-auto px-4 py-2 text-xs font-semibold bg-[var(--qr-surface)] hover:bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] active:scale-[0.98] flex items-center justify-center gap-1.5 font-sans"
 >
 <ChevronDown className="w-4 h-4" />
 <span>Tampilkan Lebih Banyak ({filteredThemes.length - visibleThemes.length} tema lagi)</span>
 </button>
 </div>
 )}
 </div>
 )}

 {/* TAB 2: CUSTOM CARD (UPLOAD & EDIT) */}
 {activeTab === 'custom' && (
 <div className="space-y-4 pt-1">
 {/* Hidden File Input */}
 <input
 ref={fileInputRef}
 type="file"
 accept="image/png,image/jpeg,image/jpg,image/webp"
 onChange={handleFileChange}
 className="hidden"
 />

 {uploadError && (
 <div className="p-3 bg-[var(--qr-danger)]/20 border-2 border-[var(--qr-danger)] text-xs font-bold text-[var(--qr-text)] font-sans">
 ⚠️ {uploadError}
 </div>
 )}

 {/* Condition A: No Custom Card Uploaded Yet */}
 {!customTheme ? (
 <div
 onDragOver={handleDragOver}
 onDrop={handleDrop}
 onClick={() => fileInputRef.current?.click()}
 className="rounded-2xl border border-dashed border-[var(--qr-border-strong)] bg-[var(--qr-surface)] hover:bg-[var(--qr-accent)]/10 p-8 sm:p-12 text-center cursor-pointer transition-all shadow-[var(--qr-shadow)] flex flex-col items-center justify-center gap-3 group"
 >
 <div className="w-14 h-14 bg-[var(--qr-surface)] border border-[var(--qr-border)] rounded-full flex items-center justify-center shadow-[var(--qr-shadow-sm)] group-hover:scale-110 transition-transform">
 <Upload className="w-7 h-7 text-[var(--qr-text)]" />
 </div>
 <div className="space-y-1 max-w-md">
 <h4 className="text-sm font-semibold font-sans text-[var(--qr-text)]">
 UPLOAD GAMBAR / TEMPLATE CARD SENDIRI
 </h4>
 <p className="text-xs text-[var(--qr-text-muted)] font-sans leading-relaxed">
 Tarik dan lepas file di sini, atau klik untuk memilih file dari komputer atau HP Anda.
 </p>
 <p className="text-[11px] font-sans font-bold text-[var(--qr-text-muted)]">
 Format didukung: PNG, JPG, JPEG, WEBP (Maksimal 5MB)
 </p>
 </div>
 <button
 type="button"
 className="mt-2 px-5 py-2.5 bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans shadow-[var(--qr-shadow)] group-hover:bg-[var(--qr-accent)]/90"
 >
 PILIH GAMBAR DARI PERANGKAT
 </button>
 </div>
 ) : (
 /* Condition B: Custom Card Has Been Uploaded & Created */
 <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-5 bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)]">
 {/* Left Column: Miniature Card Preview */}
 <div className="md:col-span-5 flex flex-col items-center justify-center">
 <div
 className={`w-full max-w-[220px] bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] shadow-[var(--qr-shadow)] overflow-hidden ${
 customTheme.dimensions.height === 640 ? 'aspect-square' : 'aspect-[640/880]'
 }`}
 >
 <div
 className="w-full h-full"
 dangerouslySetInnerHTML={{
 __html: renderCardThemeMiniPreviewSVG(customTheme, qrName || 'SANN STORE'),
 }}
 />
 </div>
 <span className="mt-2 text-[10px] font-sans font-bold text-[var(--qr-text-muted)] ">
 Rasio Card: {customTheme.dimensions.height === 640 ? 'Square (1:1)' : 'Portrait Standee (3:4)'}
 </span>
 </div>

 {/* Right Column: Custom Card Controls & Actions */}
 <div className="md:col-span-7 flex flex-col justify-between space-y-4">
 <div className="space-y-2">
 <div className="flex items-center gap-2">
 <span className="px-2 py-0.5 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] text-[10px] font-semibold font-sans">
 CUSTOM CARD ACTIVE
 </span>
 {selectedThemeId === customTheme.id && (
 <span className="px-2 py-0.5 bg-[var(--qr-accent)] text-[var(--qr-bg)] text-[10px] font-semibold font-sans flex items-center gap-1 rounded-lg border border-[var(--qr-border)]">
 <Check className="w-3 h-3 stroke-[3]" /> Terpasang di Preview
 </span>
 )}
 </div>
 <h4 className="text-base font-semibold font-sans text-[var(--qr-text)]">
 {customTheme.name}
 </h4>
 <p className="text-xs text-[var(--qr-text)] leading-relaxed font-sans">
 Template kartu custom buatan Anda digunakan sebagai latar belakang kartu. QR code, nama QR,
 dan tombol CTA &quot;SCAN ME&quot; ditempatkan otomatis di atasnya secara rapi dan presisi.
 </p>
 </div>

 {/* Action Buttons: Edit, Change, Remove */}
 <div className="space-y-2.5 pt-2 border-t border-[var(--qr-border)]/10">
 <div className="flex flex-wrap items-center gap-2">
 {/* EDIT Button (Crop, Zoom, Reposition) */}
 <button
 type="button"
 onClick={() => {
 setPendingImageUrl(customTheme.customBackgroundImage || null);
 setIsEditorOpen(true);
 }}
 className="flex-1 min-w-[130px] py-2 px-3 bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans shadow-[var(--qr-shadow-sm)] active:scale-[0.98] flex items-center justify-center gap-1.5"
 >
 <Edit3 className="w-3.5 h-3.5" />
 <span>Edit crop / position</span>
 </button>

 {/* Change Image Button */}
 <button
 type="button"
 onClick={() => fileInputRef.current?.click()}
 className="py-2 px-3 bg-[var(--qr-surface)] hover:bg-[var(--qr-surface)] text-[var(--qr-text)] rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans shadow-[var(--qr-shadow-sm)] active:scale-[0.98] flex items-center justify-center gap-1.5"
 >
 <ImageIcon className="w-3.5 h-3.5" />
 <span>Ganti Gambar</span>
 </button>

 {/* Delete Custom Card */}
 <button
 type="button"
 onClick={handleRemoveCustomCard}
 className="p-2 bg-[var(--qr-danger)] text-[var(--qr-text)] hover:opacity-90 rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] active:scale-[0.98] "
 title="Hapus Custom Card"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>

 {/* Apply if not currently active */}
 {selectedThemeId !== customTheme.id && (
 <button
 type="button"
 onClick={() => onSelectTheme(customTheme)}
 className="w-full py-2 px-4 bg-[var(--qr-surface-2)] text-[var(--qr-accent)] rounded-xl border border-[var(--qr-border)] text-xs font-semibold font-sans shadow-[0_0_20px_-4px_var(--qr-accent)] flex items-center justify-center gap-1.5"
 >
 <Check className="w-4 h-4 stroke-[3]" />
 <span>Gunakan Tema Custom Ini Sekarang</span>
 </button>
 )}
 </div>
 </div>
 </div>
 )}

 {/* Quick Informational Tip */}
 <div className="p-3 bg-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] text-xs text-[var(--qr-text)] flex items-start gap-2">
 <span className="text-base">💡</span>
 <div className="space-y-0.5">
 <p className="font-bold text-[var(--qr-text)] font-sans">Tips Custom Card:</p>
 <p className="text-[11px]">
 Tekan tombol <strong>EDIT</strong> untuk mengatur rasio (Portrait atau Square), zoom gambar, dan
 menggeser fokus area artwork agar QR Code dan Nama QR tidak menutupi bagian penting gambar Anda.
 </p>
 </div>
 </div>
 </div>
 )}

 {/* CUSTOM CARD EDITOR MODAL */}
 {isEditorOpen && pendingImageUrl && (
 <CustomCardEditorModal
 isOpen={isEditorOpen}
 onClose={() => setIsEditorOpen(false)}
 imageUrl={pendingImageUrl}
 initialSettings={customTheme?.customImageSettings}
 currentQrName={qrName}
 onApplyCustomCard={handleApplyCustomCard}
 />
 )}
 </div>
 );
}

const CardThemeSelector = React.memo(CardThemeSelectorComponent);
export default CardThemeSelector;
