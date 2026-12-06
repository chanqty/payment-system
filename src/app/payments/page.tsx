'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { PaymentTable } from '@/components/payments/PaymentTable';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';
import { PaymentApprovalModal } from '@/components/payments/PaymentApprovalModal';
import { ReceiptViewerModal } from '@/components/payments/ReceiptViewerModal';
import { Payment } from '@/types';
import { CreditCard, PlusCircle, Clock, ShieldAlert } from 'lucide-react';

export default function PaymentsPage() {
  const { payments, isAdmin, systemSettings } = useApp();

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);

  const pendingPayments = payments.filter((p) => p.verification_status === 'PENDING');
  const approvedPayments = payments.filter((p) => p.verification_status === 'APPROVED');
  const totalApprovedSum = approvedPayments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" /> Payment Collections & Verification Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Submit payment collections, review GCash/Maya/Bank references & verify transactions
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all shrink-0 active:scale-95"
          >
            <PlusCircle className="w-4 h-4" /> Record New Payment
          </button>
        ) : (
          <div className="px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-indigo-500" />
            <span>Transparency View (Read-Only)</span>
          </div>
        )}
      </div>

      {/* Stats Quick Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-amber-600 block">Pending Verification</span>
            <div className="text-xl font-extrabold text-amber-700 mt-0.5">
              {pendingPayments.length} Payments
            </div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-600 block">Approved Collections</span>
            <div className="text-xl font-extrabold text-emerald-700 mt-0.5">
              {systemSettings.currency_symbol}
              {totalApprovedSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Transactions</span>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">
              {payments.length} Recorded
            </div>
          </div>
          <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Payment Table */}
      <PaymentTable
        payments={payments}
        onSelectPayment={(p) => setSelectedPayment(p)}
        onViewReceipt={(url) => setReceiptUrl(url)}
      />

      {/* Modals */}
      <PaymentFormModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
      />

      <PaymentApprovalModal
        payment={selectedPayment}
        isOpen={!!selectedPayment}
        onClose={() => setSelectedPayment(null)}
        onViewReceipt={(url) => setReceiptUrl(url)}
      />

      <ReceiptViewerModal url={receiptUrl} onClose={() => setReceiptUrl(null)} />
    </div>
  );
}
