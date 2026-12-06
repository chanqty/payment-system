'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ImportTeamItem } from '@/types';
import * as XLSX from 'xlsx';
import {
  X,
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  Layers,
  Building2,
  Users,
} from 'lucide-react';

interface ImportTeamsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultOrganizationId?: string;
}

export const ImportTeamsModal: React.FC<ImportTeamsModalProps> = ({
  isOpen,
  onClose,
  defaultOrganizationId = '',
}) => {
  const { organizations, importTeamsAndMembers, systemSettings } = useApp();

  const [inputMode, setInputMode] = useState<'FILE' | 'TEXT'>('FILE');
  const [selectedOrgId, setSelectedOrgId] = useState(defaultOrganizationId);
  const [rawText, setRawText] = useState('');
  const [parsedItems, setParsedItems] = useState<ImportTeamItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  // Download Sample Excel Template
  const downloadSampleExcel = () => {
    const sampleData = [
      ['Organization Name', 'Team Name', 'Category', 'Amount Per Member', 'Member Name', 'Contact Number'],
      ['APEX ATHLETICS CLUB', 'TEAM A', 'Registration', '1500', 'Juan Dela Cruz', '09171112222'],
      ['APEX ATHLETICS CLUB', 'TEAM A', 'Registration', '1500', 'Mark Santos', '09183334444'],
      ['IPRIME VARSITY CLUB', 'TEAM STANZA', 'Uniform', '2000', 'Elena Gilbert', '09221239876'],
      ['IPRIME VARSITY CLUB', 'IPRIME SQUAD', 'Event Fee', '1200', 'Alex Mercer', '09234567890'],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sample Import');
    XLSX.writeFile(wb, 'IPRIME_Teams_Import_Template.xlsx');
  };

  // Download Sample CSV Template
  const downloadSampleCSV = () => {
    const csvContent =
      'Organization Name,Team Name,Category,Amount Per Member,Member Name,Contact Number\n' +
      'APEX ATHLETICS CLUB,TEAM A,Registration,1500,Juan Dela Cruz,09171112222\n' +
      'APEX ATHLETICS CLUB,TEAM A,Registration,1500,Mark Santos,09183334444\n' +
      'IPRIME VARSITY CLUB,TEAM STANZA,Uniform,2000,Elena Gilbert,09221239876\n' +
      'IPRIME VARSITY CLUB,IPRIME SQUAD,Event Fee,1200,Alex Mercer,09234567890';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'IPRIME_Teams_Import_Template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle Excel/CSV File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setSuccessMsg('');

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsName = wb.SheetNames[0];
        const ws = wb.Sheets[wsName];
        const rows: any[] = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (rows.length < 2) {
          setErrorMsg('The uploaded file appears to be empty or missing data rows.');
          return;
        }

        // Header row detection
        const itemsMap: { [teamKey: string]: ImportTeamItem } = {};

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;

          const orgName = row[0]?.toString()?.trim() || '';
          const teamName = row[1]?.toString()?.trim() || '';
          const category = row[2]?.toString()?.trim() || 'Registration';
          const amount = parseFloat(row[3]) || 1000;
          const memberName = row[4]?.toString()?.trim() || '';
          const contactNum = row[5]?.toString()?.trim() || '';

          if (!teamName) continue;

          const teamKey = `${orgName || 'default'}_${teamName.toLowerCase()}`;

          if (!itemsMap[teamKey]) {
            itemsMap[teamKey] = {
              organization_name: orgName || undefined,
              organization_id: selectedOrgId || undefined,
              team_name: teamName,
              category: category,
              amount_per_member: amount,
              members: [],
            };
          }

          if (memberName) {
            itemsMap[teamKey].members?.push({
              full_name: memberName,
              contact_number: contactNum || undefined,
              amount_due: amount,
            });
          }
        }

        const items = Object.values(itemsMap);
        if (items.length === 0) {
          setErrorMsg('Could not find valid team names in the uploaded spreadsheet.');
          return;
        }

        setParsedItems(items);
      } catch (err: any) {
        setErrorMsg('Error parsing file: ' + (err.message || 'Invalid file format.'));
      }
    };
    reader.readAsBinaryString(file);
  };

  // Handle Quick Batch Copy-Paste Text
  const handleParseText = () => {
    if (!rawText.trim()) {
      setErrorMsg('Please paste team and member records first.');
      return;
    }

    setErrorMsg('');
    const lines = rawText.split('\n');
    const itemsMap: { [teamKey: string]: ImportTeamItem } = {};

    lines.forEach((line) => {
      const parts = line.split('|').map((s) => s.trim());
      if (parts.length >= 2) {
        // Format: Org Name | Team Name | Category | Amount | Member Name
        const orgName = parts.length >= 5 ? parts[0] : '';
        const teamName = parts.length >= 5 ? parts[1] : parts[0];
        const category = parts.length >= 5 ? parts[2] : parts.length >= 3 ? parts[1] : 'Registration';
        const amount = parseFloat(parts.length >= 5 ? parts[3] : parts.length >= 4 ? parts[2] : '1000') || 1000;
        const memberName = parts.length >= 5 ? parts[4] : parts.length >= 3 ? parts[2] : '';

        if (!teamName) return;
        const teamKey = `${orgName || 'default'}_${teamName.toLowerCase()}`;

        if (!itemsMap[teamKey]) {
          itemsMap[teamKey] = {
            organization_name: orgName || undefined,
            organization_id: selectedOrgId || undefined,
            team_name: teamName,
            category,
            amount_per_member: amount,
            members: [],
          };
        }

        if (memberName) {
          itemsMap[teamKey].members?.push({
            full_name: memberName,
            amount_due: amount,
          });
        }
      } else if (line.trim()) {
        // Single team name on a line
        const teamName = line.trim();
        const teamKey = `default_${teamName.toLowerCase()}`;
        if (!itemsMap[teamKey]) {
          itemsMap[teamKey] = {
            organization_id: selectedOrgId || undefined,
            team_name: teamName,
            category: 'Registration',
            amount_per_member: 1000,
            members: [],
          };
        }
      }
    });

    const items = Object.values(itemsMap);
    if (items.length === 0) {
      setErrorMsg('No valid team rows found in pasted text.');
      return;
    }

    setParsedItems(items);
  };

  // Execute Import
  const handleExecuteImport = async () => {
    if (parsedItems.length === 0) return;

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      // Assign fallback org if selected
      const finalItems = parsedItems.map((item) => ({
        ...item,
        organization_id: item.organization_id || selectedOrgId || undefined,
      }));

      const res = await importTeamsAndMembers(finalItems);
      setSuccessMsg(
        `Bulk Import Successful! Created ${res.teamsCreated} Teams and ${res.membersCreated} Members across ${res.orgsCreated} Organizations.`
      );

      setTimeout(() => {
        setIsSubmitting(false);
        setParsedItems([]);
        setSuccessMsg('');
        onClose();
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error performing bulk import.');
      setIsSubmitting(false);
    }
  };

  // Count total members in preview
  const totalPreviewMembers = parsedItems.reduce((s, item) => s + (item.members?.length || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-2xl">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Bulk Import Teams & Rosters</h3>
              <p className="text-xs text-slate-500">Upload Excel spreadsheet or paste batch team lists</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Sample Download Template Buttons */}
          <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="font-bold text-indigo-950 text-xs block">Need a Spreadsheet Template?</span>
              <span className="text-[11px] text-indigo-700">Download formatted Excel or CSV sample files to fill in your data.</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={downloadSampleExcel}
                className="px-3 py-1.5 bg-white text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold hover:bg-indigo-50 flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Excel Template (.xlsx)
              </button>
              <button
                type="button"
                onClick={downloadSampleCSV}
                className="px-3 py-1.5 bg-white text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold hover:bg-indigo-50 flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> CSV Template
              </button>
            </div>
          </div>

          {/* Target Organization Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Default Target Organization / Club
            </label>
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">-- Auto-Detect from File OR Select Existing Club --</option>
              {organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          {/* Input Mode Selector */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setInputMode('FILE');
                setParsedItems([]);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                inputMode === 'FILE' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" /> Upload File (.xlsx / .csv)
            </button>
            <button
              type="button"
              onClick={() => {
                setInputMode('TEXT');
                setParsedItems([]);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                inputMode === 'TEXT' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" /> Copy-Paste Batch Text
            </button>
          </div>

          {/* Mode A: File Upload Dropzone */}
          {inputMode === 'FILE' && (
            <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-6 text-center hover:bg-indigo-50/20 transition-all cursor-pointer">
              <label className="cursor-pointer flex flex-col items-center justify-center gap-2">
                <Upload className="w-8 h-8 text-indigo-500 animate-bounce" />
                <span className="font-extrabold text-slate-800 text-sm">Click to Select Excel / CSV File</span>
                <span className="text-xs text-slate-400 font-medium">Supports .xlsx, .xls, and .csv formats</span>
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Mode B: Copy-Paste Text Area */}
          {inputMode === 'TEXT' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Paste Batch Records (Line by line format: Org | Team Name | Category | Amount | Member)
                </label>
                <textarea
                  rows={4}
                  placeholder={`APEX ATHLETICS | TEAM A | Registration | 1500 | Juan Dela Cruz\nAPEX ATHLETICS | TEAM A | Registration | 1500 | Mark Santos\nIPRIME VARSITY | TEAM STANZA | Uniform | 2000 | Elena Gilbert`}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <button
                type="button"
                onClick={handleParseText}
                className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs rounded-xl transition-colors"
              >
                Parse Lines & Preview
              </button>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedItems.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Import Preview ({parsedItems.length} Teams, {totalPreviewMembers} Members)
                </span>
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready to Import
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-56">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-extrabold">
                      <th className="py-2.5 px-3">Organization</th>
                      <th className="py-2.5 px-3">Team Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Member Roster</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {parsedItems.map((item, idx) => {
                      const targetOrg = organizations.find((o) => o.id === item.organization_id);
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            {item.organization_name || targetOrg?.name || 'Default Club'}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-indigo-600">{item.team_name}</td>
                          <td className="py-2.5 px-3">{item.category || 'Registration'}</td>
                          <td className="py-2.5 px-3">
                            {item.members && item.members.length > 0 ? (
                              <div className="text-[11px] text-slate-600 font-semibold">
                                {item.members.map((m) => m.full_name).join(', ')}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">No members listed</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {systemSettings.currency_symbol}
                            {item.amount_per_member || 1000}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecuteImport}
            disabled={isSubmitting || parsedItems.length === 0}
            className="px-6 py-2.5 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-md shadow-indigo-500/20 transition-all disabled:opacity-50"
          >
            {isSubmitting
              ? 'Importing...'
              : `Import ${parsedItems.length} Teams (${totalPreviewMembers} Members)`}
          </button>
        </div>
      </div>
    </div>
  );
};
