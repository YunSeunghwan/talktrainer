import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SettingsModal } from '@/components/settings-modal';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SST Talk Trainer',
  description: 'Social Skills Training with AI Coach',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SettingsModal />
        <main className="min-h-screen bg-background">
          {children}
        </main>
      </body>
    </html>
  );
}
