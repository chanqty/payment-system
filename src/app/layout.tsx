'use client';

import React, { useState } from 'react';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRecordPaymentModalOpen, setIsRecordPaymentModalOpen] = useState(false);

  return (
    <html lang="en" className="h-full">
      <head>
        <title>IPRIME SPORTSWEAR</title>
        <meta name="description" content="IPRIME SPORTSWEAR Payment & Collection Management System" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className="bg-slate-50 text-slate-900 min-h-screen font-sans antialiased flex flex-col">
        <AppProvider>
          <div className="flex flex-col min-h-screen w-full bg-slate-50/60">
            {/* Full-width Top Navigation Bar */}
            <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

            {/* Main Content Layout Container */}
            <div className="flex flex-1 w-full min-h-[calc(100vh-65px)]">
              {/* Sidebar */}
              <Sidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                onOpenRecordPaymentModal={() => setIsRecordPaymentModalOpen(true)}
              />

              {/* Responsive Page Body Container */}
              <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 max-w-[1650px] mx-auto overflow-x-hidden">
                {children}
              </main>
            </div>
          </div>

          {/* Global Record Payment Modal */}
          <PaymentFormModal
            isOpen={isRecordPaymentModalOpen}
            onClose={() => setIsRecordPaymentModalOpen(false)}
          />
        </AppProvider>
      </body>
    </html>
  );
}
