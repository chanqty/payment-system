'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Payment } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import {
  X,
  CheckCircle2,
  XCircle,
  FileText,
  Calendar,
  CreditCard,
  User,
  Building2,
  Eye,
  AlertTriangle,
} from 'lucide-react';

interface PaymentApprovalModalProps {
  payment: Payment | null;
  isOpen: boolean;
  onClose: () => void;
  onViewReceipt?: (url: string) => void;
}

export const PaymentApprovalModal: React.FC<PaymentApprovalModalProps> = ({
  payment,
  isOpen,
  onClose,
  onViewReceipt,
}) => {
  const { teams, members, approvePayment, rejectPayment, systemSettings, isAdmin } = useApp();
  const [adminRemarks, setAdminRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !payment) return null;

  const team = teams.find((t) => t.id === payment.team_id);
  const member = members.find((m) => m.id === payment.member_id);

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await approvePayment(payment.id, adminRemarks);
      onClose();
    } catch (e: any) {
      alert(e.message || 'Error approving payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!adminRemarks.trim()) {
      alert('Please provide a reason or note for rejecting this payment.');
      return;
    }
    setIsProcessing(true);
    try {
      await rejectPayment(payment.id, adminRemarks);
      onClose();
    } catch (e: any) {
      alert(e.message || 'Error rejecting payment');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                {payment.txn_id}
              </span>
              <StatusBadge status={payment.verification_status} size="sm" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mt-1">Payment Verification Details</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Amount Card */}
          <div className="p-4 bg-gradient-to-r from-slate-50 to-blue-50/40 rounded-xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Submitted Amount
              </span>
              <div className="text-2xl font-black text-slate-900 mt-0.5">
                {systemSettings.currency_symbol}
                {payment.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Method
              </span>
              <div className="text-sm font-bold text-slate-800 mt-0.5">{payment.payment_method}</div>
            </div>
          </div>

          {/* Details Table */}
          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" /> Member Name:
              </span>
              <span className="font-bold text-slate-800">{member?.full_name || 'Unknown'}</span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Team:
              </span>
              <span className="font-bold text-slate-800">{team?.name || 'Unknown'}</span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-400" /> Reference Number:
              </span>
              <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {payment.reference_number}
              </span>
            </div>

            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Payment Date:
              </span>
              <span className="font-medium text-slate-800">{payment.payment_date}</span>
            </div>

            {payment.notes && (
              <div className="py-2">
                <span className="text-slate-500 font-medium block mb-1">User Notes:</span>
                <p className="p-2.5 bg-slate-50 rounded-lg text-slate-700 font-medium text-xs">
                  {payment.notes}
                </p>
              </div>
            )}
          </div>

          {/* Receipt Preview */}
          {payment.receipt_url && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Attached Receipt Proof
              </span>
              <div className="relative group border border-slate-200 rounded-xl overflow-hidden bg-slate-900">
                <img
                  src={payment.receipt_url}
                  alt="Receipt attachment"
                  className="w-full h-44 object-contain"
                />
                <button
                  type="button"
                  onClick={() => onViewReceipt && onViewReceipt(payment.receipt_url!)}
                  className="absolute inset-0 flex items-center justify-center bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold text-xs gap-2"
                >
                  <Eye className="w-4 h-4" /> Click to expand image
                </button>
              </div>
            </div>
          )}

          {/* Admin Remarks Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Admin Remarks / Verification Notes
            </label>
            <textarea
              rows={2}
              value={adminRemarks}
              onChange={(e) => setAdminRemarks(e.target.value)}
              placeholder="e.g. Verified via GCash portal reference ID match..."
              disabled={!isAdmin}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-60"
            />
          </div>

          {!isAdmin && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-amber-800 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>You are in Guest Read-Only mode. Login as Admin to approve or reject payments.</span>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            Close
          </button>

          {isAdmin && payment.verification_status === 'PENDING' && (
            <>
              <button
                onClick={handleReject}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Reject Payment
              </button>
              <button
                onClick={handleApprove}
                disabled={isProcessing}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve Payment
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
