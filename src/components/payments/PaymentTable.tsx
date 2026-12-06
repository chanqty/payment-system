'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Payment } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import {
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  FileText,
  Calendar,
  CreditCard,
  User,
  Building2,
  Image as ImageIcon,
} from 'lucide-react';

interface PaymentTableProps {
  payments: Payment[];
  onSelectPayment: (payment: Payment) => void;
  onViewReceipt?: (url: string) => void;
}

export const PaymentTable: React.FC<PaymentTableProps> = ({
  payments,
  onSelectPayment,
  onViewReceipt,
}) => {
  const { teams, members, systemSettings, isAdmin } = useApp();
  const symbol = systemSettings.currency_symbol;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');

  const filtered = payments.filter((p) => {
    const mem = members.find((m) => m.id === p.member_id);
    const team = teams.find((t) => t.id === p.team_id);

    const matchesSearch =
      p.txn_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.reference_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (mem && mem.full_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (team && team.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL' || p.verification_status === statusFilter;

    const matchesMethod =
      methodFilter === 'ALL' || p.payment_method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden space-y-5 p-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search TXN ID, ref number, member, or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs sm:text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100/70 p-1 rounded-xl">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? 'All Queue' : st}
              </button>
            ))}
          </div>

          {/* Payment Method Select */}
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Methods</option>
            <option value="GCash">GCash</option>
            <option value="Maya">Maya</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cash">Cash</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-100">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/70 text-slate-500 uppercase tracking-wider font-extrabold text-[11px]">
              <th className="py-3.5 px-4">TXN ID</th>
              <th className="py-3.5 px-4">Member / Team</th>
              <th className="py-3.5 px-4 text-right">Amount Submitted</th>
              <th className="py-3.5 px-4">Method & Reference</th>
              <th className="py-3.5 px-4">Payment Date</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-center">Proof</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const mem = members.find((m) => m.id === p.member_id);
                const team = teams.find((t) => t.id === p.team_id);

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-md text-xs">
                        {p.txn_id}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{mem?.full_name || 'Unknown'}</div>
                      <div className="text-[10px] text-slate-400 font-semibold">{team?.name || 'Unknown'}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-black text-slate-900 text-sm font-mono">
                      {symbol}
                      {p.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{p.payment_method}</div>
                      <div className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block mt-0.5">
                        Ref: {p.reference_number}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 font-mono text-xs whitespace-nowrap">
                      {p.payment_date}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <StatusBadge status={p.verification_status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {p.receipt_url ? (
                        <button
                          onClick={() => onViewReceipt && onViewReceipt(p.receipt_url!)}
                          className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[11px] font-bold hover:bg-indigo-100 inline-flex items-center gap-1 transition-colors"
                        >
                          <ImageIcon className="w-3.5 h-3.5" /> Receipt
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-300">None</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onSelectPayment(p)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                          p.verification_status === 'PENDING' && isAdmin
                            ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {p.verification_status === 'PENDING' && isAdmin ? 'Verify' : 'Details'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl">
            No transactions found.
          </div>
        ) : (
          filtered.map((p) => {
            const mem = members.find((m) => m.id === p.member_id);
            const team = teams.find((t) => t.id === p.team_id);

            return (
              <div
                key={p.id}
                className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/70 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">{p.txn_id}</span>
                    <h4 className="font-extrabold text-slate-900 text-sm mt-1">{mem?.full_name}</h4>
                    <span className="text-xs text-slate-400 font-medium">{team?.name}</span>
                  </div>
                  <StatusBadge status={p.verification_status} size="sm" />
                </div>

                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      {p.payment_method}
                    </span>
                    <span className="font-mono text-slate-700 font-semibold text-xs">
                      Ref: {p.reference_number}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Amount</span>
                    <span className="font-black text-slate-900 text-sm font-mono">
                      {symbol}{p.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 font-mono">{p.payment_date}</span>
                  <div className="flex items-center gap-2">
                    {p.receipt_url && (
                      <button
                        onClick={() => onViewReceipt && onViewReceipt(p.receipt_url!)}
                        className="px-2.5 py-1 text-xs bg-slate-100 text-slate-700 font-semibold rounded-lg flex items-center gap-1"
                      >
                        <ImageIcon className="w-3.5 h-3.5" /> Proof
                      </button>
                    )}
                    <button
                      onClick={() => onSelectPayment(p)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                        p.verification_status === 'PENDING' && isAdmin
                          ? 'bg-amber-500 text-white'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {p.verification_status === 'PENDING' && isAdmin ? 'Verify' : 'Details'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
