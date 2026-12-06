'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { MemberWithStats } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import {
  Search,
  Building2,
  Phone,
  CreditCard,
  Edit3,
  Trash2,
  Send,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
} from 'lucide-react';

interface MemberTableProps {
  members: MemberWithStats[];
  onRecordPaymentForMember?: (member: MemberWithStats) => void;
  onEditMember?: (member: MemberWithStats) => void;
  onDeleteMember?: (member: MemberWithStats) => void;
  showTeamColumn?: boolean;
}

// Helpers for thousand comma formatting
const formatWithCommas = (val: string | number): string => {
  if (val === undefined || val === null || val === '') return '';
  const clean = val.toString().replace(/[^0-9.]/g, '');
  if (!clean) return '';
  const parts = clean.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
};

const parseRawNumber = (formattedVal: string): number => {
  if (!formattedVal) return 0;
  const clean = formattedVal.replace(/,/g, '');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

// Player Payment Card Component matching exact requested design
const PlayerPaymentCard: React.FC<{
  member: MemberWithStats;
  onEdit?: (m: MemberWithStats) => void;
  onDelete?: (m: MemberWithStats) => void;
}> = ({ member, onEdit, onDelete }) => {
  const { systemSettings, recordPayment, isAdmin } = useApp();
  const symbol = systemSettings.currency_symbol;

  const [quickAmount, setQuickAmount] = useState('');
  const [quickRef, setQuickRef] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseRawNumber(quickAmount);
    if (numAmount <= 0) return;

    setIsSubmitting(true);
    setFeedbackMsg('');
    try {
      await recordPayment({
        team_id: member.team_id,
        member_id: member.id,
        amount: numAmount,
        payment_method: 'GCash',
        reference_number: quickRef.trim() || `GCASH-${Date.now().toString().slice(-6)}`,
        payment_date: new Date().toISOString().split('T')[0],
        notes: 'In-Card Player Direct Submission',
      });

      setQuickAmount('');
      setQuickRef('');
      setFeedbackMsg('Payment Submitted! Status: PENDING APPROVAL (Requires Admin Approval).');
      setTimeout(() => setFeedbackMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to submit payment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all space-y-4 relative group">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base uppercase tracking-tight">
            {member.full_name}
          </h3>
          <p className="text-xs text-slate-500 font-bold uppercase mt-0.5 flex items-center gap-1">
            <Building2 className="w-3 h-3 text-slate-400" /> {member.team_name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {member.pending_paid > 0 ? (
            <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300/80 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 animate-pulse">
              <Clock className="w-3 h-3 text-amber-600" /> PENDING APPROVAL
            </span>
          ) : (
            <StatusBadge status={member.status} size="sm" />
          )}

          {isAdmin && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {onEdit && (
                <button
                  onClick={() => onEdit(member)}
                  className="p-1 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(member)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Financial Box */}
      <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-center text-xs">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase block">DUE</span>
          <span className="font-extrabold text-slate-900 font-mono text-sm block mt-0.5">
            {symbol}{formatWithCommas(member.amount_due)}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase block">PAID</span>
          <span className="font-extrabold text-emerald-600 font-mono text-sm block mt-0.5">
            {symbol}{formatWithCommas(member.approved_paid)}
          </span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase block">BALANCE</span>
          <span className="font-extrabold text-rose-600 font-mono text-sm block mt-0.5">
            {symbol}{formatWithCommas(member.remaining_balance)}
          </span>
        </div>
      </div>

      {/* In-Card Direct Quick Payment Inputs */}
      <form onSubmit={handleQuickSubmit} className="space-y-3 pt-1">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Enter amount paid ({symbol})
          </label>
          <input
            type="text"
            placeholder="Enter amount paid"
            value={quickAmount}
            onChange={(e) => setQuickAmount(formatWithCommas(e.target.value))}
            className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Payment reference number
          </label>
          <input
            type="text"
            placeholder="GCash / Maya / Cash"
            value={quickRef}
            onChange={(e) => setQuickRef(e.target.value)}
            className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !quickAmount}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" /> Submit Payment
        </button>

        {feedbackMsg && (
          <p className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 p-2.5 rounded-xl text-center animate-in fade-in flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{feedbackMsg}</span>
          </p>
        )}
      </form>
    </div>
  );
};

export const MemberTable: React.FC<MemberTableProps> = ({
  members,
  onRecordPaymentForMember,
  onEditMember,
  onDeleteMember,
  showTeamColumn = true,
}) => {
  const { systemSettings, isAdmin } = useApp();
  const symbol = systemSettings.currency_symbol;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Filter members
  const filtered = members.filter((m) => {
    const matchesSearch =
      m.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.team_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.contact_number && m.contact_number.includes(searchQuery));

    const matchesStatus =
      statusFilter === 'ALL' || m.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden space-y-5 p-6">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by member name, team, or contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* View Mode Toggle & Status Filter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Player Payment Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Classic Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 bg-slate-100/70 p-1 rounded-xl">
            {['ALL', 'FULLY PAID', 'PARTIAL PAYMENT', 'UNPAID'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status === 'ALL' ? 'All Members' : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards View (Preferred Player Direct Payment View) */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 text-xs bg-slate-50 rounded-3xl">
              No player records match your query.
            </div>
          ) : (
            filtered.map((m) => (
              <PlayerPaymentCard
                key={m.id}
                member={m}
                onEdit={onEditMember}
                onDelete={onDeleteMember}
              />
            ))
          )}
        </div>
      ) : (
        /* Classic Desktop Table View */
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-slate-500 uppercase tracking-wider font-extrabold text-[11px]">
                <th className="py-3.5 px-4">Member Name</th>
                {showTeamColumn && <th className="py-3.5 px-4">Team</th>}
                <th className="py-3.5 px-4 text-right">Amount Due</th>
                <th className="py-3.5 px-4 text-right">Approved Paid</th>
                <th className="py-3.5 px-4 text-right">Remaining Balance</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No member records match your query.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const initials = m.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 text-white flex items-center justify-center font-bold text-xs shadow-sm shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{m.full_name}</div>
                            {m.contact_number && (
                              <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                                <Phone className="w-2.5 h-2.5 text-slate-400" /> {m.contact_number}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {showTeamColumn && (
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 font-bold text-slate-700 bg-slate-100/90 border border-slate-200/60 px-2.5 py-1 rounded-lg text-xs">
                            <Building2 className="w-3 h-3 text-slate-400" /> {m.team_name}
                          </span>
                        </td>
                      )}

                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 font-mono">
                        {symbol}
                        {formatWithCommas(m.amount_due)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-emerald-600 font-mono">
                        {symbol}
                        {formatWithCommas(m.approved_paid)}
                        {m.pending_paid > 0 && (
                          <div className="text-[10px] text-amber-600 font-bold">
                            (+{symbol}{formatWithCommas(m.pending_paid)} pending)
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-extrabold text-rose-600 font-mono">
                        {symbol}
                        {formatWithCommas(m.remaining_balance)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <StatusBadge status={m.status} size="sm" />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onRecordPaymentForMember && onRecordPaymentForMember(m)}
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
                            title="Submit Payment for this Member"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Pay</span>
                          </button>

                          {isAdmin && (
                            <>
                              <button
                                onClick={() => onEditMember && onEditMember(m)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                                title="Edit Member"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteMember && onDeleteMember(m)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
