'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { MemberTable } from '@/components/members/MemberTable';
import { PaymentTable } from '@/components/payments/PaymentTable';
import { MemberFormModal } from '@/components/members/MemberFormModal';
import { TeamFormModal } from '@/components/teams/TeamFormModal';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';
import { PaymentApprovalModal } from '@/components/payments/PaymentApprovalModal';
import { ReceiptViewerModal } from '@/components/payments/ReceiptViewerModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { MemberWithStats, Payment } from '@/types';
import {
  Building2,
  Users,
  Wallet,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  CreditCard,
  ArrowLeft,
  Edit3,
} from 'lucide-react';
import Link from 'next/link';

export default function TeamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.id as string;

  const {
    teams,
    allMembersWithStats,
    payments,
    getTeamStats,
    deleteMember,
    systemSettings,
    isAdmin,
  } = useApp();

  const team = teams.find((t) => t.id === teamId);
  const stats = getTeamStats(teamId);
  const symbol = systemSettings.currency_symbol;

  const [activeTab, setActiveTab] = useState<'members' | 'payments'>('members');

  // Modals state
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<MemberWithStats | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<MemberWithStats | null>(null);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentMemberId, setPaymentMemberId] = useState('');

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);

  if (!team || !stats) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">Team Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested team does not exist or was removed.</p>
        <Link
          href="/teams"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Teams
        </Link>
      </div>
    );
  }

  const teamMembers = allMembersWithStats.filter((m) => m.team_id === teamId);
  const teamPayments = payments.filter((p) => p.team_id === teamId);

  const handleDeleteMemberConfirm = async () => {
    if (memberToDelete) {
      await deleteMember(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/teams"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white bg-slate-100 rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Teams
        </Link>
      </div>

      {/* Team Summary Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-blue-600 text-white rounded-2xl shadow-md shadow-blue-500/20">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md">
                  {team.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {team.id}</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 mt-1">{team.name}</h1>
              {team.description && <p className="text-xs text-slate-500 mt-0.5">{team.description}</p>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {isAdmin ? (
              <>
                <button
                  onClick={() => setIsEditTeamModalOpen(true)}
                  className="px-3.5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                  title="Update Target Collection / Need To Pay"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-600" /> Edit Target Need To Pay
                </button>
                <button
                  onClick={() => {
                    setPaymentMemberId('');
                    setIsPaymentModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all"
                >
                  <CreditCard className="w-4 h-4" /> Record Payment
                </button>
                <button
                  onClick={() => {
                    setMemberToEdit(null);
                    setIsMemberModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
                >
                  <PlusCircle className="w-4 h-4 text-indigo-600" /> Add Member
                </button>
              </>
            ) : (
              <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 text-xs font-semibold">
                Team Roster Read-Only Mode
              </div>
            )}
          </div>
        </div>

        {/* 5 Financial Summary Stat Cards for this team */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Roster</span>
            <div className="text-lg font-extrabold text-slate-800 mt-0.5 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-400" /> {stats.totalMembers} Members
            </div>
          </div>

          <div className="bg-indigo-50/60 p-3.5 rounded-xl border border-indigo-100">
            <span className="text-[10px] font-extrabold uppercase text-indigo-700 block">Target Need To Pay</span>
            <div className="text-lg font-extrabold text-indigo-900 mt-0.5 font-mono">
              {symbol}
              {stats.totalPayable.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-100">
            <span className="text-[10px] font-bold uppercase text-emerald-600 block">Total Collected</span>
            <div className="text-lg font-extrabold text-emerald-700 mt-0.5 font-mono">
              {symbol}
              {stats.totalCollected.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-100">
            <span className="text-[10px] font-bold uppercase text-amber-600 block">Pending Approval</span>
            <div className="text-lg font-extrabold text-amber-700 mt-0.5 font-mono">
              {symbol}
              {stats.pendingVerification.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-rose-50/60 p-3.5 rounded-xl border border-rose-100 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold uppercase text-rose-600 block">Balance (Need To Pay)</span>
            <div className="text-lg font-extrabold text-rose-700 mt-0.5 font-mono">
              {symbol}
              {stats.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('members')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'members'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Users className="w-4 h-4" /> Team Members Roster ({teamMembers.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'payments'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Team Payment History ({teamPayments.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'members' ? (
        <MemberTable
          members={teamMembers}
          showTeamColumn={false}
          onRecordPaymentForMember={(m) => {
            setPaymentMemberId(m.id);
            setIsPaymentModalOpen(true);
          }}
          onEditMember={(m) => {
            setMemberToEdit(m);
            setIsMemberModalOpen(true);
          }}
          onDeleteMember={(m) => setMemberToDelete(m)}
        />
      ) : (
        <PaymentTable
          payments={teamPayments}
          onSelectPayment={(p) => setSelectedPayment(p)}
          onViewReceipt={(url) => setReceiptUrl(url)}
        />
      )}

      {/* Team Form Modal for editing target */}
      <TeamFormModal
        isOpen={isEditTeamModalOpen}
        teamToEdit={team}
        onClose={() => setIsEditTeamModalOpen(false)}
      />

      {/* Member Form Modal */}
      <MemberFormModal
        isOpen={isMemberModalOpen}
        defaultTeamId={teamId}
        memberToEdit={memberToEdit}
        onClose={() => {
          setIsMemberModalOpen(false);
          setMemberToEdit(null);
        }}
      />

      {/* Payment Form Modal */}
      <PaymentFormModal
        isOpen={isPaymentModalOpen}
        defaultTeamId={teamId}
        defaultMemberId={paymentMemberId}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setPaymentMemberId('');
        }}
      />

      {/* Payment Approval Modal */}
      <PaymentApprovalModal
        payment={selectedPayment}
        isOpen={!!selectedPayment}
        onClose={() => setSelectedPayment(null)}
        onViewReceipt={(url) => setReceiptUrl(url)}
      />

      {/* Receipt Viewer */}
      <ReceiptViewerModal url={receiptUrl} onClose={() => setReceiptUrl(null)} />

      {/* Delete Member Confirm */}
      <ConfirmModal
        isOpen={!!memberToDelete}
        title="Remove Member"
        message={`Are you sure you want to remove "${memberToDelete?.full_name}" from ${team.name}?`}
        onConfirm={handleDeleteMemberConfirm}
        onClose={() => setMemberToDelete(null)}
      />
    </div>
  );
}
