'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { IprimeLogo } from '@/components/common/IprimeLogo';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  FileSpreadsheet,
  History,
  Settings,
  PlusCircle,
  X,
  ShieldCheck,
  UserCheck,
  TrendingUp,
  Clock,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRecordPaymentModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onOpenRecordPaymentModal }) => {
  const pathname = usePathname();
  const { payments, overallStats, systemSettings, isAdmin } = useApp();

  const pendingCount = payments.filter((p) => p.verification_status === 'PENDING').length;
  const symbol = systemSettings.currency_symbol;

  const collectionPercent =
    overallStats.totalPayable > 0
      ? Math.min(100, Math.round((overallStats.totalApproved / overallStats.totalPayable) * 100))
      : 0;

  const mainNavItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Teams', href: '/teams', icon: Building2 },
    { name: 'Members', href: '/members', icon: Users },
    {
      name: 'Payments & Collections',
      href: '/payments',
      icon: CreditCard,
      badge: pendingCount > 0 ? pendingCount : null,
    },
  ];

  const secondaryNavItems = [
    { name: 'Reports & Exports', href: '/reports', icon: FileSpreadsheet },
    { name: 'Activity Logs', href: '/activity', icon: History },
    { name: 'System Settings', href: '/settings', icon: Settings },
  ];

  const content = (
    <div className="flex flex-col h-full bg-[#0b0f19] text-slate-300 border-r border-slate-800/90 w-64 select-none shadow-2xl relative">
      {/* Top Mobile Close Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800/80 lg:hidden bg-slate-900">
        <div className="flex items-center gap-2.5">
          <IprimeLogo size="sm" />
          <span className="font-extrabold text-white text-xs uppercase tracking-wider">
            IPRIME SPORTSWEAR
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Record Payment Action Button (ADMIN ONLY) */}
      {isAdmin && (
        <div className="p-4 pt-5">
          <button
            onClick={() => {
              onOpenRecordPaymentModal();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 bg-gradient-to-r from-indigo-500 via-blue-600 to-indigo-500 hover:from-indigo-600 hover:to-blue-600 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all"
          >
            <PlusCircle className="w-4.5 h-4.5 text-white" />
            <span>Record New Payment</span>
          </button>
        </div>
      )}

      {/* Main Navigation Scroll Area */}
      <div className={`flex-1 px-3 space-y-6 overflow-y-auto ${isAdmin ? 'py-2' : 'py-5'}`}>
        {/* Operations Section */}
        <div className="space-y-1">
          <div className="px-3.5 pb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            Operations
          </div>
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all relative group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge !== null && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-black rounded-full shadow-sm animate-pulse ${
                      isActive ? 'bg-white text-indigo-700' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Live Collection Progress Widget */}
        <div className="mx-1 p-4 bg-slate-900/90 rounded-2xl border border-slate-800/80 space-y-3 shadow-inner">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Collection Target
            </span>
            <span className="font-mono font-bold text-emerald-400 text-xs">{collectionPercent}%</span>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${collectionPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-slate-400 font-medium">Collected:</span>
            <span className="font-bold text-white font-mono">
              {symbol}{overallStats.totalApproved.toLocaleString()}
            </span>
          </div>
        </div>

        {/* System & Reports Section */}
        <div className="space-y-1">
          <div className="px-3.5 pb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            System & Reports
          </div>
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all relative group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer Role / User Access Status Card */}
      <div className="p-3.5 m-3 bg-slate-900/90 border border-slate-800/90 rounded-2xl shadow-md">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              isAdmin
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                : 'bg-slate-800 text-slate-300 border border-slate-700/60'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-white truncate">
              {isAdmin ? 'Administrator Mode' : 'Guest Transparency'}
            </div>
            <div className="text-[10px] text-slate-400 font-medium truncate">
              {isAdmin ? 'Full manage & approve access' : 'Strict read-only view'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-[65px] h-[calc(100vh-65px)]">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 z-50 w-64 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
