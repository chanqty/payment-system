'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Member } from '@/types';
import { X, UserPlus, AlertCircle } from 'lucide-react';

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberToEdit?: Member | null;
  defaultTeamId?: string;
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

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  isOpen,
  onClose,
  memberToEdit,
  defaultTeamId = '',
}) => {
  const { teams, addMember, updateMember, systemSettings } = useApp();

  const [fullName, setFullName] = useState('');
  const [teamId, setTeamId] = useState(defaultTeamId);
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [amountDue, setAmountDue] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (memberToEdit) {
      setFullName(memberToEdit.full_name);
      setTeamId(memberToEdit.team_id);
      setContactNumber(memberToEdit.contact_number || '');
      setEmail(memberToEdit.email || '');
      setAmountDue(memberToEdit.amount_due ? formatWithCommas(memberToEdit.amount_due) : '');
    } else {
      setFullName('');
      setTeamId(defaultTeamId || (teams[0]?.id ?? ''));
      setContactNumber('');
      setEmail('');
      const defaultTeam = teams.find((t) => t.id === defaultTeamId) || teams[0];
      setAmountDue(defaultTeam && defaultTeam.amount_per_member ? formatWithCommas(defaultTeam.amount_per_member) : '');
    }
    setErrorMsg('');
  }, [memberToEdit, defaultTeamId, teams, isOpen]);

  // When team changes, update default amount due if creating new member
  const handleTeamChange = (newTeamId: string) => {
    setTeamId(newTeamId);
    if (!memberToEdit) {
      const selectedTeam = teams.find((t) => t.id === newTeamId);
      if (selectedTeam && selectedTeam.amount_per_member) {
        setAmountDue(formatWithCommas(selectedTeam.amount_per_member));
      } else {
        setAmountDue('');
      }
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Full Name is required.');
      return;
    }
    if (!teamId) {
      setErrorMsg('Please select a team assignment.');
      return;
    }
    const amount = parseRawNumber(amountDue);
    if (amount < 0) {
      setErrorMsg('Please enter a valid amount due or leave blank.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (memberToEdit) {
        await updateMember(memberToEdit.id, {
          full_name: fullName.trim(),
          team_id: teamId,
          contact_number: contactNumber.trim() || undefined,
          email: email.trim() || undefined,
          amount_due: amount,
        });
      } else {
        await addMember({
          full_name: fullName.trim(),
          team_id: teamId,
          contact_number: contactNumber.trim() || undefined,
          email: email.trim() || undefined,
          amount_due: amount,
        });
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving member.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-2xl">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                {memberToEdit ? 'Edit Member Information' : 'Add New Team Member'}
              </h3>
              <p className="text-xs text-slate-500">Assign member to team & set amount due</p>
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
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Full Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Juan Dela Cruz"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Team Assignment *
            </label>
            <select
              value={teamId}
              onChange={(e) => handleTeamChange(e.target.value)}
              required
              className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="">-- Choose Team --</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.amount_per_member ? `(Rate: ₱${formatWithCommas(t.amount_per_member)})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Contact Number (Optional)
              </label>
              <input
                type="text"
                placeholder="0917-123-4567"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Total Amount Due ({systemSettings.currency_symbol}) <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {systemSettings.currency_symbol}
                </span>
                <input
                  type="text"
                  placeholder="Optional e.g. 1,000"
                  value={amountDue}
                  onChange={(e) => setAmountDue(formatWithCommas(e.target.value))}
                  className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Email Address (Optional)
            </label>
            <input
              type="email"
              placeholder="member@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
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
              className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-500/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : memberToEdit ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
