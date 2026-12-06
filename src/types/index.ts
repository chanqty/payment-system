export type UserRole = 'ADMIN' | 'GUEST' | 'SYSTEM';

export type PaymentStatus = 'UNPAID' | 'PARTIAL PAYMENT' | 'FULLY PAID';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type PaymentMethod = 'GCash' | 'Maya' | 'Bank Transfer' | 'Cash' | 'Other';

export type PaymentCategory = 'Registration' | 'Monthly Dues' | 'Event Fee' | 'Uniform' | 'Custom';

export interface Organization {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface Team {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  category: PaymentCategory | string;
  amount_per_member: number;
  created_at: string;
}

export interface Member {
  id: string;
  team_id: string;
  full_name: string;
  contact_number?: string;
  email?: string;
  amount_due: number;
  created_at: string;
}

export interface Payment {
  id: string;
  txn_id: string;
  team_id: string;
  member_id: string;
  amount: number;
  payment_method: PaymentMethod;
  reference_number: string;
  payment_date: string;
  receipt_url?: string;
  notes?: string;
  verification_status: VerificationStatus;
  approval_date?: string;
  admin_remarks?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  user_role: UserRole;
  created_at: string;
}

export interface SystemSettings {
  currency_symbol: string;
  organization_name: string;
  gcash_number: string;
  gcash_name: string;
  maya_number: string;
  maya_name: string;
  bank_details: string;
}

export interface ImportTeamItem {
  organization_name?: string;
  organization_id?: string;
  team_name: string;
  description?: string;
  category?: string;
  amount_per_member?: number;
  members?: Array<{ full_name: string; contact_number?: string; amount_due?: number }>;
}

export interface MemberWithStats extends Member {
  team_name: string;
  organization_name: string;
  approved_paid: number;
  pending_paid: number;
  remaining_balance: number;
  status: PaymentStatus;
}

export interface TeamStats {
  team: Team;
  organization_name: string;
  totalMembers: number;
  totalPayable: number;
  totalCollected: number;
  pendingVerification: number;
  remainingBalance: number;
  fullyPaidCount: number;
  partialCount: number;
  unpaidCount: number;
}

export interface OrganizationStats {
  organization: Organization;
  totalTeams: number;
  totalMembers: number;
  totalPayable: number;
  totalCollected: number;
  pendingVerification: number;
  remainingBalance: number;
  paymentStatus: PaymentStatus;
  fullyPaidCount: number;
  partialCount: number;
  unpaidCount: number;
}

export interface OverallStats {
  totalPayable: number;
  totalApproved: number;
  remainingBalance: number;
  pendingApproval: number;
  totalOrganizations: number;
  totalTeams: number;
  totalMembers: number;
  fullyPaidCount: number;
  partialCount: number;
  unpaidCount: number;
}

export interface FilterOptions {
  searchQuery: string;
  organizationId: string;
  teamId: string;
  paymentStatus: string;
  verificationStatus: string;
  startDate?: string;
  endDate?: string;
}
