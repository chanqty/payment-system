'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/Badge';
import { Activity, Clock, CreditCard, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface RecentActivityListProps {
  onSelectPayment?: (payment: any) => void;
}

export const RecentActivityList: React.FC<RecentActivityListProps> = ({ onSelectPayment }) => {
  const { activityLogs, payments, members, teams, systemSettings } = useApp();

  const recentPayments = payments.slice(0, 5);
  const recentLogs = activityLogs.slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Payments Queue */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Recent Transactions</h3>
                <p className="text-xs text-slate-400">Latest payment submissions & verification status</p>
              </div>
            </div>
            <Link
              href="/payments"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentPayments.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No recent payments recorded</div>
            ) : (
              recentPayments.map((p) => {
                const mem = members.find((m) => m.id === p.member_id);
                const team = teams.find((t) => t.id === p.team_id);
                return (
                  <div
                    key={p.id}
                    onClick={() => onSelectPayment && onSelectPayment(p)}
                    className="py-3 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-mono font-bold text-xs text-slate-700">
                        {p.payment_method.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 text-xs">{mem?.full_name || 'Member'}</span>
                          <span className="text-[10px] text-slate-400 font-mono">({team?.name})</span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span className="font-mono">{p.txn_id}</span>
                          <span>•</span>
                          <span>Ref: {p.reference_number}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-slate-900 text-xs">
                        {systemSettings.currency_symbol}
                        {p.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="mt-1">
                        <StatusBadge status={p.verification_status} size="sm" />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Activity Logs Stream */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">System Activity Logs</h3>
                <p className="text-xs text-slate-400">Audit trail of administrative actions</p>
              </div>
            </div>
            <Link
              href="/activity"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View Logs <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No activity logged yet</div>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50/80 border border-slate-100 rounded-xl flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs">{log.action}</span>
                      <span className="px-2 py-0.2 text-[9px] font-extrabold uppercase rounded bg-slate-200 text-slate-700">
                        {log.user_role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{log.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
