'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface ChartContentProps {
  barData: Array<{ name: string; Collected: number; Pending: number; Remaining: number }>;
  pieData: Array<{ name: string; value: number; color: string }>;
  currencySymbol: string;
  totalTeams: number;
  overallStats: {
    fullyPaidCount: number;
    partialCount: number;
    unpaidCount: number;
  };
}

export const ChartContent: React.FC<ChartContentProps> = ({
  barData,
  pieData,
  currencySymbol,
  totalTeams,
  overallStats,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Bar Chart */}
      <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Team Collections Breakdown</h3>
            <p className="text-xs text-slate-400 font-medium">Approved collections vs remaining balances per team</p>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
            {totalTeams} Teams
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                formatter={(value: any) => [
                  `${currencySymbol}${Number(value).toLocaleString()}`,
                  '',
                ]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '16px',
                  color: '#fff',
                  border: 'none',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
                }}
              />
              <Bar dataKey="Collected" fill="#10b981" radius={[6, 6, 0, 0]} name="Approved Collected" />
              <Bar dataKey="Pending" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Pending Verification" />
              <Bar dataKey="Remaining" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Remaining Balance" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Payment Status Distribution</h3>
          <p className="text-xs text-slate-400 font-medium">Proportion of members by payment status</p>
        </div>

        <div className="h-56 w-full flex items-center justify-center my-2">
          {pieData.length === 0 ? (
            <div className="text-xs text-slate-400 font-medium">No member data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [`${value} Members`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '16px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  formatter={(value) => <span className="text-xs text-slate-700 font-bold">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-3 text-center text-[11px]">
          <div>
            <span className="block font-black text-emerald-600">{overallStats.fullyPaidCount}</span>
            <span className="text-slate-400 font-bold uppercase text-[9px]">Fully Paid</span>
          </div>
          <div>
            <span className="block font-black text-amber-600">{overallStats.partialCount}</span>
            <span className="text-slate-400 font-bold uppercase text-[9px]">Partial</span>
          </div>
          <div>
            <span className="block font-black text-rose-600">{overallStats.unpaidCount}</span>
            <span className="text-slate-400 font-bold uppercase text-[9px]">Unpaid</span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChartContent;
