import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
// 1. Import Providers yang menampung Redux & React Query
import { Providers } from './providers';
import { Toaster } from '@/components/ui/sonner'; // Import Sonner

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Library Web App',
  description: 'Aplikasi Manajemen Perpustakaan Digital',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='id'>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* 2. Bungkus children agar seluruh aplikasi punya akses ke Store & Query Client */}
        <Providers>
          {children}
          <Toaster position='top-center' richColors />
        </Providers>
      </body>
    </html>
  );
}
