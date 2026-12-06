'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { StatCards } from '@/components/dashboard/StatCards';
import { OverviewCharts } from '@/components/dashboard/OverviewCharts';
import { RecentActivityList } from '@/components/dashboard/RecentActivityList';
import { OrganizationCard } from '@/components/organizations/OrganizationCard';
import { TeamCard } from '@/components/teams/TeamCard';
import { PaymentApprovalModal } from '@/components/payments/PaymentApprovalModal';
import { ReceiptViewerModal } from '@/components/payments/ReceiptViewerModal';
import { OrganizationFormModal } from '@/components/organizations/OrganizationFormModal';
import { TeamFormModal } from '@/components/teams/TeamFormModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Payment, Organization, Team } from '@/types';
import { Clock, PlusCircle, Building2, ChevronRight, ShieldCheck, UserCheck, Layers } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const {
    organizations,
    teams,
    payments,
    deleteOrganization,
    deleteTeam,
    isAdmin,
    overallStats,
    allOrganizationStats,
    systemSettings,
  } = useApp();

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [activeReceiptUrl, setActiveReceiptUrl] = useState<string | null>(null);

  // Modals state
  const [isCreateTeamModalOpen, setIsCreateTeamModalOpen] = useState(false);
  const [isCreateOrgModalOpen, setIsCreateOrgModalOpen] = useState(false);
  const [orgToEdit, setOrgToEdit] = useState<Organization | null>(null);
  const [orgToDelete, setOrgToDelete] = useState<Organization | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  const pendingPayments = payments.filter((p) => p.verification_status === 'PENDING');

  const handleDeleteOrgConfirm = async () => {
    if (orgToDelete) {
      await deleteOrganization(orgToDelete.id);
      setOrgToDelete(null);
    }
  };

  const handleDeleteTeamConfirm = async () => {
    if (teamToDelete) {
      await deleteTeam(teamToDelete.id);
      setTeamToDelete(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Welcome Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white shadow-xl shadow-slate-900/10 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white uppercase">
              {systemSettings.organization_name}
            </h1>
            {isAdmin ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1.5 backdrop-blur-md">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Admin Access
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200 border border-white/20 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md">
                <UserCheck className="w-3.5 h-3.5 text-slate-300" /> Public Guest View
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-300 font-medium">
            Multi-club collection tracking & real-time financial balances
          </p>
        </div>

        {isAdmin && (
          <div className="relative z-10 flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setOrgToEdit(null);
                setIsCreateOrgModalOpen(true);
              }}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all backdrop-blur-md"
            >
              <PlusCircle className="w-4 h-4 text-indigo-300" /> New Club / Org
            </button>
            <button
              onClick={() => setIsCreateTeamModalOpen(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-white" /> Create Team
            </button>
          </div>
        )}
      </div>

      {/* Pending Approval Alert Banner */}
      {pendingPayments.length > 0 && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-md shadow-amber-500/20 shrink-0">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-extrabold text-amber-950 text-xs sm:text-sm">
                {pendingPayments.length} Payment Submission{pendingPayments.length > 1 ? 's' : ''} Awaiting Admin Verification
              </h4>
              <p className="text-xs text-amber-800 font-medium mt-0.5">
                Total pending value: <span className="font-bold font-mono">{systemSettings.currency_symbol}{overallStats.pendingApproval.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </p>
            </div>
          </div>
          <Link
            href="/payments"
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md shadow-amber-600/20 transition-all whitespace-nowrap active:scale-95"
          >
            Review Pending Queue
          </Link>
        </div>
      )}

      {/* Financial Summary Cards */}
      <StatCards />

      {/* Organizations Outstanding Balances Spotlight */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Clubs & Organizations Balance Tracker</h3>
              <p className="text-xs text-slate-400 font-medium">Instantly identify which sports organization has an outstanding unpaid balance</p>
            </div>
          </div>
          <Link
            href="/teams"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
          >
            View All Organizations <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {organizations.map((org) => (
            <OrganizationCard
              key={org.id}
              organization={org}
              onEdit={(o) => {
                setOrgToEdit(o);
                setIsCreateOrgModalOpen(true);
              }}
              onDelete={(o) => setOrgToDelete(o)}
              onDeleteTeam={(t) => setTeamToDelete(t)}
            />
          ))}
        </div>
      </div>

      {/* Analytics Visual Charts */}
      <OverviewCharts />

      {/* Recent Activity Timeline & Transactions */}
      <RecentActivityList onSelectPayment={(p) => setSelectedPayment(p)} />

      {/* Modals */}
      <PaymentApprovalModal
        payment={selectedPayment}
        isOpen={!!selectedPayment}
        onClose={() => setSelectedPayment(null)}
        onViewReceipt={(url) => setActiveReceiptUrl(url)}
      />

      <ReceiptViewerModal
        url={activeReceiptUrl}
        onClose={() => setActiveReceiptUrl(null)}
      />

      <OrganizationFormModal
        isOpen={isCreateOrgModalOpen}
        organizationToEdit={orgToEdit}
        onClose={() => {
          setIsCreateOrgModalOpen(false);
          setOrgToEdit(null);
        }}
      />

      <TeamFormModal
        isOpen={isCreateTeamModalOpen}
        onClose={() => setIsCreateTeamModalOpen(false)}
      />

      <ConfirmModal
        isOpen={!!orgToDelete}
        title="Delete Organization"
        message={`Are you sure you want to delete "${orgToDelete?.name}"? All assigned teams and member payment records under this organization will be removed.`}
        confirmLabel="Delete Organization"
        onConfirm={handleDeleteOrgConfirm}
        onClose={() => setOrgToDelete(null)}
      />

      <ConfirmModal
        isOpen={!!teamToDelete}
        title="Delete Team"
        message={`Are you sure you want to delete team "${teamToDelete?.name}"? All member roster records under this team will be removed.`}
        confirmLabel="Delete Team"
        onConfirm={handleDeleteTeamConfirm}
        onClose={() => setTeamToDelete(null)}
      />
    </div>
  );
}
