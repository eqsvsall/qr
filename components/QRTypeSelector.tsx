'use client';

import React, { useState, useEffect, useCallback, useTransition } from 'react';
import {
 Link2,
 FileText,
 MessageCircle,
 Mail,
 Phone,
 MessageSquare,
 Wifi,
 MapPin,
 UserSquare2,
 Calendar,
 Code2,
} from 'lucide-react';
import { QRType, QRTypeOption } from '@/types/qr';

interface QRTypeSelectorProps {
 selectedType: QRType;
 onSelectType: (type: QRType) => void;
}

export const QR_TYPE_OPTIONS: QRTypeOption[] = [
 { id: 'url', label: 'URL / Website', iconName: 'Link2', description: 'Open any website link', placeholder: 'https://' },
 { id: 'text', label: 'Plain Text', iconName: 'FileText', description: 'Raw textual notes or codes', placeholder: 'Enter text' },
 { id: 'whatsapp', label: 'WhatsApp', iconName: 'MessageCircle', description: 'Direct WhatsApp chat & message', placeholder: 'Phone & message' },
 { id: 'email', label: 'Email', iconName: 'Mail', description: 'Pre-filled email compose', placeholder: 'Recipient email' },
 { id: 'phone', label: 'Phone Call', iconName: 'Phone', description: 'Instant dial prompt', placeholder: 'Phone number' },
 { id: 'sms', label: 'SMS', iconName: 'MessageSquare', description: 'Send text message', placeholder: 'Recipient & message' },
 { id: 'wifi', label: 'Wi-Fi Network', iconName: 'Wifi', description: '1-tap auto connect Wi-Fi', placeholder: 'SSID & Password' },
 { id: 'location', label: 'Location / Maps', iconName: 'MapPin', description: 'Google Maps directions', placeholder: 'Coordinates / place' },
 { id: 'vcard', label: 'vCard / Contact', iconName: 'UserSquare2', description: 'Digital business contact card', placeholder: 'Name, phone, email' },
 { id: 'event', label: 'Calendar Event', iconName: 'Calendar', description: 'Add event to phone calendar', placeholder: 'Title & dates' },
 { id: 'custom', label: 'Custom Payload', iconName: 'Code2', description: 'Raw payload for devs', placeholder: 'Raw string' },
];

function getIcon(name: string) {
 switch (name) {
 case 'Link2':
 return <Link2 className="w-4 h-4" />;
 case 'FileText':
 return <FileText className="w-4 h-4" />;
 case 'MessageCircle':
 return <MessageCircle className="w-4 h-4" />;
 case 'Mail':
 return <Mail className="w-4 h-4" />;
 case 'Phone':
 return <Phone className="w-4 h-4" />;
 case 'MessageSquare':
 return <MessageSquare className="w-4 h-4" />;
 case 'Wifi':
 return <Wifi className="w-4 h-4" />;
 case 'MapPin':
 return <MapPin className="w-4 h-4" />;
 case 'UserSquare2':
 return <UserSquare2 className="w-4 h-4" />;
 case 'Calendar':
 return <Calendar className="w-4 h-4" />;
 case 'Code2':
 default:
 return <Code2 className="w-4 h-4" />;
 }
}

function QRTypeSelectorComponent({ selectedType, onSelectType }: QRTypeSelectorProps) {
 const [optimisticType, setOptimisticType] = useState<QRType | null>(null);
 const activeType = optimisticType ?? selectedType;
 const [, startTransition] = useTransition();

 if (optimisticType !== null && optimisticType === selectedType) {
 setOptimisticType(null);
 }

 const handleSelect = useCallback((type: QRType) => {
 setOptimisticType(type);
 startTransition(() => {
 onSelectType(type);
 });
 }, [onSelectType]);

 return (
 <div className="w-full">
 <div className="flex items-center justify-between mb-2">
 <label className="text-xs font-semibold text-[var(--qr-text)] flex items-center gap-1.5 font-sans">
 <span className="w-2.5 h-2.5 bg-[var(--qr-surface-2)] inline-block"></span>
 1. Select QR Code Type
 </label>
 <span className="text-[11px] font-bold text-[var(--qr-text-muted)] font-sans">
 {QR_TYPE_OPTIONS.find((t) => t.id === activeType)?.label}
 </span>
 </div>

 {/* Horizontal scrolling ribbon on mobile, wrapping grid on desktop */}
 <div className="flex overflow-x-auto pb-2 gap-2 sm:grid sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 no-scrollbar">
 {QR_TYPE_OPTIONS.map((opt) => {
 const isSelected = activeType === opt.id;
 return (
 <button
 key={opt.id}
 type="button"
 onClick={(e) => {
 e.preventDefault();
 handleSelect(opt.id);
 }}
 className={`flex-shrink-0 flex items-center sm:flex-col sm:justify-center gap-2 px-3 py-2 sm:py-2.5 rounded-xl border border-[var(--qr-border)] text-left sm:text-center transition-all min-w-[130px] sm:min-w-0 ${
 isSelected
 ? 'bg-[var(--qr-surface-2)] text-[var(--qr-accent)] font-semibold shadow-[0_0_24px_-4px_var(--qr-accent)] translate-x-[-1px] translate-y-[-1px]'
 : 'bg-[var(--qr-surface)] text-[var(--qr-text)] font-bold shadow-[var(--qr-shadow-sm)] hover:bg-[var(--qr-surface-2)] active:scale-[0.98] active:shadow-none'
 }`}
 >
 <div
 className={`w-7 h-7 flex items-center justify-center rounded-lg border border-[var(--qr-border)] ${
 isSelected ? 'bg-[var(--qr-accent)] text-[var(--qr-bg)]' : 'bg-[var(--qr-surface)] text-[var(--qr-text)]'
 }`}
 >
 {getIcon(opt.iconName)}
 </div>
 <div className="leading-tight">
 <div className="text-xs font-semibold truncate">{opt.label}</div>
 </div>
 </button>
 );
 })}
 </div>
 </div>
 );
}

const QRTypeSelector = React.memo(QRTypeSelectorComponent);
export default QRTypeSelector;

