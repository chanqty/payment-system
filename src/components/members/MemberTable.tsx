'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { MemberWithStats, PaymentStatus } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import {
  Search,
  Filter,
  PlusCircle,
  Edit3,
  Trash2,
  Phone,
  Mail,
  Building2,
  DollarSign,
  User,
  CreditCard,
  UserCheck,
} from 'lucide-react';

interface MemberTableProps {
  members: MemberWithStats[];
  onRecordPaymentForMember?: (member: MemberWithStats) => void;
  onEditMember?: (member: MemberWithStats) => void;
  onDeleteMember?: (member: MemberWithStats) => void;
  showTeamColumn?: boolean;
}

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

        {/* Status Filter Tabs */}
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

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-100">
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
                // Color initials circle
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
                      {m.amount_due.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600 font-mono">
                      {symbol}
                      {m.approved_paid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      {m.pending_paid > 0 && (
                        <div className="text-[10px] text-amber-600 font-bold">
                          (+{symbol}{m.pending_paid} pending)
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-extrabold text-rose-600 font-mono">
                      {symbol}
                      {m.remaining_balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <StatusBadge status={m.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isAdmin ? (
                          <button
                            onClick={() => onRecordPaymentForMember && onRecordPaymentForMember(m)}
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
                            title="Record Payment"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pay</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold px-2 py-1 bg-slate-100 rounded-lg">
                            Read-Only Balance
                          </span>
                        )}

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
                              title="Delete Member"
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

      {/* Mobile Card Layout */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl">
            No member records match your query.
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/70 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">{m.full_name}</h4>
                  <div className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-slate-400" /> {m.team_name}
                  </div>
                </div>
                <StatusBadge status={m.status} size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-slate-100 text-[11px]">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Due</span>
                  <span className="font-extrabold text-slate-900 font-mono">
                    {symbol}{m.amount_due}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Paid</span>
                  <span className="font-extrabold text-emerald-600 font-mono">
                    {symbol}{m.approved_paid}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Balance</span>
                  <span className="font-extrabold text-rose-600 font-mono">
                    {symbol}{m.remaining_balance}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-slate-400 font-medium">
                  {m.contact_number ? `Contact: ${m.contact_number}` : ''}
                </span>

                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <button
                      onClick={() => onRecordPaymentForMember && onRecordPaymentForMember(m)}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Record Payment
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-semibold px-2 py-1 bg-slate-100 rounded-lg">
                      Read-Only
                    </span>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => onEditMember && onEditMember(m)}
                      className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-xl border border-slate-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
