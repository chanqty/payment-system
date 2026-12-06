'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { isSupabaseConfigured } from '@/lib/supabaseClient';
import {
  Settings,
  CreditCard,
  Building2,
  Database,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Save,
  ShieldCheck,
  Globe,
} from 'lucide-react';

export default function SettingsPage() {
  const { systemSettings, updateSystemSettings, clearAllData, isAdmin } = useApp();

  const [currencySymbol, setCurrencySymbol] = useState(systemSettings.currency_symbol);
  const [orgName, setOrgName] = useState(systemSettings.organization_name);
  const [gcashNumber, setGcashNumber] = useState(systemSettings.gcash_number);
  const [gcashName, setGcashName] = useState(systemSettings.gcash_name);
  const [mayaNumber, setMayaNumber] = useState(systemSettings.maya_number);
  const [mayaName, setMayaName] = useState(systemSettings.maya_name);
  const [bankDetails, setBankDetails] = useState(systemSettings.bank_details);

  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setErrorMsg('Only authenticated admins can update system preferences.');
      return;
    }
    try {
      await updateSystemSettings({
        currency_symbol: currencySymbol,
        organization_name: orgName,
        gcash_number: gcashNumber,
        gcash_name: gcashName,
        maya_number: mayaNumber,
        maya_name: mayaName,
        bank_details: bankDetails,
      });
      setSavedMsg('System preferences updated successfully!');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving settings');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                <Settings className="w-5 h-5" />
              </div>
              System Preferences & Settings
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Configure currency units, payment accounts, organization branding, and database state
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin ? (
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Admin Edit Access
            </span>
          ) : (
            <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" /> Read-Only Settings Mode
            </span>
          )}
        </div>
      </div>

      {savedMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in fade-in duration-200">
          <AlertTriangle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Organization & Branding */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Organization & Branding</h3>
                <p className="text-xs text-slate-400 font-medium">Display title and financial currency format</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Organization / Application Title *
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                disabled={!isAdmin}
                required
                className="w-full py-2.5 px-4 bg-slate-50/70 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-60 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Currency Symbol *
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                disabled={!isAdmin}
                required
                className="w-full py-2.5 px-4 bg-slate-50/70 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-60 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Collection Payment Accounts */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Payment Collection Accounts</h3>
                <p className="text-xs text-slate-400 font-medium">Configure GCash, Maya, and Bank accounts for collections</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* GCash Group */}
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-3">
              <span className="text-xs font-extrabold text-indigo-900 uppercase tracking-wider block">
                GCash Account Details
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="GCash Mobile Number"
                  value={gcashNumber}
                  onChange={(e) => setGcashNumber(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full py-2 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
                <input
                  type="text"
                  placeholder="GCash Registered Account Name"
                  value={gcashName}
                  onChange={(e) => setGcashName(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full py-2 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
              </div>
            </div>

            {/* Maya Group */}
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-3">
              <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider block">
                Maya Account Details
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Maya Mobile Number"
                  value={mayaNumber}
                  onChange={(e) => setMayaNumber(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full py-2 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
                <input
                  type="text"
                  placeholder="Maya Registered Account Name"
                  value={mayaName}
                  onChange={(e) => setMayaName(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full py-2 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Bank Transfer Instructions & Account Details
            </label>
            <input
              type="text"
              placeholder="e.g. BDO Account: 1234-5678-9012 (Name: Collection Admin)"
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
              disabled={!isAdmin}
              className="w-full py-2.5 px-4 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95"
            >
              <Save className="w-4 h-4 text-white" /> Save System Settings
            </button>
          </div>
        )}
      </form>

      {/* Database & Storage Engine Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Database Management</h3>
              <p className="text-xs text-slate-400 font-medium">Supabase cloud PostgreSQL or browser local memory sync</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-slate-50/80 rounded-2xl border border-slate-200/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <span>Status:</span>
              <span className="font-extrabold text-indigo-600">
                {isSupabaseConfigured() ? 'Supabase Live Connection' : 'Browser Local Storage Engine'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isSupabaseConfigured()
                ? 'Syncing live data tables with PostgreSQL & Row Level Security (RLS) policies.'
                : 'Operating in self-contained browser storage mode with zero setup required.'}
            </p>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full font-extrabold text-xs shadow-sm shrink-0 ${
              isSupabaseConfigured()
                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
            }`}
          >
            {isSupabaseConfigured() ? 'SUPABASE CONNECTED' : 'LOCAL ENGINE ACTIVE'}
          </span>
        </div>

        {/* Clear All System Data Action */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-100">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-900 text-xs sm:text-sm block text-rose-600">
              Clear All System Entries
            </span>
            <span className="text-xs text-slate-400">
              Purge all organization, team, member, and payment records to start completely fresh.
            </span>
          </div>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to permanently clear ALL organizations, teams, members, and payment records? This cannot be undone.')) {
                clearAllData();
                alert('All system data cleared. System ready for fresh data input.');
              }
            }}
            disabled={!isAdmin}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4 text-rose-600" /> Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
