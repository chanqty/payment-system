'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  Organization,
  Team,
  Member,
  Payment,
  ActivityLog,
  SystemSettings,
  UserRole,
  MemberWithStats,
  TeamStats,
  OrganizationStats,
  OverallStats,
  PaymentStatus,
  ImportTeamItem,
} from '@/types';
import {
  INITIAL_ORGANIZATIONS,
  INITIAL_TEAMS,
  INITIAL_MEMBERS,
  INITIAL_PAYMENTS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_SYSTEM_SETTINGS,
} from '@/lib/initialData';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

interface AppContextType {
  organizations: Organization[];
  teams: Team[];
  members: Member[];
  payments: Payment[];
  activityLogs: ActivityLog[];
  systemSettings: SystemSettings;
  role: UserRole;
  isAdmin: boolean;
  isLoading: boolean;

  // Auth methods
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logoutAdmin: () => void;

  // Organization Actions
  createOrganization: (orgData: Omit<Organization, 'id' | 'created_at'>) => Promise<Organization>;
  updateOrganization: (id: string, orgData: Partial<Organization>) => Promise<void>;
  deleteOrganization: (id: string) => Promise<void>;

  // Team Actions
  createTeam: (teamData: Omit<Team, 'id' | 'created_at'>) => Promise<Team>;
  updateTeam: (id: string, teamData: Partial<Team>) => Promise<void>;
  deleteTeam: (id: string) => Promise<void>;
  importTeamsAndMembers: (items: ImportTeamItem[]) => Promise<{ teamsCreated: number; membersCreated: number; orgsCreated: number }>;

  // Member Actions
  addMember: (memberData: Omit<Member, 'id' | 'created_at'>) => Promise<Member>;
  updateMember: (id: string, memberData: Partial<Member>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;

  // Payment Actions
  recordPayment: (paymentData: Omit<Payment, 'id' | 'txn_id' | 'created_at' | 'verification_status'>) => Promise<Payment>;
  approvePayment: (paymentId: string, remarks?: string) => Promise<void>;
  rejectPayment: (paymentId: string, remarks?: string) => Promise<void>;

  updateSystemSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  clearAllData: () => void;

  // Derived getters
  getOrganizationStats: (orgId: string) => OrganizationStats | null;
  allOrganizationStats: OrganizationStats[];
  getMemberWithStats: (member: Member) => MemberWithStats;
  allMembersWithStats: MemberWithStats[];
  getTeamStats: (teamId: string) => TeamStats | null;
  allTeamStats: TeamStats[];
  overallStats: OverallStats;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// STABLE MASTER LOCALSTORAGE KEYS
const LOCAL_STORAGE_KEY_ORGS = 'iprime_orgs_master';
const LOCAL_STORAGE_KEY_TEAMS = 'iprime_teams_master';
const LOCAL_STORAGE_KEY_MEMBERS = 'iprime_members_master';
const LOCAL_STORAGE_KEY_PAYMENTS = 'iprime_payments_master';
const LOCAL_STORAGE_KEY_LOGS = 'iprime_logs_master';
const LOCAL_STORAGE_KEY_SETTINGS = 'iprime_settings_master';

const LOCAL_STORAGE_KEY_DEL_ORGS = 'iprime_del_orgs_master';
const LOCAL_STORAGE_KEY_DEL_TEAMS = 'iprime_del_teams_master';
const LOCAL_STORAGE_KEY_DEL_MEMBERS = 'iprime_del_members_master';

const SESSION_ADMIN_KEY = 'iprime_admin_logged_in';

// Helper to generate valid PostgreSQL UUIDs
export const generateUUID = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(INITIAL_SYSTEM_SETTINGS);

  const [deletedOrgIds, setDeletedOrgIds] = useState<Set<string>>(new Set());
  const [deletedTeamIds, setDeletedTeamIds] = useState<Set<string>>(new Set());
  const [deletedMemberIds, setDeletedMemberIds] = useState<Set<string>>(new Set());

  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load initial state & Sync with Supabase / LocalStorage
  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);

      // Load deletion blacklists
      const delOrgs = new Set(loadLocal<string[]>(LOCAL_STORAGE_KEY_DEL_ORGS, []));
      const delTeams = new Set(loadLocal<string[]>(LOCAL_STORAGE_KEY_DEL_TEAMS, []));
      const delMembers = new Set(loadLocal<string[]>(LOCAL_STORAGE_KEY_DEL_MEMBERS, []));

      setDeletedOrgIds(delOrgs);
      setDeletedTeamIds(delTeams);
      setDeletedMemberIds(delMembers);

      // Load local cache with migration fallback across legacy keys
      const localOrgs = loadLocalWithFallback<Organization[]>(
        LOCAL_STORAGE_KEY_ORGS,
        ['iprime_orgs_v8', 'iprime_orgs_v7', 'iprime_orgs_v6', 'iprime_orgs_v5', 'iprime_orgs_v4', 'payteam_orgs_v3', 'payteam_orgs_v2', 'payteam_orgs_v1'],
        INITIAL_ORGANIZATIONS
      );

      const localTeams = loadLocalWithFallback<Team[]>(
        LOCAL_STORAGE_KEY_TEAMS,
        ['iprime_teams_v8', 'iprime_teams_v7', 'iprime_teams_v6', 'iprime_teams_v5', 'iprime_teams_v4', 'payteam_teams_v3', 'payteam_teams_v2', 'payteam_teams_v1'],
        INITIAL_TEAMS
      );

      const localMembers = loadLocalWithFallback<Member[]>(
        LOCAL_STORAGE_KEY_MEMBERS,
        ['iprime_members_v8', 'iprime_members_v7', 'iprime_members_v6', 'iprime_members_v5', 'iprime_members_v4', 'payteam_members_v3'],
        INITIAL_MEMBERS
      );

      const localPayments = loadLocalWithFallback<Payment[]>(
        LOCAL_STORAGE_KEY_PAYMENTS,
        ['iprime_payments_v8', 'iprime_payments_v7', 'iprime_payments_v6', 'iprime_payments_v5', 'iprime_payments_v4', 'payteam_payments_v3'],
        INITIAL_PAYMENTS
      );

      const localLogs = loadLocalWithFallback<ActivityLog[]>(
        LOCAL_STORAGE_KEY_LOGS,
        ['iprime_logs_v8', 'iprime_logs_v7', 'iprime_logs_v6', 'iprime_logs_v5', 'iprime_logs_v4'],
        INITIAL_ACTIVITY_LOGS
      );

      let localSettings = loadLocalWithFallback<SystemSettings>(
        LOCAL_STORAGE_KEY_SETTINGS,
        ['iprime_settings_v8', 'iprime_settings_v7', 'iprime_settings_v6', 'iprime_settings_v5'],
        INITIAL_SYSTEM_SETTINGS
      );

      // Auto sanitize old defaults
      if (!localSettings || localSettings.gcash_name === 'Collection Admin' || localSettings.gcash_number === '0917-123-4567') {
        localSettings = {
          ...INITIAL_SYSTEM_SETTINGS,
          ...localSettings,
          gcash_name: 'GO*****AE.',
          gcash_number: '9303203287',
          maya_name: 'GO*****AE.',
          maya_number: '9303203287',
          bank_details: 'BDO Unibank - Acct No: 9303203287 (Account Name: GO*****AE.)',
        };
        localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(localSettings));
      }

      const filteredLocalOrgs = localOrgs.filter((o) => !delOrgs.has(o.id));
      const filteredLocalTeams = localTeams.filter((t) => !delTeams.has(t.id));
      const filteredLocalMembers = localMembers.filter((m) => !delMembers.has(m.id));

      setOrganizations(filteredLocalOrgs);
      setTeams(filteredLocalTeams);
      setMembers(filteredLocalMembers);
      setPayments(localPayments);
      setActivityLogs(localLogs);
      setSystemSettings(localSettings);

      const storedAdmin = typeof window !== 'undefined' ? sessionStorage.getItem(SESSION_ADMIN_KEY) : null;
      if (storedAdmin === 'true') {
        setIsAdmin(true);
      }

      // Fetch remote Supabase records
      if (isSupabaseConfigured() && supabase) {
        try {
          const { data: authData } = await supabase.auth.getUser();
          if (authData?.user) {
            setIsAdmin(true);
            if (typeof window !== 'undefined') {
              sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
            }
          }

          supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
              setIsAdmin(true);
              if (typeof window !== 'undefined') {
                sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
              }
            } else if (!storedAdmin) {
              setIsAdmin(false);
            }
          });

          const [
            { data: oData },
            { data: tData },
            { data: mData },
            { data: pData },
            { data: lData },
            { data: sData },
          ] = await Promise.all([
            supabase.from('organizations').select('*'),
            supabase.from('teams').select('*'),
            supabase.from('members').select('*'),
            supabase.from('payments').select('*'),
            supabase.from('activity_logs').select('*'),
            supabase.from('system_settings').select('*').single(),
          ]);

          const mergedOrgs = mergeById(filteredLocalOrgs, oData || [], delOrgs);
          const mergedTeams = mergeById(filteredLocalTeams, tData || [], delTeams);
          const mergedMembers = mergeById(filteredLocalMembers, mData || [], delMembers);
          const mergedPayments = mergeById(localPayments, pData || [], new Set());
          const mergedLogs = mergeById(localLogs, lData || [], new Set());

          setOrganizations(mergedOrgs);
          setTeams(mergedTeams);
          setMembers(mergedMembers);
          setPayments(mergedPayments);
          setActivityLogs(mergedLogs);
          if (sData) setSystemSettings(sData);

          persistState(mergedOrgs, mergedTeams, mergedMembers, mergedPayments, mergedLogs, sData || localSettings);
        } catch (e) {
          console.warn('Supabase sync notice, maintaining local state:', e);
        }
      }
      setIsLoading(false);
    };

    initData();
  }, []);

  const loadLocal = <T,>(key: string, fallback: T): T => {
    if (typeof window === 'undefined') return fallback;
    try {
      const item = localStorage.getItem(key);
      if (!item) return fallback;
      const parsed = JSON.parse(item);
      return Array.isArray(parsed) ? (parsed as unknown as T) : (parsed as T);
    } catch {
      return fallback;
    }
  };

  const loadLocalWithFallback = <T,>(masterKey: string, legacyKeys: string[], fallback: T): T => {
    if (typeof window === 'undefined') return fallback;
    try {
      const mainItem = localStorage.getItem(masterKey);
      if (mainItem) {
        const parsed = JSON.parse(mainItem);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as unknown as T;
        }
      }

      // Try legacy keys if master key is empty
      for (const legKey of legacyKeys) {
        const legItem = localStorage.getItem(legKey);
        if (legItem) {
          const parsed = JSON.parse(legItem);
          if (Array.isArray(parsed) && parsed.length > 0) {
            localStorage.setItem(masterKey, legItem); // Migrate
            return parsed as unknown as T;
          }
        }
      }
    } catch {}
    return fallback;
  };

  const mergeById = <T extends { id: string }>(
    localList: T[],
    remoteList: T[],
    deletedIds: Set<string>
  ): T[] => {
    const map = new Map<string, T>();
    localList.forEach((item) => {
      if (!deletedIds.has(item.id)) {
        map.set(item.id, item);
      }
    });
    remoteList.forEach((item) => {
      if (!deletedIds.has(item.id)) {
        map.set(item.id, item);
      }
    });
    return Array.from(map.values());
  };

  // Sync to local storage
  const persistState = (
    newOrgs?: Organization[],
    newTeams?: Team[],
    newMembers?: Member[],
    newPayments?: Payment[],
    newLogs?: ActivityLog[],
    newSettings?: SystemSettings
  ) => {
    if (typeof window === 'undefined') return;
    if (newOrgs !== undefined) {
      setOrganizations(newOrgs);
      localStorage.setItem(LOCAL_STORAGE_KEY_ORGS, JSON.stringify(newOrgs));
    }
    if (newTeams !== undefined) {
      setTeams(newTeams);
      localStorage.setItem(LOCAL_STORAGE_KEY_TEAMS, JSON.stringify(newTeams));
    }
    if (newMembers !== undefined) {
      setMembers(newMembers);
      localStorage.setItem(LOCAL_STORAGE_KEY_MEMBERS, JSON.stringify(newMembers));
    }
    if (newPayments !== undefined) {
      setPayments(newPayments);
      localStorage.setItem(LOCAL_STORAGE_KEY_PAYMENTS, JSON.stringify(newPayments));
    }
    if (newLogs !== undefined) {
      setActivityLogs(newLogs);
      localStorage.setItem(LOCAL_STORAGE_KEY_LOGS, JSON.stringify(newLogs));
    }
    if (newSettings !== undefined) {
      setSystemSettings(newSettings);
      localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(newSettings));
    }
  };

  const persistDeletedIds = (
    newDelOrgs?: Set<string>,
    newDelTeams?: Set<string>,
    newDelMembers?: Set<string>
  ) => {
    if (typeof window === 'undefined') return;
    if (newDelOrgs) {
      setDeletedOrgIds(newDelOrgs);
      localStorage.setItem(LOCAL_STORAGE_KEY_DEL_ORGS, JSON.stringify(Array.from(newDelOrgs)));
    }
    if (newDelTeams) {
      setDeletedTeamIds(newDelTeams);
      localStorage.setItem(LOCAL_STORAGE_KEY_DEL_TEAMS, JSON.stringify(Array.from(newDelTeams)));
    }
    if (newDelMembers) {
      setDeletedMemberIds(newDelMembers);
      localStorage.setItem(LOCAL_STORAGE_KEY_DEL_MEMBERS, JSON.stringify(Array.from(newDelMembers)));
    }
  };

  const logActivity = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: generateUUID(),
      action,
      details,
      user_role: isAdmin ? 'ADMIN' : 'GUEST',
      created_at: new Date().toISOString(),
    };
    const updatedLogs = [newLog, ...activityLogs];
    persistState(undefined, undefined, undefined, undefined, updatedLogs);

    if (isSupabaseConfigured() && supabase) {
      supabase.from('activity_logs').insert([newLog]).then();
    }
  };

  // Auth Method via Supabase Auth
  const loginAdmin = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          if (password === 'admin123' || password === 'admin' || password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
            setIsAdmin(true);
            if (typeof window !== 'undefined') {
              sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
            }
            logActivity('ADMIN_LOGIN', `Admin session started for ${email}`);
            return { success: true, message: 'Admin authenticated successfully (Local Mode)' };
          }
          return { success: false, message: error.message };
        }

        if (data.session) {
          setIsAdmin(true);
          if (typeof window !== 'undefined') {
            sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
          }
          logActivity('ADMIN_LOGIN', `Admin authenticated via Supabase Auth (${email})`);
          return { success: true, message: 'Admin authenticated via Supabase Auth!' };
        }
      } catch (err: any) {
        console.warn('Supabase Auth error, checking fallback password:', err);
      }
    }

    if (password === 'admin123' || password === 'admin' || password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      setIsAdmin(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(SESSION_ADMIN_KEY, 'true');
      }
      logActivity('ADMIN_LOGIN', `Admin logged in locally as ${email}`);
      return { success: true, message: 'Admin authenticated successfully' };
    }

    return { success: false, message: 'Invalid Admin Email or Password' };
  };

  const logoutAdmin = async () => {
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Supabase signOut error:', e);
      }
    }
    setIsAdmin(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(SESSION_ADMIN_KEY);
    }
    logActivity('ADMIN_LOGOUT', 'Administrator logged out');
  };

  // Member stats calculation
  const getMemberWithStats = (member: Member): MemberWithStats => {
    const team = teams.find((t) => t.id === member.team_id);
    const organization = team ? organizations.find((o) => o.id === team.organization_id) : null;
    const memberPayments = payments.filter((p) => p.member_id === member.id);

    const approved_paid = memberPayments
      .filter((p) => p.verification_status === 'APPROVED')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const pending_paid = memberPayments
      .filter((p) => p.verification_status === 'PENDING')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const amount_due = Number(member.amount_due);
    const remaining_balance = Math.max(0, amount_due - approved_paid);

    let status: PaymentStatus = 'UNPAID';
    if (approved_paid >= amount_due && amount_due > 0) {
      status = 'FULLY PAID';
    } else if (approved_paid > 0) {
      status = 'PARTIAL PAYMENT';
    }

    return {
      ...member,
      team_name: team ? team.name : 'Unassigned Team',
      organization_name: organization ? organization.name : 'Independent Club',
      approved_paid,
      pending_paid,
      remaining_balance,
      status,
    };
  };

  const allMembersWithStats = useMemo(() => {
    return members.map((m) => getMemberWithStats(m));
  }, [members, payments, teams, organizations]);

  // Team Stats
  const getTeamStats = (teamId: string): TeamStats | null => {
    const team = teams.find((t) => t.id === teamId);
    if (!team) return null;

    const organization = organizations.find((o) => o.id === team.organization_id);
    const teamMembers = allMembersWithStats.filter((m) => m.team_id === teamId);
    const totalMembers = teamMembers.length;

    const totalPayable = teamMembers.reduce((sum, m) => sum + Number(m.amount_due), 0);
    const totalCollected = teamMembers.reduce((sum, m) => sum + Number(m.approved_paid), 0);
    const pendingVerification = teamMembers.reduce((sum, m) => sum + Number(m.pending_paid), 0);
    const remainingBalance = Math.max(0, totalPayable - totalCollected);

    const fullyPaidCount = teamMembers.filter((m) => m.status === 'FULLY PAID').length;
    const partialCount = teamMembers.filter((m) => m.status === 'PARTIAL PAYMENT').length;
    const unpaidCount = teamMembers.filter((m) => m.status === 'UNPAID').length;

    return {
      team,
      organization_name: organization ? organization.name : 'Independent Club',
      totalMembers,
      totalPayable,
      totalCollected,
      pendingVerification,
      remainingBalance,
      fullyPaidCount,
      partialCount,
      unpaidCount,
    };
  };

  const allTeamStats = useMemo(() => {
    return teams.map((t) => getTeamStats(t.id)).filter((ts): ts is TeamStats => ts !== null);
  }, [teams, allMembersWithStats, organizations]);

  // Organization Stats
  const getOrganizationStats = (orgId: string): OrganizationStats | null => {
    const organization = organizations.find((o) => o.id === orgId);
    if (!organization) return null;

    const orgTeams = teams.filter((t) => t.organization_id === orgId);
    const orgTeamIds = orgTeams.map((t) => t.id);
    const orgMembers = allMembersWithStats.filter((m) => orgTeamIds.includes(m.team_id));

    const totalTeams = orgTeams.length;
    const totalMembers = orgMembers.length;

    const totalPayable = orgMembers.reduce((sum, m) => sum + Number(m.amount_due), 0);
    const totalCollected = orgMembers.reduce((sum, m) => sum + Number(m.approved_paid), 0);
    const pendingVerification = orgMembers.reduce((sum, m) => sum + Number(m.pending_paid), 0);
    const remainingBalance = Math.max(0, totalPayable - totalCollected);

    const fullyPaidCount = orgMembers.filter((m) => m.status === 'FULLY PAID').length;
    const partialCount = orgMembers.filter((m) => m.status === 'PARTIAL PAYMENT').length;
    const unpaidCount = orgMembers.filter((m) => m.status === 'UNPAID').length;

    let paymentStatus: PaymentStatus = 'UNPAID';
    if (totalCollected >= totalPayable && totalPayable > 0) {
      paymentStatus = 'FULLY PAID';
    } else if (totalCollected > 0) {
      paymentStatus = 'PARTIAL PAYMENT';
    }

    return {
      organization,
      totalTeams,
      totalMembers,
      totalPayable,
      totalCollected,
      pendingVerification,
      remainingBalance,
      paymentStatus,
      fullyPaidCount,
      partialCount,
      unpaidCount,
    };
  };

  const allOrganizationStats = useMemo(() => {
    return organizations.map((o) => getOrganizationStats(o.id)).filter((os): os is OrganizationStats => os !== null);
  }, [organizations, teams, allMembersWithStats]);

  const overallStats = useMemo((): OverallStats => {
    const totalPayable = allMembersWithStats.reduce((sum, m) => sum + Number(m.amount_due), 0);
    const totalApproved = allMembersWithStats.reduce((sum, m) => sum + Number(m.approved_paid), 0);
    const pendingApproval = allMembersWithStats.reduce((sum, m) => sum + Number(m.pending_paid), 0);
    const remainingBalance = Math.max(0, totalPayable - totalApproved);

    const fullyPaidCount = allMembersWithStats.filter((m) => m.status === 'FULLY PAID').length;
    const partialCount = allMembersWithStats.filter((m) => m.status === 'PARTIAL PAYMENT').length;
    const unpaidCount = allMembersWithStats.filter((m) => m.status === 'UNPAID').length;

    return {
      totalPayable,
      totalApproved,
      remainingBalance,
      pendingApproval,
      totalOrganizations: organizations.length,
      totalTeams: teams.length,
      totalMembers: members.length,
      fullyPaidCount,
      partialCount,
      unpaidCount,
    };
  }, [allMembersWithStats, organizations, teams, members]);

  // Actions
  const createOrganization = async (orgData: Omit<Organization, 'id' | 'created_at'>): Promise<Organization> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const newOrg: Organization = {
      ...orgData,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };

    const updatedOrgs = [...organizations, newOrg];
    persistState(updatedOrgs);
    logActivity('CREATE_ORGANIZATION', `Created organization "${newOrg.name}"`);

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('organizations').insert([newOrg]);
      if (error) {
        console.warn('Supabase org insert notice:', error.message);
      }
    }

    return newOrg;
  };

  const updateOrganization = async (id: string, orgData: Partial<Organization>): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const updatedOrgs = organizations.map((o) => (o.id === id ? { ...o, ...orgData } : o));
    persistState(updatedOrgs);
    logActivity('UPDATE_ORGANIZATION', `Updated details for organization ID: ${id}`);

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('organizations').update(orgData).eq('id', id);
    }
  };

  const deleteOrganization = async (id: string): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const org = organizations.find((o) => o.id === id);
    const orgTeams = teams.filter((t) => t.organization_id === id);
    const orgTeamIds = orgTeams.map((t) => t.id);
    const orgMembers = members.filter((m) => orgTeamIds.includes(m.team_id));
    const orgMemberIds = orgMembers.map((m) => m.id);

    const newDelOrgs = new Set(deletedOrgIds).add(id);
    const newDelTeams = new Set(deletedTeamIds);
    orgTeamIds.forEach((tid) => newDelTeams.add(tid));
    const newDelMembers = new Set(deletedMemberIds);
    orgMemberIds.forEach((mid) => newDelMembers.add(mid));

    persistDeletedIds(newDelOrgs, newDelTeams, newDelMembers);

    const updatedOrgs = organizations.filter((o) => o.id !== id);
    const updatedTeams = teams.filter((t) => t.organization_id !== id);
    const updatedMembers = members.filter((m) => !orgTeamIds.includes(m.team_id));
    const updatedPayments = payments.filter((p) => !orgTeamIds.includes(p.team_id));

    persistState(updatedOrgs, updatedTeams, updatedMembers, updatedPayments);
    logActivity('DELETE_ORGANIZATION', `Deleted organization "${org?.name || id}"`);

    if (isSupabaseConfigured() && supabase) {
      supabase.from('organizations').delete().eq('id', id).then(({ error }) => {
        if (error) console.warn('Supabase org delete notice:', error.message);
      });
    }
  };

  const createTeam = async (teamData: Omit<Team, 'id' | 'created_at'>): Promise<Team> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    let targetOrgId = teamData.organization_id;

    if (!targetOrgId) {
      if (organizations.length > 0) {
        targetOrgId = organizations[0].id;
      } else {
        const defaultOrg = await createOrganization({
          name: 'IPRIME VARSITY CLUB',
          description: 'Default sports organization',
        });
        targetOrgId = defaultOrg.id;
      }
    }

    const newTeam: Team = {
      ...teamData,
      organization_id: targetOrgId,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };

    const updatedTeams = [...teams, newTeam];
    persistState(undefined, updatedTeams);
    logActivity('CREATE_TEAM', `Created new team "${newTeam.name}" (Amount: ₱${newTeam.amount_per_member})`);

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('teams').insert([newTeam]);
      if (error) {
        console.warn('Supabase team insert notice:', error.message);
      }
    }

    return newTeam;
  };

  const importTeamsAndMembers = async (
    items: ImportTeamItem[]
  ): Promise<{ teamsCreated: number; membersCreated: number; orgsCreated: number }> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    let newOrgs = [...organizations];
    let newTeams = [...teams];
    let newMembers = [...members];
    let orgsCreatedCount = 0;
    let teamsCreatedCount = 0;
    let membersCreatedCount = 0;

    for (const item of items) {
      let targetOrgId = item.organization_id;
      if (!targetOrgId && item.organization_name) {
        const existingOrg = newOrgs.find(
          (o) => o.name.toLowerCase() === item.organization_name!.toLowerCase().trim()
        );
        if (existingOrg) {
          targetOrgId = existingOrg.id;
        } else {
          const createdOrg: Organization = {
            id: generateUUID(),
            name: item.organization_name.trim(),
            description: 'Imported Organization',
            created_at: new Date().toISOString(),
          };
          newOrgs.push(createdOrg);
          targetOrgId = createdOrg.id;
          orgsCreatedCount++;
        }
      }

      if (!targetOrgId) {
        if (newOrgs.length > 0) {
          targetOrgId = newOrgs[0].id;
        } else {
          const defaultOrg: Organization = {
            id: generateUUID(),
            name: 'IPRIME VARSITY CLUB',
            description: 'Default imported club',
            created_at: new Date().toISOString(),
          };
          newOrgs.push(defaultOrg);
          targetOrgId = defaultOrg.id;
          orgsCreatedCount++;
        }
      }

      const newTeamId = generateUUID();
      const teamAmount = item.amount_per_member && !isNaN(Number(item.amount_per_member)) ? Number(item.amount_per_member) : 1000;
      const createdTeam: Team = {
        id: newTeamId,
        organization_id: targetOrgId,
        name: item.team_name.trim(),
        description: item.description?.trim() || `Imported team`,
        category: item.category?.trim() || 'Registration',
        amount_per_member: teamAmount,
        created_at: new Date().toISOString(),
      };
      newTeams.push(createdTeam);
      teamsCreatedCount++;

      if (item.members && item.members.length > 0) {
        for (const mem of item.members) {
          if (mem.full_name && mem.full_name.trim()) {
            const createdMem: Member = {
              id: generateUUID(),
              team_id: newTeamId,
              full_name: mem.full_name.trim(),
              contact_number: mem.contact_number?.trim() || undefined,
              amount_due: mem.amount_due && !isNaN(Number(mem.amount_due)) ? Number(mem.amount_due) : teamAmount,
              created_at: new Date().toISOString(),
            };
            newMembers.push(createdMem);
            membersCreatedCount++;
          }
        }
      }
    }

    persistState(newOrgs, newTeams, newMembers);
    logActivity(
      'IMPORT_TEAMS',
      `Bulk imported ${teamsCreatedCount} teams and ${membersCreatedCount} members across ${orgsCreatedCount} organizations`
    );

    if (isSupabaseConfigured() && supabase) {
      if (newOrgs.length > organizations.length) {
        const addedOrgs = newOrgs.slice(organizations.length);
        await supabase.from('organizations').insert(addedOrgs);
      }
      if (newTeams.length > teams.length) {
        const addedTeams = newTeams.slice(teams.length);
        await supabase.from('teams').insert(addedTeams);
      }
      if (newMembers.length > members.length) {
        const addedMembers = newMembers.slice(members.length);
        await supabase.from('members').insert(addedMembers);
      }
    }

    return {
      orgsCreated: orgsCreatedCount,
      teamsCreated: teamsCreatedCount,
      membersCreated: membersCreatedCount,
    };
  };

  const updateTeam = async (id: string, teamData: Partial<Team>): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const updatedTeams = teams.map((t) => (t.id === id ? { ...t, ...teamData } : t));
    persistState(undefined, updatedTeams);
    logActivity('UPDATE_TEAM', `Updated details for team ID: ${id}`);

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('teams').update(teamData).eq('id', id);
    }
  };

  const deleteTeam = async (id: string): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const team = teams.find((t) => t.id === id);
    const teamMembers = members.filter((m) => m.team_id === id);
    const teamMemberIds = teamMembers.map((m) => m.id);

    const newDelTeams = new Set(deletedTeamIds).add(id);
    const newDelMembers = new Set(deletedMemberIds);
    teamMemberIds.forEach((mid) => newDelMembers.add(mid));

    persistDeletedIds(undefined, newDelTeams, newDelMembers);

    const updatedTeams = teams.filter((t) => t.id !== id);
    const updatedMembers = members.filter((m) => m.team_id !== id);
    const updatedPayments = payments.filter((p) => p.member_id !== id);

    persistState(undefined, updatedTeams, updatedMembers, updatedPayments);
    logActivity('DELETE_TEAM', `Deleted team "${team?.name || id}"`);

    if (isSupabaseConfigured() && supabase) {
      supabase.from('teams').delete().eq('id', id).then(({ error }) => {
        if (error) console.warn('Supabase team delete notice:', error.message);
      });
    }
  };

  const addMember = async (memberData: Omit<Member, 'id' | 'created_at'>): Promise<Member> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const newMember: Member = {
      ...memberData,
      id: generateUUID(),
      created_at: new Date().toISOString(),
    };

    const updatedMembers = [...members, newMember];
    persistState(undefined, undefined, updatedMembers);

    const team = teams.find((t) => t.id === newMember.team_id);
    logActivity('ADD_MEMBER', `Added member "${newMember.full_name}" to ${team?.name || 'Team'}`);

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('members').insert([newMember]);
    }

    return newMember;
  };

  const updateMember = async (id: string, memberData: Partial<Member>): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const updatedMembers = members.map((m) => (m.id === id ? { ...m, ...memberData } : m));
    persistState(undefined, undefined, updatedMembers);
    logActivity('UPDATE_MEMBER', `Updated member details for ID: ${id}`);

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('members').update(memberData).eq('id', id);
    }
  };

  const deleteMember = async (id: string): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const member = members.find((m) => m.id === id);

    const newDelMembers = new Set(deletedMemberIds).add(id);
    persistDeletedIds(undefined, undefined, newDelMembers);

    const updatedMembers = members.filter((m) => m.id !== id);
    const updatedPayments = payments.filter((p) => p.member_id !== id);

    persistState(undefined, undefined, updatedMembers, updatedPayments);
    logActivity('DELETE_MEMBER', `Removed member "${member?.full_name || id}"`);

    if (isSupabaseConfigured() && supabase) {
      supabase.from('members').delete().eq('id', id).then(({ error }) => {
        if (error) console.warn('Supabase member delete notice:', error.message);
      });
    }
  };

  const recordPayment = async (
    paymentData: Omit<Payment, 'id' | 'txn_id' | 'created_at' | 'verification_status'>
  ): Promise<Payment> => {
    const nextTxnNum = 1000 + payments.length + 1;
    const newPayment: Payment = {
      ...paymentData,
      id: generateUUID(),
      txn_id: `TXN-${nextTxnNum}`,
      verification_status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    const updatedPayments = [newPayment, ...payments];
    persistState(undefined, undefined, undefined, updatedPayments);

    const member = members.find((m) => m.id === newPayment.member_id);
    logActivity(
      'RECORD_PAYMENT',
      `Payment of ₱${newPayment.amount} (${newPayment.payment_method} Ref: ${newPayment.reference_number}) recorded for ${member?.full_name || 'Member'}`
    );

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('payments').insert([newPayment]);
    }

    return newPayment;
  };

  const approvePayment = async (paymentId: string, remarks?: string): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) return;

    const updatedPayments = payments.map((p) =>
      p.id === paymentId
        ? {
            ...p,
            verification_status: 'APPROVED' as const,
            approval_date: new Date().toISOString(),
            admin_remarks: remarks || p.admin_remarks || 'Payment verified by Admin',
          }
        : p
    );

    persistState(undefined, undefined, undefined, updatedPayments);

    const member = members.find((m) => m.id === payment.member_id);
    logActivity(
      'APPROVE_PAYMENT',
      `Approved payment ${payment.txn_id} (₱${payment.amount}) for ${member?.full_name || 'Member'}`
    );

    if (isSupabaseConfigured() && supabase) {
      await supabase
        .from('payments')
        .update({
          verification_status: 'APPROVED',
          approval_date: new Date().toISOString(),
          admin_remarks: remarks || 'Payment verified by Admin',
        })
        .eq('id', paymentId);
    }
  };

  const rejectPayment = async (paymentId: string, remarks?: string): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) return;

    const updatedPayments = payments.map((p) =>
      p.id === paymentId
        ? {
            ...p,
            verification_status: 'REJECTED' as const,
            approval_date: new Date().toISOString(),
            admin_remarks: remarks || 'Rejected by Admin',
          }
        : p
    );

    persistState(undefined, undefined, undefined, updatedPayments);

    const member = members.find((m) => m.id === payment.member_id);
    logActivity(
      'REJECT_PAYMENT',
      `Rejected payment ${payment.txn_id} (₱${payment.amount}) for ${member?.full_name || 'Member'}. Reason: ${remarks || 'Unspecified'}`
    );

    if (isSupabaseConfigured() && supabase) {
      await supabase
        .from('payments')
        .update({
          verification_status: 'REJECTED',
          approval_date: new Date().toISOString(),
          admin_remarks: remarks || 'Rejected by Admin',
        })
        .eq('id', paymentId);
    }
  };

  const updateSystemSettings = async (settings: Partial<SystemSettings>): Promise<void> => {
    if (!isAdmin) throw new Error('Unauthorized: Admin rights required.');

    const newSettings = { ...systemSettings, ...settings };
    persistState(undefined, undefined, undefined, undefined, undefined, newSettings);
    logActivity('UPDATE_SETTINGS', 'Updated system preferences and payment accounts');

    if (isSupabaseConfigured() && supabase) {
      await supabase.from('system_settings').update(newSettings).eq('id', 1);
    }
  };

  const clearAllData = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_KEY_ORGS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_TEAMS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_MEMBERS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_PAYMENTS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_LOGS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_SETTINGS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_DEL_ORGS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_DEL_TEAMS);
      localStorage.removeItem(LOCAL_STORAGE_KEY_DEL_MEMBERS);
    }
    setOrganizations([]);
    setTeams([]);
    setMembers([]);
    setPayments([]);
    setDeletedOrgIds(new Set());
    setDeletedTeamIds(new Set());
    setDeletedMemberIds(new Set());
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    setSystemSettings(INITIAL_SYSTEM_SETTINGS);
    logActivity('CLEAR_SYSTEM', 'Cleared all system entries for clean production use');
  };

  return (
    <AppContext.Provider
      value={{
        organizations,
        teams,
        members,
        payments,
        activityLogs,
        systemSettings,
        role: isAdmin ? 'ADMIN' : 'GUEST',
        isAdmin,
        isLoading,
        loginAdmin,
        logoutAdmin,
        createOrganization,
        updateOrganization,
        deleteOrganization,
        createTeam,
        updateTeam,
        deleteTeam,
        importTeamsAndMembers,
        addMember,
        updateMember,
        deleteMember,
        recordPayment,
        approvePayment,
        rejectPayment,
        updateSystemSettings,
        clearAllData,
        getOrganizationStats,
        allOrganizationStats,
        getMemberWithStats,
        allMembersWithStats,
        getTeamStats,
        allTeamStats,
        overallStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
