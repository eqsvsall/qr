'use client';

import React, { useState, useMemo, useCallback, useTransition } from 'react';
import { STYLE_PRESETS, STYLE_CATEGORIES } from '@/lib/constants/styles';
import { DEFAULT_DESIGN_CONFIG } from '@/lib/constants/defaults';
import { StylePreset, QRDesignConfig } from '@/types/qr';
import { Search, Star, Check, ChevronDown } from 'lucide-react';
import { generateQRSVG } from '@/lib/qr/engine';

interface PresetSelectorProps {
 currentConfig: QRDesignConfig;
 onSelectPreset: (preset: StylePreset) => void;
}

// Module-level memoization cache so 120+ presets render instantly with zero lag
const PRESET_PREVIEW_CACHE = new Map<string, string>();

function getPresetPreviewSVG(preset: StylePreset): string {
 if (PRESET_PREVIEW_CACHE.has(preset.id)) {
 return PRESET_PREVIEW_CACHE.get(preset.id)!;
 }
 try {
 const fullConfig: QRDesignConfig = {
 ...DEFAULT_DESIGN_CONFIG,
 ...preset.config,
 quietZone: 2, // compact quiet zone so dots and finder corners are large and clearly visible
 };
 const svg = generateQRSVG({
 payload: 'https://qr.design',
 config: fullConfig,
 qrName: preset.name,
 renderSize: 140,
 idPrefix: `p-${preset.id}`,
 });
 PRESET_PREVIEW_CACHE.set(preset.id, svg);
 return svg;
 } catch {
 return '';
 }
}

const PresetCardItem = React.memo(function PresetCardItem({
 preset,
 isCurrent,
 isFav,
 onToggleFav,
 onSelect,
}: {
 preset: StylePreset;
 isCurrent: boolean;
 isFav: boolean;
 onToggleFav: (id: string, e: React.MouseEvent) => void;
 onSelect: (preset: StylePreset) => void;
}) {
 const svgMarkup = useMemo(() => getPresetPreviewSVG(preset), [preset]);

 return (
 <div
 onClick={(e) => {
 e.preventDefault();
 onSelect(preset);
 }}
 className={`group relative p-2 rounded-xl border border-[var(--qr-border)] cursor-pointer transition-all flex flex-col justify-between ${
 isCurrent
 ? 'bg-[var(--qr-accent)] text-[var(--qr-bg)] ring-2 ring-[var(--qr-bg)] shadow-[var(--qr-shadow)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface-2)] shadow-[var(--qr-shadow-sm)] active:scale-[0.98] active:shadow-none'
 }`}
 >
 {/* Visual Real QR SVG preview */}
 <div
 className="w-full aspect-square rounded-xl border border-[var(--qr-border)] mb-2 flex items-center justify-center p-1.5 relative overflow-hidden bg-[var(--qr-surface)] shadow-inner"
 style={{
 backgroundColor:
 preset.config.background === 'transparent'
 ? '#F9FAFB'
 : preset.config.background,
 }}
 >
 {/* Real rendered QR SVG */}
 <div
 className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:object-contain"
 dangerouslySetInnerHTML={{ __html: svgMarkup }}
 />

 {/* Favorite star toggle */}
 <button
 type="button"
 onClick={(e) => onToggleFav(preset.id, e)}
 className="absolute top-1 right-1 p-1 bg-[var(--qr-surface)]/95 border border-[var(--qr-border)] rounded-sm shadow-sm hover:scale-110 transition-transform z-10"
 title={isFav ? 'Remove from favorites' : 'Add to favorites'}
 >
 <Star
 className={`w-3.5 h-3.5 ${
 isFav ? 'fill-[var(--qr-danger)] text-[var(--qr-danger)]' : 'text-[var(--qr-text-muted)]'
 }`}
 />
 </button>

 {/* Selected Indicator */}
 {isCurrent && (
 <div className="absolute inset-0 bg-[var(--qr-surface-2)]/15 flex items-end justify-center pb-1 pointer-events-none">
 <span className="bg-[var(--qr-surface-2)] text-[var(--qr-accent)] px-1.5 py-0.5 text-[9px] font-semibold rounded-lg border border-[var(--qr-border)] flex items-center gap-0.5 shadow-sm">
 <Check className="w-2.5 h-2.5" /> SELECTED
 </span>
 </div>
 )}
 </div>

 {/* Preset metadata */}
 <div className="space-y-0.5">
 <div className="text-[9.5px] font-semibold text-[var(--qr-text-muted)] font-sans flex items-center justify-between">
 <span>{preset.category}</span>
 <span className="text-[9px] text-[var(--qr-text-faint)] capitalize">{preset.config.dotStyle}</span>
 </div>
 <div className="text-xs font-semibold text-[var(--qr-text)] truncate leading-tight" title={preset.name}>
 {preset.name}
 </div>
 </div>
 </div>
 );
});

function PresetSelectorComponent({ onSelectPreset }: PresetSelectorProps) {
 const [selectedCategory, setSelectedCategory] = useState<string>('All');
 const [searchQuery, setSearchQuery] = useState<string>('');
 const [displayCount, setDisplayCount] = useState<number>(20);
 const [, startTransition] = useTransition();

 const [favorites, setFavorites] = useState<string[]>(() => {
 if (typeof window !== 'undefined') {
 try {
 const stored = localStorage.getItem('qr_favorite_styles');
 return stored ? JSON.parse(stored) : [];
 } catch {
 return [];
 }
 }
 return [];
 });
 const [activePresetId, setActivePresetId] = useState<string>('');

 const toggleFavorite = useCallback((id: string, e: React.MouseEvent) => {
 e.stopPropagation();
 setFavorites((prev) => {
 const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
 try {
 localStorage.setItem('qr_favorite_styles', JSON.stringify(next));
 } catch {
 // ignore
 }
 return next;
 });
 }, []);

 const handleSelectPresetOptimistic = useCallback((preset: StylePreset) => {
 setActivePresetId(preset.id);
 startTransition(() => {
 onSelectPreset(preset);
 });
 }, [onSelectPreset]);

 // Filter presets based on category and search query
 const filteredPresets = useMemo(() => {
 return STYLE_PRESETS.filter((p) => {
 // Category match
 if (selectedCategory === 'Favorites') {
 if (!favorites.includes(p.id)) return false;
 } else if (selectedCategory !== 'All' && p.category !== selectedCategory) {
 return false;
 }

 // Search match
 if (searchQuery.trim()) {
 const q = searchQuery.toLowerCase();
 return (
 p.name.toLowerCase().includes(q) ||
 p.category.toLowerCase().includes(q) ||
 p.description.toLowerCase().includes(q)
 );
 }

 return true;
 });
 }, [selectedCategory, searchQuery, favorites]);

 const visiblePresets = useMemo(() => {
 return filteredPresets.slice(0, displayCount);
 }, [filteredPresets, displayCount]);

 return (
 <div className="w-full bg-[var(--qr-surface)] rounded-2xl border border-[var(--qr-border)] p-4 sm:p-5 shadow-[var(--qr-shadow)] space-y-4">
 {/* Header & Search */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--qr-border)] pb-3">
 <div className="flex items-center gap-2">
 <label className="text-xs font-semibold text-[var(--qr-text)] flex items-center gap-1.5 font-sans">
 <span className="w-2.5 h-2.5 bg-[var(--qr-accent)] inline-block"></span>
 3. Choose Style Preset ({STYLE_PRESETS.length}+ Available)
 </label>
 </div>

 {/* Search Bar */}
 <div className="relative w-full sm:w-64">
 <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--qr-text-muted)]" />
 <input
 type="text"
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 placeholder="Search styles (e.g. Neon, Retro)..."
 className="w-full pl-8 pr-3 py-1.5 text-xs font-bold bg-[var(--qr-surface)] rounded-xl border border-[var(--qr-border)] focus:outline-none focus:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]"
 />
 </div>
 </div>

 {/* Category Pills (Horizontal scrolling) */}
 <div className="flex overflow-x-auto pb-2 gap-1.5 no-scrollbar">
 <button
 type="button"
 onClick={() => setSelectedCategory('All')}
 className={`px-3 py-1 text-xs font-semibold rounded-xl border border-[var(--qr-border)] whitespace-nowrap transition-all ${
 selectedCategory === 'All'
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 ALL ({STYLE_PRESETS.length})
 </button>

 <button
 type="button"
 onClick={() => setSelectedCategory('Favorites')}
 className={`px-3 py-1 text-xs font-semibold rounded-xl border border-[var(--qr-border)] whitespace-nowrap transition-all flex items-center gap-1 ${
 selectedCategory === 'Favorites'
 ? 'bg-[var(--qr-danger)] text-[var(--qr-text)] shadow-[var(--qr-shadow-sm)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 <Star className="w-3 h-3 fill-current" />
 <span>FAVORITES ({favorites.length})</span>
 </button>

 {STYLE_CATEGORIES.map((cat) => {
 const count = STYLE_PRESETS.filter((p) => p.category === cat).length;
 const isSelected = selectedCategory === cat;
 return (
 <button
 key={cat}
 type="button"
 onClick={() => setSelectedCategory(cat)}
 className={`px-2.5 py-1 text-xs font-bold rounded-xl border border-[var(--qr-border)] whitespace-nowrap transition-all ${
 isSelected
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] shadow-[0_0_20px_-4px_var(--qr-accent)]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] hover:bg-[var(--qr-surface)] shadow-[var(--qr-shadow-sm)]'
 }`}
 >
 {cat} ({count})
 </button>
 );
 })}
 </div>

 {/* Preset Cards Grid */}
 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[420px] sm:max-h-[460px] overflow-y-auto p-1.5 pr-2 no-scrollbar rounded-xl border border-[var(--qr-border)] bg-[var(--qr-surface)]">
 {filteredPresets.length === 0 ? (
 <div className="col-span-full py-8 text-center text-xs font-bold text-[var(--qr-text-muted)] font-sans">
 No style presets found for &quot;{searchQuery}&quot; in this category.
 </div>
 ) : (
 visiblePresets.map((preset) => (
 <PresetCardItem
 key={preset.id}
 preset={preset}
 isCurrent={activePresetId === preset.id}
 isFav={favorites.includes(preset.id)}
 onToggleFav={toggleFavorite}
 onSelect={handleSelectPresetOptimistic}
 />
 ))
 )}
 </div>

 {/* Load More Button for Smooth Mobile Performance */}
 {filteredPresets.length > displayCount && (
 <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-[var(--qr-border)]/20">
 <span className="text-xs font-sans font-bold text-[var(--qr-text-muted)]">
 Menampilkan {visiblePresets.length} dari {filteredPresets.length} Styles
 </span>
 <button
 type="button"
 onClick={() => setDisplayCount((prev) => Math.min(prev + 25, filteredPresets.length))}
 className="w-full sm:w-auto px-4 py-2 text-xs font-semibold bg-[var(--qr-surface)] hover:bg-[var(--qr-accent)] text-[var(--qr-bg)] rounded-xl border border-[var(--qr-border)] shadow-[var(--qr-shadow-sm)] active:scale-[0.98] flex items-center justify-center gap-1.5 font-sans"
 >
 <ChevronDown className="w-4 h-4" />
 <span>Tampilkan Lebih Banyak ({filteredPresets.length - visiblePresets.length} style lagi)</span>
 </button>
 </div>
 )}
 </div>
 );
}

const PresetSelector = React.memo(PresetSelectorComponent);
export default PresetSelector;

