import type { Metadata } from 'next';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'Digital PMO - Agentic Project Management',
  description:
    'AI-powered Digital PMO platform for agentic project management, providing real-time insights, budget tracking, and intelligent alerts.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Sidebar />

        {/* Main content area offset by sidebar width */}
        <div className="flex min-h-screen flex-col lg:pl-64">
          <Header />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
