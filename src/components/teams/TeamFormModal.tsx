'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Team, PaymentCategory } from '@/types';
import { ImportTeamsModal } from './ImportTeamsModal';
import { X, Building2, AlertCircle, FileSpreadsheet } from 'lucide-react';

interface TeamFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamToEdit?: Team | null;
  defaultOrganizationId?: string;
  onOpenImport?: () => void;
}

// Helpers for thousand comma formatting
const formatWithCommas = (val: string | number): string => {
  if (val === undefined || val === null || val === '') return '';
  const clean = val.toString().replace(/[^0-9.]/g, '');
  if (!clean) return '';
  const parts = clean.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
};

const parseRawNumber = (formattedVal: string): number => {
  if (!formattedVal) return 0;
  const clean = formattedVal.replace(/,/g, '');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

export const TeamFormModal: React.FC<TeamFormModalProps> = ({
  isOpen,
  onClose,
  teamToEdit,
  defaultOrganizationId = '',
  onOpenImport,
}) => {
  const { organizations, createTeam, updateTeam, systemSettings } = useApp();

  const [name, setName] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PaymentCategory>('Registration');
  const [amountPerMember, setAmountPerMember] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isInnerImportOpen, setIsInnerImportOpen] = useState(false);

  useEffect(() => {
    if (teamToEdit) {
      setName(teamToEdit.name);
      setOrganizationId(teamToEdit.organization_id || (organizations[0]?.id ?? ''));
      setDescription(teamToEdit.description);
      setCategory(teamToEdit.category as PaymentCategory);
      setAmountPerMember(teamToEdit.amount_per_member ? formatWithCommas(teamToEdit.amount_per_member) : '');
    } else {
      setName('');
      setOrganizationId(defaultOrganizationId || (organizations[0]?.id ?? ''));
      setDescription('');
      setCategory('Registration');
      setAmountPerMember('');
    }
    setErrorMsg('');
  }, [teamToEdit, defaultOrganizationId, organizations, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Team Name is required.');
      return;
    }
    if (!organizationId) {
      setErrorMsg('Please select an Organization / Club.');
      return;
    }
    const amount = parseRawNumber(amountPerMember);
    if (amount < 0) {
      setErrorMsg('Please enter a valid target amount or leave blank.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (teamToEdit) {
        await updateTeam(teamToEdit.id, {
          name: name.trim(),
          organization_id: organizationId,
          description: description.trim(),
          category,
          amount_per_member: amount,
        });
      } else {
        await createTeam({
          name: name.trim(),
          organization_id: organizationId,
          description: description.trim(),
          category,
          amount_per_member: amount,
        });
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving team.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
          <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-2xl">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {teamToEdit ? 'Edit Team Details' : 'Create New Team'}
                </h3>
                <p className="text-xs text-slate-500">Assign to Organization & set target collection amount</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {!teamToEdit && (
              <div className="p-3.5 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl flex items-center justify-between shadow-sm">
                <div>
                  <span className="text-xs text-indigo-950 font-extrabold block">Have multiple teams to import?</span>
                  <span className="text-[11px] text-indigo-700 font-medium">Upload Excel (.xlsx) or CSV file</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenImport) {
                      onClose();
                      onOpenImport();
                    } else {
                      setIsInnerImportOpen(true);
                    }
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all shrink-0 active:scale-95"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Import File
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Assigned Organization / Club *
              </label>
              <select
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                required
                className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">-- Select Organization --</option>
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Team Name *
              </label>
              <input
                type="text"
                placeholder="e.g. TEAM A, TEAM STANZA..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Team Description
              </label>
              <textarea
                rows={2}
                placeholder="Brief overview of team purpose or collection..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Team Target Need To Pay ({systemSettings.currency_symbol}) <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <p className="text-[11px] text-slate-500">
                Directly input total target amount due for this team. Formatted with comma separators (e.g. ₱15,000 or ₱150,000).
              </p>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {systemSettings.currency_symbol}
                </span>
                <input
                  type="text"
                  placeholder="Optional e.g. 15,000"
                  value={amountPerMember}
                  onChange={(e) => setAmountPerMember(formatWithCommas(e.target.value))}
                  className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-indigo-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PaymentCategory)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none"
              >
                <option value="Registration">Registration</option>
                <option value="Monthly Dues">Monthly Dues</option>
                <option value="Event Fee">Event Fee</option>
                <option value="Uniform">Uniform</option>
                <option value="Custom">Custom</option>
              </select>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-md shadow-indigo-500/20 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : teamToEdit ? 'Save Changes' : 'Create Team'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Embedded Import Teams Modal */}
      <ImportTeamsModal
        isOpen={isInnerImportOpen}
        defaultOrganizationId={organizationId}
        onClose={() => {
          setIsInnerImportOpen(false);
          onClose();
        }}
      />
    </>
  );
};
