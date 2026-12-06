'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Team } from '@/types';
import Link from 'next/link';
import { Building2, Users, ArrowUpRight, Edit3, Trash2, Clock, Layers } from 'lucide-react';

interface TeamCardProps {
  team: Team;
  onEdit?: (team: Team) => void;
  onDelete?: (team: Team) => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({ team, onEdit, onDelete }) => {
  const { getTeamStats, systemSettings, isAdmin } = useApp();
  const stats = getTeamStats(team.id);
  const symbol = systemSettings.currency_symbol;

  if (!stats) return null;

  const collectionPercent =
    stats.totalPayable > 0 ? Math.min(100, Math.round((stats.totalCollected / stats.totalPayable) * 100)) : 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group overflow-hidden relative">
      {/* Top Accent Gradient Header Line */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500" />

      <div className="p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100/80 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50/90 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                  {team.category}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5" /> {stats.organization_name}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg leading-tight mt-1">
                {team.name}
              </h3>
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit && onEdit(team)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                title="Edit Team"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete && onDelete(team)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete Team"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {team.description && (
          <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
            {team.description}
          </p>
        )}

        {/* Financial Metrics Box */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100 text-xs">
          <div>
            <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider block">Target Need To Pay</span>
            <span className="font-extrabold text-slate-900 text-sm font-mono mt-0.5 block">
              {symbol}
              {stats.totalPayable.toLocaleString('en-US')}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Roster</span>
            <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
              <Users className="w-3.5 h-3.5 text-slate-400" /> {stats.totalMembers} Members
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200/50">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Total Collected</span>
            <span className="font-extrabold text-emerald-700 text-sm font-mono mt-0.5 block">
              {symbol}
              {stats.totalCollected.toLocaleString('en-US')}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200/50">
            <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block">Balance (Need To Pay)</span>
            <span className="font-extrabold text-rose-700 text-sm font-mono mt-0.5 block">
              {symbol}
              {stats.remainingBalance.toLocaleString('en-US')}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Collection Goal</span>
            <span className="text-indigo-600 font-mono">{collectionPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-500 rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${collectionPercent}%` }}
            />
          </div>
          {stats.pendingVerification > 0 && (
            <div className="text-[11px] text-amber-700 font-bold flex items-center gap-1 pt-0.5">
              <Clock className="w-3 h-3 text-amber-500" />
              <span>{symbol}{stats.pendingVerification.toLocaleString()} pending verification</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Card Navigation */}
      <Link
        href={`/teams/${team.id}`}
        className="px-6 py-3.5 bg-slate-50/80 hover:bg-indigo-50/80 border-t border-slate-100 text-xs font-bold text-slate-700 hover:text-indigo-700 flex items-center justify-between transition-colors group-hover:bg-indigo-50/60"
      >
        <span>View Team Members & Payment History</span>
        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </Link>
    </div>
  );
};
