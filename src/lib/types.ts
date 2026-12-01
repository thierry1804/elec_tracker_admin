export type Plan = 'free' | 'premium';

export interface Summary {
  plan: Plan;
  planUntil: string | null;
  limits: { maxCompteurs: number | null; aiPerMonth: number | null };
  usage: { compteurs: number; aiThisMonth: number };
}

export interface AdminUser extends Summary {
  id: number;
  email: string;
  createdAt: string;
  isAdmin: boolean;
}

export interface Payment {
  id: number;
  months: number;
  amountAr: number;
  method: string;
  reference: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  decidedAt: string | null;
  decidedBy?: string | null;
  note: string | null;
  user: { id: number; email: string };
}

export interface Stats {
  users: { total: number; premium: number; free: number; newThisMonth: number };
  compteurs: number;
  payments: { pending: number; revenueMonthAr: number; revenueTotalAr: number };
  ai: { callsThisMonth: number; costUsdThisMonth: number };
}

export interface AiUsageRow {
  id: number;
  email: string;
  calls: number;
  costUsd: number;
}
