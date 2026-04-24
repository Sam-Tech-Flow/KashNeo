export type TransactionType = 'expense' | 'income';
export type Mood = 'worth' | 'neutral' | 'regret';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  notes: string;
  mood?: Mood;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  dailyLimit: number;
  monthlyLimit: number;
  biometricLock: boolean;
  spendingMood: Mood;
  openingBalance: number;
  lockPin: string;
}

export interface DateFlag {
  date: string;
  reason: string;
}

export type Screen = 'home' | 'add' | 'history' | 'reports' | 'settings' | 'nospend';
