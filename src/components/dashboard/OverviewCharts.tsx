'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import dynamic from 'next/dynamic';

const ChartContent = dynamic(() => import('./ChartContent'), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-72 bg-white rounded-3xl border border-slate-200/80 animate-pulse" />
      <div className="h-72 bg-white rounded-3xl border border-slate-200/80 animate-pulse" />
    </div>
  ),
});

export const OverviewCharts: React.FC = () => {
  const { allTeamStats, overallStats, systemSettings } = useApp();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-72 bg-white rounded-3xl border border-slate-200/80 animate-pulse" />
        <div className="h-72 bg-white rounded-3xl border border-slate-200/80 animate-pulse" />
      </div>
    );
  }

  // Data for Bar Chart
  const barData = allTeamStats.map((ts) => ({
    name: ts.team.name,
    Collected: ts.totalCollected,
    Pending: ts.pendingVerification,
    Remaining: ts.remainingBalance,
  }));

  // Data for Pie Chart
  const pieData = [
    { name: 'Fully Paid', value: overallStats.fullyPaidCount, color: '#10b981' },
    { name: 'Partial Payment', value: overallStats.partialCount, color: '#f59e0b' },
    { name: 'Unpaid', value: overallStats.unpaidCount, color: '#f43f5e' },
  ].filter((d) => d.value > 0);

  return (
    <ChartContent
      barData={barData}
      pieData={pieData}
      currencySymbol={systemSettings.currency_symbol}
      totalTeams={allTeamStats.length}
      overallStats={overallStats}
    />
  );
};
