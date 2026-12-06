'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/Badge';
import {
  FileSpreadsheet,
  Download,
  FileText,
  Filter,
  Calendar,
  Building2,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';

export const ReportGenerator: React.FC = () => {
  const { teams, members, payments, allMembersWithStats, systemSettings } = useApp();
  const symbol = systemSettings.currency_symbol;

  const [reportType, setReportType] = useState<string>('OVERALL_COLLECTION');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Computed data based on report configuration
  const reportData = useMemo(() => {
    let filteredMembers = [...allMembersWithStats];
    let filteredPayments = [...payments];

    if (selectedTeamId !== 'ALL') {
      filteredMembers = filteredMembers.filter((m) => m.team_id === selectedTeamId);
      filteredPayments = filteredPayments.filter((p) => p.team_id === selectedTeamId);
    }

    if (startDate) {
      filteredPayments = filteredPayments.filter((p) => p.payment_date >= startDate);
    }
    if (endDate) {
      filteredPayments = filteredPayments.filter((p) => p.payment_date <= endDate);
    }

    switch (reportType) {
      case 'TEAM_COLLECTION':
        return teams
          .filter((t) => (selectedTeamId === 'ALL' ? true : t.id === selectedTeamId))
          .map((team) => {
            const teamMems = filteredMembers.filter((m) => m.team_id === team.id);
            const totalDue = teamMems.reduce((s, m) => s + m.amount_due, 0);
            const totalPaid = teamMems.reduce((s, m) => s + m.approved_paid, 0);
            const pending = teamMems.reduce((s, m) => s + m.pending_paid, 0);
            return {
              id: team.id,
              col1: team.name,
              col2: team.category,
              col3: teamMems.length,
              col4: `${symbol}${totalDue.toLocaleString()}`,
              col5: `${symbol}${totalPaid.toLocaleString()}`,
              col6: `${symbol}${pending.toLocaleString()}`,
              col7: `${symbol}${Math.max(0, totalDue - totalPaid).toLocaleString()}`,
              rawDue: totalDue,
              rawPaid: totalPaid,
            };
          });

      case 'INDIVIDUAL_MEMBER':
        return filteredMembers.map((m) => ({
          id: m.id,
          col1: m.full_name,
          col2: m.team_name,
          col3: m.contact_number || 'N/A',
          col4: `${symbol}${m.amount_due.toLocaleString()}`,
          col5: `${symbol}${m.approved_paid.toLocaleString()}`,
          col6: `${symbol}${m.remaining_balance.toLocaleString()}`,
          col7: m.status,
        }));

      case 'PENDING_PAYMENT':
        return filteredPayments
          .filter((p) => p.verification_status === 'PENDING')
          .map((p) => {
            const mem = members.find((m) => m.id === p.member_id);
            const team = teams.find((t) => t.id === p.team_id);
            return {
              id: p.id,
              col1: p.txn_id,
              col2: mem?.full_name || 'N/A',
              col3: team?.name || 'N/A',
              col4: p.payment_method,
              col5: p.reference_number,
              col6: `${symbol}${p.amount.toLocaleString()}`,
              col7: p.payment_date,
            };
          });

      case 'UNPAID_MEMBERS':
        return filteredMembers
          .filter((m) => m.status === 'UNPAID')
          .map((m) => ({
            id: m.id,
            col1: m.full_name,
            col2: m.team_name,
            col3: m.contact_number || 'N/A',
            col4: `${symbol}${m.amount_due.toLocaleString()}`,
            col5: `${symbol}${m.approved_paid.toLocaleString()}`,
            col6: `${symbol}${m.remaining_balance.toLocaleString()}`,
            col7: 'UNPAID',
          }));

      case 'FULLY_PAID_MEMBERS':
        return filteredMembers
          .filter((m) => m.status === 'FULLY PAID')
          .map((m) => ({
            id: m.id,
            col1: m.full_name,
            col2: m.team_name,
            col3: m.contact_number || 'N/A',
            col4: `${symbol}${m.amount_due.toLocaleString()}`,
            col5: `${symbol}${m.approved_paid.toLocaleString()}`,
            col6: `${symbol}0.00`,
            col7: 'FULLY PAID',
          }));

      case 'TRANSACTION_HISTORY':
        return filteredPayments.map((p) => {
          const mem = members.find((m) => m.id === p.member_id);
          const team = teams.find((t) => t.id === p.team_id);
          return {
            id: p.id,
            col1: p.txn_id,
            col2: mem?.full_name || 'N/A',
            col3: team?.name || 'N/A',
            col4: p.payment_method,
            col5: p.reference_number,
            col6: `${symbol}${p.amount.toLocaleString()}`,
            col7: p.verification_status,
          };
        });

      case 'OVERALL_COLLECTION':
      default:
        return filteredMembers.map((m) => ({
          id: m.id,
          col1: m.full_name,
          col2: m.team_name,
          col3: `${symbol}${m.amount_due.toLocaleString()}`,
          col4: `${symbol}${m.approved_paid.toLocaleString()}`,
          col5: `${symbol}${m.pending_paid.toLocaleString()}`,
          col6: `${symbol}${m.remaining_balance.toLocaleString()}`,
          col7: m.status,
        }));
    }
  }, [reportType, selectedTeamId, startDate, endDate, allMembersWithStats, teams, payments, members, symbol]);

  // Headers config per report
  const reportHeaders = useMemo(() => {
    switch (reportType) {
      case 'TEAM_COLLECTION':
        return ['Team Name', 'Category', 'Members', 'Total Due', 'Collected', 'Pending', 'Remaining Balance'];
      case 'INDIVIDUAL_MEMBER':
      case 'UNPAID_MEMBERS':
      case 'FULLY_PAID_MEMBERS':
        return ['Member Name', 'Team', 'Contact', 'Amount Due', 'Approved Paid', 'Remaining Balance', 'Status'];
      case 'PENDING_PAYMENT':
        return ['TXN ID', 'Member', 'Team', 'Method', 'Reference No', 'Amount', 'Submitted Date'];
      case 'TRANSACTION_HISTORY':
        return ['TXN ID', 'Member', 'Team', 'Method', 'Reference No', 'Amount', 'Status'];
      case 'OVERALL_COLLECTION':
      default:
        return ['Member Name', 'Team', 'Amount Due', 'Approved Paid', 'Pending', 'Remaining Balance', 'Status'];
    }
  }, [reportType]);

  // Export handlers
  const exportToExcel = async () => {
    const XLSX = await import('xlsx');
    const wsData = [
      [systemSettings.organization_name],
      [`Report: ${reportType.replace('_', ' ')}`],
      [`Generated: ${new Date().toLocaleDateString()}`],
      [],
      reportHeaders,
      ...reportData.map((row) => [
        row.col1,
        row.col2,
        row.col3,
        row.col4,
        row.col5,
        row.col6,
        row.col7,
      ]),
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `PayTeam_Report_${reportType}_${Date.now()}.xlsx`);
  };

  const exportToCSV = () => {
    const csvRows = [
      reportHeaders.join(','),
      ...reportData.map((row) =>
        [row.col1, row.col2, row.col3, row.col4, row.col5, row.col6, row.col7]
          .map((val) => `"${String(val).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PayTeam_Report_${reportType}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(systemSettings.organization_name, 14, 15);
    doc.setFontSize(10);
    doc.text(`Report: ${reportType.replace(/_/g, ' ')} | Generated: ${new Date().toLocaleDateString()}`, 14, 22);

    const tableRows = reportData.map((row) => [
      row.col1,
      row.col2,
      row.col3,
      row.col4,
      row.col5,
      row.col6,
      row.col7,
    ]);

    autoTable(doc, {
      startY: 28,
      head: [reportHeaders],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      styles: { fontSize: 8 },
    });

    doc.save(`PayTeam_Report_${reportType}_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Financial Reports & Export Center
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                Generate customizable collection reports and export to Excel, CSV, or PDF
              </p>
            </div>
          </div>

          {/* Export Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              onClick={exportToExcel}
              className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Excel (.xlsx)
            </button>
            <button
              onClick={exportToPDF}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all active:scale-95"
            >
              <FileText className="w-3.5 h-3.5 text-white" /> Export PDF
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Select Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="OVERALL_COLLECTION">Overall Collection Report</option>
              <option value="TEAM_COLLECTION">Team Collection Summary</option>
              <option value="INDIVIDUAL_MEMBER">Individual Member Roster</option>
              <option value="PENDING_PAYMENT">Pending Verification Queue</option>
              <option value="UNPAID_MEMBERS">Unpaid Members Report</option>
              <option value="FULLY_PAID_MEMBERS">Fully Paid Members Report</option>
              <option value="TRANSACTION_HISTORY">Transaction Audit Trail</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Filter by Team
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Start Date (From)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              End Date (To)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
            Report Preview ({reportData.length} Records)
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {reportType.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-extrabold text-[11px]">
                {reportHeaders.map((h, i) => (
                  <th key={i} className="py-3.5 px-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {reportData.length === 0 ? (
                <tr>
                  <td colSpan={reportHeaders.length} className="py-12 text-center text-slate-400 font-medium">
                    No matching report records found for current filters.
                  </td>
                </tr>
              ) : (
                reportData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{row.col1}</td>
                    <td className="py-3.5 px-4">{row.col2}</td>
                    <td className="py-3.5 px-4">{row.col3}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 font-mono">{row.col4}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 font-mono">{row.col5}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-600 font-mono">{row.col6}</td>
                    <td className="py-3.5 px-4">
                      {row.col7 === 'FULLY PAID' || row.col7 === 'APPROVED' ? (
                        <StatusBadge status={row.col7} size="sm" />
                      ) : row.col7 === 'PARTIAL PAYMENT' || row.col7 === 'PENDING' ? (
                        <StatusBadge status={row.col7} size="sm" />
                      ) : row.col7 === 'UNPAID' || row.col7 === 'REJECTED' ? (
                        <StatusBadge status={row.col7} size="sm" />
                      ) : (
                        <span className="font-bold text-slate-700">{row.col7}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
