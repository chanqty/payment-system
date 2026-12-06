'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Wallet,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  Users,
  Layers,
} from 'lucide-react';

export const StatCards: React.FC = () => {
  const { overallStats, systemSettings } = useApp();
  const symbol = systemSettings.currency_symbol;

  const primaryCards = [
    {
      title: 'Total Payable',
      value: `${symbol}${overallStats.totalPayable.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      subtitle: 'Target collection across all members',
      icon: Wallet,
      badge: 'Target Due',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      iconColor: 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20',
      accentBorder: 'border-t-4 border-t-indigo-600',
    },
    {
      title: 'Total Approved Payments',
      value: `${symbol}${overallStats.totalApproved.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      subtitle: 'Verified & received collections',
      icon: CheckCircle2,
      badge: `${overallStats.totalPayable > 0 ? Math.round((overallStats.totalApproved / overallStats.totalPayable) * 100) : 0}% Collected`,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      iconColor: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20',
      accentBorder: 'border-t-4 border-t-emerald-500',
    },
    {
      title: 'Remaining Balance',
      value: `${symbol}${overallStats.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      subtitle: 'Outstanding uncollected balance',
      icon: AlertCircle,
      badge: 'Outstanding',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200/80',
      iconColor: 'bg-rose-500 text-white shadow-md shadow-rose-500/20',
      accentBorder: 'border-t-4 border-t-rose-500',
    },
    {
      title: 'Pending Approval',
      value: `${symbol}${overallStats.pendingApproval.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      subtitle: 'Submitted payments awaiting review',
      icon: Clock,
      badge: 'Pending Queue',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200/80',
      iconColor: 'bg-amber-500 text-white shadow-md shadow-amber-500/20',
      accentBorder: 'border-t-4 border-t-amber-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {primaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm ${card.accentBorder} transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 group`}
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-2xl ${card.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${card.badgeColor}`}>
                  {card.badge}
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {card.title}
                </h3>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 tracking-tight font-mono">
                  {card.value}
                </div>
                <p className="text-[11px] text-slate-400 font-medium mt-1.5">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Roster Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3 p-2">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Organizations</div>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{overallStats.totalOrganizations}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 border-l border-slate-100">
          <div className="p-2.5 bg-slate-100 text-slate-700 rounded-2xl">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Teams</div>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{overallStats.totalTeams}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 border-l border-slate-100">
          <div className="p-2.5 bg-slate-100 text-slate-700 rounded-2xl">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Members</div>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">{overallStats.totalMembers}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 border-l border-slate-100">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Fully Paid
            </div>
            <div className="text-xl font-extrabold text-emerald-700 mt-0.5">{overallStats.fullyPaidCount}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 border-l border-slate-100">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-2xl">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Partial
            </div>
            <div className="text-xl font-extrabold text-amber-700 mt-0.5">{overallStats.partialCount}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 border-l border-slate-100 col-span-2 sm:col-span-1">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-2xl">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-rose-600 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Unpaid
            </div>
            <div className="text-xl font-extrabold text-rose-700 mt-0.5">{overallStats.unpaidCount}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
