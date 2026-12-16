import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
 title: 'QR Studio - Visual QR Code Generator',
 description: 'Design QR codes with 100+ visual styles and 100+ card themes (QRIS, fluid waves, geometric, standees), live canvas preview, and high-resolution exports.',
 openGraph: {
 title: 'QR Studio - Visual QR Code Generator',
 description: 'Design QR codes with 100+ visual styles and 100+ card themes (QRIS, fluid waves, geometric, standees), live canvas preview, and high-resolution exports.',
 type: 'website',
 },
 twitter: {
 card: 'summary_large_image',
 title: 'QR Studio',
 description: 'Design QR codes with 100+ visual styles and 100+ card themes (QRIS, fluid waves, geometric, standees), live canvas preview, and high-resolution exports.',
 },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
 return (
 <html lang="en">
 <head>
 <link rel="preconnect" href="https://fonts.googleapis.com" />
 <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
 {/* UI typography + dynamic preview/card fonts */}
 <link
 href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Cabinet+Grotesk:wght@700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@700;800&family=Cinzel:wght@600;700&family=Playfair+Display:ital,wght@0,600;1,600&family=Bungee&family=Righteous&family=Press+Start+2P&family=Outfit:wght@500;600;700;800&display=swap"
 rel="stylesheet"
 />
 </head>
 <body className="min-h-screen bg-[var(--qr-bg)] text-[var(--qr-text)] antialiased font-sans selection:bg-[var(--qr-accent)] selection:text-[var(--qr-bg)]" suppressHydrationWarning>
 {children}
 </body>
 </html>
 );
}
