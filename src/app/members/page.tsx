'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { MemberTable } from '@/components/members/MemberTable';
import { MemberFormModal } from '@/components/members/MemberFormModal';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { MemberWithStats } from '@/types';
import { Users, UserPlus } from 'lucide-react';

export default function MembersPage() {
  const { allMembersWithStats, deleteMember, isAdmin } = useApp();

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<MemberWithStats | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<MemberWithStats | null>(null);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberWithStats | null>(null);

  const handleDeleteConfirm = async () => {
    if (memberToDelete) {
      await deleteMember(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" /> Member Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Global member balances, payment progress, and status tracking
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setMemberToEdit(null);
              setIsMemberModalOpen(true);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all shrink-0"
          >
            <UserPlus className="w-4 h-4" /> Add New Member
          </button>
        )}
      </div>

      {/* Member Table */}
      <MemberTable
        members={allMembersWithStats}
        onRecordPaymentForMember={(m) => {
          setSelectedMember(m);
          setIsPaymentModalOpen(true);
        }}
        onEditMember={(m) => {
          setMemberToEdit(m);
          setIsMemberModalOpen(true);
        }}
        onDeleteMember={(m) => setMemberToDelete(m)}
      />

      {/* Member Form Modal */}
      <MemberFormModal
        isOpen={isMemberModalOpen}
        memberToEdit={memberToEdit}
        onClose={() => {
          setIsMemberModalOpen(false);
          setMemberToEdit(null);
        }}
      />

      {/* Payment Form Modal */}
      <PaymentFormModal
        isOpen={isPaymentModalOpen}
        defaultTeamId={selectedMember?.team_id}
        defaultMemberId={selectedMember?.id}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedMember(null);
        }}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!memberToDelete}
        title="Remove Member"
        message={`Are you sure you want to remove "${memberToDelete?.full_name}"? All individual payment logs will be removed.`}
        onConfirm={handleDeleteConfirm}
        onClose={() => setMemberToDelete(null)}
      />
    </div>
  );
}
