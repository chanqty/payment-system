'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { AdminLoginModal } from './AdminLoginModal';
import { PaymentFormModal } from '@/components/payments/PaymentFormModal';
import { IprimeLogo } from '@/components/common/IprimeLogo';
import {
  ShieldCheck,
  UserCheck,
  LogOut,
  Search,
  Menu,
  CreditCard,
  Building2,
  Users,
  Command,
} from 'lucide-react';
import Link from 'next/link';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { isAdmin, logoutAdmin, systemSettings, allMembersWithStats, teams, payments } = useApp();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSubmitPaymentModalOpen, setIsSubmitPaymentModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Search Results preview
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase().trim();

    const matchedTeams = teams.filter(
      (t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    );
    const matchedMembers = allMembersWithStats.filter(
      (m) => m.full_name.toLowerCase().includes(q) || m.team_name.toLowerCase().includes(q)
    );
    const matchedPayments = payments.filter(
      (p) =>
        p.txn_id.toLowerCase().includes(q) ||
        p.reference_number.toLowerCase().includes(q) ||
        p.payment_method.toLowerCase().includes(q)
    );

    return {
      teams: matchedTeams.slice(0, 3),
      members: matchedMembers.slice(0, 4),
      payments: matchedPayments.slice(0, 4),
      hasResults: matchedTeams.length > 0 || matchedMembers.length > 0 || matchedPayments.length > 0,
    };
  }, [searchQuery, teams, allMembersWithStats, payments]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-slate-900 text-white border-b border-slate-800/90 px-4 sm:px-6 lg:px-8 py-3 transition-all shadow-lg">
        <div className="flex items-center justify-between gap-4 max-w-[1650px] mx-auto">
          {/* Left branding & Mobile Menu */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="flex items-center gap-3.5 group">
              <IprimeLogo size="lg" className="group-hover:scale-105 transition-transform duration-200" />
              <div className="hidden sm:block">
                <h1 className="font-extrabold text-white text-lg tracking-wide font-sans">
                  {systemSettings.organization_name}
                </h1>
                <p className="text-xs text-slate-400 font-medium">
                  Team Payment & Collection Management System
                </p>
              </div>
            </Link>
          </div>

          {/* Center Search Bar */}
          <div className="relative flex-1 max-w-lg hidden md:block">
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
              <input
                type="text"
                placeholder="Search teams, members, transaction IDs, or ref numbers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs sm:text-sm font-medium text-white placeholder-slate-400 focus:outline-none focus:bg-slate-950 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all shadow-inner"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex items-center gap-1 text-[10px] font-mono text-slate-400 bg-slate-700/50 px-1.5 py-0.5 rounded border border-slate-600/40">
                <Command className="w-2.5 h-2.5" /> K
              </div>
            </div>

            {/* Dropdown Live Search Results */}
            {isSearchFocused && searchResults && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
                {!searchResults.hasResults ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-medium">
                    No matching records found for &quot;{searchQuery}&quot;
                  </div>
                ) : (
                  <div className="p-2 divide-y divide-slate-800 text-xs">
                    {searchResults.teams.length > 0 && (
                      <div className="py-2">
                        <div className="px-3 pb-1 font-bold text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-indigo-400" /> Teams
                        </div>
                        {searchResults.teams.map((t) => (
                          <Link
                            key={t.id}
                            href={`/teams/${t.id}`}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 transition-colors"
                          >
                            <span className="font-bold text-white">{t.name}</span>
                            <span className="text-slate-400 font-mono text-[11px]">₱{t.amount_per_member} / member</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {searchResults.members.length > 0 && (
                      <div className="py-2">
                        <div className="px-3 pb-1 font-bold text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-indigo-400" /> Members
                        </div>
                        {searchResults.members.map((m) => (
                          <Link
                            key={m.id}
                            href={`/members?search=${encodeURIComponent(m.full_name)}`}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 transition-colors"
                          >
                            <div>
                              <div className="font-bold text-white">{m.full_name}</div>
                              <div className="text-[10px] text-slate-400 font-medium">{m.team_name}</div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                m.status === 'FULLY PAID'
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                  : m.status === 'PARTIAL PAYMENT'
                                  ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                  : 'bg-rose-950 text-rose-400 border border-rose-800'
                              }`}
                            >
                              {m.status}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {searchResults.payments.length > 0 && (
                      <div className="py-2">
                        <div className="px-3 pb-1 font-bold text-slate-400 text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                          <CreditCard className="w-3 h-3 text-indigo-400" /> Transactions
                        </div>
                        {searchResults.payments.map((p) => (
                          <Link
                            key={p.id}
                            href={`/payments?search=${encodeURIComponent(p.txn_id)}`}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-800 transition-colors"
                          >
                            <div>
                              <span className="font-mono font-bold text-white">{p.txn_id}</span>
                              <span className="ml-2 text-slate-400 text-[11px]">Ref: {p.reference_number}</span>
                            </div>
                            <span className="font-extrabold text-emerald-400">₱{p.amount.toLocaleString()}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action & Auth State */}
          <div className="flex items-center gap-2.5">
            {/* Submit Payment Trigger for Guests & Members */}
            <button
              onClick={() => setIsSubmitPaymentModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
              title="Submit a Payment for Admin Verification"
            >
              <CreditCard className="w-4 h-4 text-emerald-100" />
              <span>Submit Payment</span>
            </button>

            {isAdmin ? (
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full text-xs font-bold shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Admin
                </span>
                <button
                  onClick={logoutAdmin}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-rose-950/80 rounded-xl border border-slate-700 transition-all shadow-sm"
                  title="Logout Admin Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl shadow-sm transition-all"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Admin Login</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Admin Login Modal */}
      <AdminLoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />

      {/* Guest & Admin Payment Submission Modal */}
      <PaymentFormModal
        isOpen={isSubmitPaymentModalOpen}
        onClose={() => setIsSubmitPaymentModalOpen(false)}
      />
    </>
  );
};
