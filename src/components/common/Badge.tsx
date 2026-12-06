import React from 'react';
import { PaymentStatus, VerificationStatus } from '@/types';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: PaymentStatus | VerificationStatus | string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', size = 'md' }) => {
  let styleClasses = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = AlertCircle;

  switch (status) {
    case 'FULLY PAID':
    case 'APPROVED':
      styleClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm';
      Icon = CheckCircle2;
      break;

    case 'PARTIAL PAYMENT':
    case 'PENDING':
      styleClasses = 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm';
      Icon = Clock;
      break;

    case 'UNPAID':
    case 'REJECTED':
      styleClasses = 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm';
      Icon = XCircle;
      break;

    default:
      styleClasses = 'bg-slate-50 text-slate-700 border-slate-200';
      break;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    md: 'px-2.5 py-1 text-xs font-semibold gap-1.5',
    lg: 'px-3 py-1.5 text-sm font-semibold gap-2',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border ${sizeClasses} ${styleClasses} ${className}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{status}</span>
    </span>
  );
};
