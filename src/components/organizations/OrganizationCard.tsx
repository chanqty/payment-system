'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Organization, Team } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import {
  ShieldAlert,
  Building2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Edit3,
  Trash2,
  ChevronRight,
  TrendingUp,
  Layers,
  X,
} from 'lucide-react';
import Link from 'next/link';

interface OrganizationCardProps {
  organization: Organization;
  onEdit?: (org: Organization) => void;
  onDelete?: (org: Organization) => void;
  onDeleteTeam?: (team: Team) => void;
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({
  organization,
  onEdit,
  onDelete,
  onDeleteTeam,
}) => {
  const { getOrganizationStats, teams, systemSettings, isAdmin } = useApp();
  const stats = getOrganizationStats(organization.id);
  const symbol = systemSettings.currency_symbol;

  if (!stats) return null;

  const orgTeams = teams.filter((t) => t.organization_id === organization.id);
  const hasUnpaidBalance = stats.remainingBalance > 0;

  return (
    <div
      className={`bg-white rounded-3xl border ${
        hasUnpaidBalance ? 'border-rose-200/90 shadow-rose-500/5' : 'border-slate-200/80'
      } shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col justify-between`}
    >
      {/* Top Banner Stripe */}
      <div
        className={`h-2 w-full ${
          hasUnpaidBalance
            ? 'bg-gradient-to-r from-rose-500 via-amber-500 to-indigo-500'
            : 'bg-gradient-to-r from-emerald-500 to-blue-500'
        }`}
      />

      <div className="p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`p-3.5 rounded-2xl border shadow-sm transition-colors duration-300 ${
                hasUnpaidBalance
                  ? 'bg-rose-50 text-rose-600 border-rose-100 group-hover:bg-rose-600 group-hover:text-white'
                  : 'bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white'
              }`}
            >
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  Club / Organization
                </span>
                <StatusBadge status={stats.paymentStatus} size="sm" />
              </div>
              <h3 className="font-black text-slate-900 text-lg leading-tight mt-1">
                {organization.name}
              </h3>
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit && onEdit(organization)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                title="Edit Organization"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete && onDelete(organization)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete Organization"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {organization.description && (
          <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
            {organization.description}
          </p>
        )}

        {/* Balance Warning Highlight if Unpaid */}
        {hasUnpaidBalance ? (
          <div className="p-3 bg-rose-50/80 border border-rose-200/80 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-800 text-xs font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Outstanding Unpaid Balance:</span>
            </div>
            <span className="font-black text-rose-700 font-mono text-sm">
              {symbol}
              {stats.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Fully Settled Organization</span>
            </div>
            <span className="font-black text-emerald-700 font-mono text-xs">
              0.00 Balance
            </span>
          </div>
        )}

        {/* Stats Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100 text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teams</span>
            <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" /> {stats.totalTeams}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Members</span>
            <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
              <Users className="w-3.5 h-3.5 text-slate-400" /> {stats.totalMembers}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Due</span>
            <span className="font-extrabold text-slate-900 text-sm font-mono mt-0.5 block">
              {symbol}
              {stats.totalPayable.toLocaleString()}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Collected</span>
            <span className="font-extrabold text-emerald-700 text-sm font-mono mt-0.5 block">
              {symbol}
              {stats.totalCollected.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Associated Teams List Pills */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            Teams under this Organization:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {orgTeams.length === 0 ? (
              <span className="text-[11px] text-slate-400 italic">No assigned teams</span>
            ) : (
              orgTeams.map((t) => (
                <div key={t.id} className="inline-flex items-center gap-1 bg-slate-100 rounded-xl p-0.5 border border-slate-200/70 hover:border-indigo-300 transition-colors">
                  <Link
                    href={`/teams/${t.id}`}
                    className="px-2.5 py-1 text-slate-800 text-[11px] font-bold flex items-center gap-1 hover:text-indigo-600 transition-colors"
                  >
                    <span>{t.name}</span>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                  </Link>

                  {isAdmin && onDeleteTeam && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDeleteTeam(t);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                      title={`Delete team "${t.name}"`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
