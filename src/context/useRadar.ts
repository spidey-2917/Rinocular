import { createContext, useContext } from 'react';
import type {
  BnplLoanItem,
  CreditCardItem,
  EssentialsProfile,
  PersonalIouItem,
  UserSession,
} from '../types/radar';

export interface RadarState {
  session: UserSession;
  essentials: EssentialsProfile;
  loans: BnplLoanItem[];
  cards: CreditCardItem[];
  ious: PersonalIouItem[];
  whatIfOverlay: { active: boolean; monthly: number; months: number; label: string };
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface RadarContextValue extends RadarState {
  supabaseEnabled: boolean;
  syncStatus: SyncStatus;
  authUserId: string | null;
  loginOrSignup: (payload: Partial<UserSession>) => void;
  signInWithSupabaseEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithSupabaseEmail: (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<{ error: string | null; needsVerification?: boolean }>;
  signInWithSupabaseOAuth: (provider: 'google' | 'apple') => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  updateEssentials: (patch: Partial<EssentialsProfile>) => void;
  addLoan: (loan: Omit<BnplLoanItem, 'id'>) => void;
  markLoanKilled: (id: string, redirectToBuffer?: boolean) => void;
  deleteLoan: (id: string) => void;
  upsertCard: (card: CreditCardItem) => void;
  addCard: (card: Omit<CreditCardItem, 'id'>) => void;
  addIou: (iou: Omit<PersonalIouItem, 'id'>) => void;
  updateIou: (id: string, patch: Partial<PersonalIouItem>) => void;
  deleteIou: (id: string) => void;
  advanceIouMilestone: (id: string) => void;
  setWhatIfOverlay: (overlay: RadarState['whatIfOverlay']) => void;
  resetDemoData: () => void;
  wipeAllData: () => void;
  exportBackupJson: () => void;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };
}

export const RadarContext = createContext<RadarContextValue | null>(null);

export function useRadar(): RadarContextValue {
  const ctx = useContext(RadarContext);
  if (!ctx) throw new Error('useRadar must be used inside RadarProvider');
  return ctx;
}
