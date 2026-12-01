import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nivaran-360 | CM Helpline 181 Root-Cause Intelligence (Madhya Pradesh)',
  description:
    'De-identified Root-Cause Clustering, Resolution-Quality Review Signals, and Explainable AI Decision Support for Madhya Pradesh Public Service Management (CM Helpline 181).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
