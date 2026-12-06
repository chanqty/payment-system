'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { TeamCard } from '@/components/teams/TeamCard';
import { OrganizationCard } from '@/components/organizations/OrganizationCard';
import { TeamFormModal } from '@/components/teams/TeamFormModal';
import { OrganizationFormModal } from '@/components/organizations/OrganizationFormModal';
import { ImportTeamsModal } from '@/components/teams/ImportTeamsModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Team, Organization } from '@/types';
import { Building2, PlusCircle, Search, Layers, AlertTriangle, FileSpreadsheet } from 'lucide-react';

export default function TeamsPage() {
  const {
    teams,
    organizations,
    deleteTeam,
    deleteOrganization,
    allOrganizationStats,
    isAdmin,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'organizations' | 'teams'>('organizations');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrgFilter, setSelectedOrgFilter] = useState<string>('ALL');

  // Modals state
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamToEdit, setTeamToEdit] = useState<Team | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [orgToEdit, setOrgToEdit] = useState<Organization | null>(null);
  const [orgToDelete, setOrgToDelete] = useState<Organization | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const filteredTeams = teams.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesOrg =
      selectedOrgFilter === 'ALL' || t.organization_id === selectedOrgFilter;

    return matchesSearch && matchesOrg;
  });

  const filteredOrganizations = organizations.filter(
    (o) =>
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteTeamConfirm = async () => {
    if (teamToDelete) {
      await deleteTeam(teamToDelete.id);
      setTeamToDelete(null);
    }
  };

  const handleDeleteOrgConfirm = async () => {
    if (orgToDelete) {
      await deleteOrganization(orgToDelete.id);
      setOrgToDelete(null);
    }
  };

  // Organizations with unpaid balances count
  const unpaidOrgsCount = allOrganizationStats.filter((os) => os.remainingBalance > 0).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Layers className="w-6 h-6" />
            </div>
            Organizations & Teams Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Track multi-club organizations, assigned team rosters, and identify outstanding balances at a glance
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Import Teams (Excel / CSV)
            </button>
            <button
              onClick={() => {
                setOrgToEdit(null);
                setIsOrgModalOpen(true);
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-indigo-600" /> New Club / Org
            </button>
            <button
              onClick={() => {
                setTeamToEdit(null);
                setIsTeamModalOpen(true);
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-white" /> Add New Team
            </button>
          </div>
        )}
      </div>

      {/* Unpaid Organization Warning Banner */}
      {unpaidOrgsCount > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-200/90 rounded-2xl flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500 text-white rounded-xl shrink-0">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="font-extrabold text-rose-950 text-xs sm:text-sm">
                {unpaidOrgsCount} Organization{unpaidOrgsCount > 1 ? 's' : ''} Have Outstanding Unpaid Dues
              </h4>
              <p className="text-xs text-rose-700 font-medium">
                Check organization cards below to inspect remaining balances per club.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* View Mode Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <button
            onClick={() => setActiveTab('organizations')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              activeTab === 'organizations'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" /> Clubs & Organizations ({organizations.length})
          </button>

          <button
            onClick={() => setActiveTab('teams')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${
              activeTab === 'teams'
                ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4" /> Teams Directory ({teams.length})
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          {activeTab === 'teams' && (
            <select
              value={selectedOrgFilter}
              onChange={(e) => setSelectedOrgFilter(e.target.value)}
              className="py-2.5 px-3 bg-white border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 focus:outline-none shadow-sm"
            >
              <option value="ALL">Filter by All Organizations</option>
              {organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={activeTab === 'organizations' ? 'Search organization name...' : 'Search team name...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/80 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Content Grid */}
      {activeTab === 'organizations' ? (
        filteredOrganizations.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-200/80">
            <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-extrabold text-slate-800 text-base">No organizations found</h3>
            <p className="text-xs text-slate-400 mt-1">Try refining your search query or create/import a new organization.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrganizations.map((org) => (
              <OrganizationCard
                key={org.id}
                organization={org}
                onEdit={(o) => {
                  setOrgToEdit(o);
                  setIsOrgModalOpen(true);
                }}
                onDelete={(o) => setOrgToDelete(o)}
              />
            ))}
          </div>
        )
      ) : filteredTeams.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-slate-200/80">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-extrabold text-slate-800 text-base">No teams found</h3>
          <p className="text-xs text-slate-400 mt-1">Try refining your search term or import teams using Excel/CSV.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              onEdit={(t) => {
                setTeamToEdit(t);
                setIsTeamModalOpen(true);
              }}
              onDelete={(t) => setTeamToDelete(t)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <OrganizationFormModal
        isOpen={isOrgModalOpen}
        organizationToEdit={orgToEdit}
        onClose={() => {
          setIsOrgModalOpen(false);
          setOrgToEdit(null);
        }}
      />

      <TeamFormModal
        isOpen={isTeamModalOpen}
        teamToEdit={teamToEdit}
        onClose={() => {
          setIsTeamModalOpen(false);
          setTeamToEdit(null);
        }}
        onOpenImport={() => setIsImportModalOpen(true)}
      />

      <ImportTeamsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />

      <ConfirmModal
        isOpen={!!teamToDelete}
        title="Delete Team"
        message={`Are you sure you want to delete "${teamToDelete?.name}"? Associated member records will be removed.`}
        confirmLabel="Delete Team"
        onConfirm={handleDeleteTeamConfirm}
        onClose={() => setTeamToDelete(null)}
      />

      <ConfirmModal
        isOpen={!!orgToDelete}
        title="Delete Organization"
        message={`Are you sure you want to delete "${orgToDelete?.name}"? All assigned teams and member payment records under this organization will be removed.`}
        confirmLabel="Delete Organization"
        onConfirm={handleDeleteOrgConfirm}
        onClose={() => setOrgToDelete(null)}
      />
    </div>
  );
}
