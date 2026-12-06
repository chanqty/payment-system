import { Organization, Team, Member, Payment, ActivityLog, SystemSettings } from '@/types';

export const INITIAL_ORGANIZATIONS: Organization[] = [];

export const INITIAL_TEAMS: Team[] = [];

export const INITIAL_MEMBERS: Member[] = [];

export const INITIAL_PAYMENTS: Payment[] = [];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'd4444444-5555-6666-7777-888888888888',
    action: 'SYSTEM_INIT',
    details: 'IPRIME SPORTSWEAR PAYMENT SYSTEM initialized',
    user_role: 'SYSTEM',
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_SYSTEM_SETTINGS: SystemSettings = {
  currency_symbol: '₱',
  organization_name: 'IPRIME SPORTSWEAR',
  gcash_number: '0917-123-4567',
  gcash_name: 'Collection Admin',
  maya_number: '0917-123-4567',
  maya_name: 'Collection Admin',
  bank_details: 'BDO Unibank - Acct No: 1234-5678-9012 (Account Name: Collection Admin)',
};
