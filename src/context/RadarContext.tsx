import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  BnplLoanItem,
  CreditCardItem,
  EssentialsProfile,
  PersonalIouItem,
  UserSession,
} from '../types/radar';

interface RadarState {
  session: UserSession;
  essentials: EssentialsProfile;
  loans: BnplLoanItem[];
  cards: CreditCardItem[];
  ious: PersonalIouItem[];
  whatIfOverlay: { active: boolean; monthly: number; months: number; label: string };
}

const STORAGE_KEY = 'silent_debt_radar_v1_state';

const EMPTY_STATE: RadarState = {
  session: {
    signedIn: false,
    firstName: '',
    lastName: '',
    email: '',
    provider: 'email',
    onboardingCompleted: false,
  },
  essentials: {
    monthlyIncome: 0,
    rentOrHostel: 0,
    foodAndGroceries: 0,
    utilitiesAndCommute: 0,
    emergencyBufferSaved: 0,
    emergencyBufferTarget: 25000,
    monthlyHoursWorked: 160,
  },
  loans: [],
  cards: [],
  ious: [],
  whatIfOverlay: {
    active: false,
    monthly: 0,
    months: 0,
    label: '',
  },
};

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface RadarContextValue extends RadarState {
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

const RadarContext = createContext<RadarContextValue | null>(null);

export const RadarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<RadarState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...EMPTY_STATE,
          ...parsed,
          essentials: { ...EMPTY_STATE.essentials, ...(parsed.essentials || {}) },
          session: { ...EMPTY_STATE.session, ...(parsed.session || {}) },
        };
      }
    } catch {
      // ignore storage errors
    }
    return EMPTY_STATE;
  });

  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Listen for Supabase Auth session changes & hydrate cloud state
  useEffect(() => {
    if (!supabase) return;

    const hydrateFromSupabase = async (userId: string, email?: string, meta?: Record<string, unknown>) => {
      setSyncStatus('syncing');
      const firstName =
        (meta?.first_name as string) ||
        (meta?.full_name as string)?.split(' ')[0] ||
        email?.split('@')[0] ||
        'User';
      const lastName = (meta?.last_name as string) || '';

      setState((prev) => ({
        ...prev,
        session: {
          ...prev.session,
          signedIn: true,
          email: email || prev.session.email,
          firstName: prev.session.firstName || firstName,
          lastName: prev.session.lastName || lastName,
          onboardingCompleted: true,
        },
      }));

      const { data, error } = await supabase!
        .from('user_radar_state')
        .select('essentials, loans, cards, ious')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        setSyncStatus('error');
        return;
      }

      if (data) {
        setState((prev) => ({
          ...prev,
          essentials: { ...EMPTY_STATE.essentials, ...(data.essentials || {}) },
          loans: Array.isArray(data.loans) ? data.loans : [],
          cards: Array.isArray(data.cards) ? data.cards : [],
          ious: Array.isArray(data.ious) ? data.ious : [],
        }));
      }
      setSyncStatus('synced');
    };

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        setAuthUserId(user.id);
        hydrateFromSupabase(user.id, user.email, user.user_metadata);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAuthUserId(session.user.id);
        hydrateFromSupabase(session.user.id, session.user.email, session.user.user_metadata);
      } else {
        setAuthUserId(null);
        setSyncStatus('local');
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Debounced cloud sync to Supabase when authenticated
  useEffect(() => {
    if (!supabase || !authUserId) return;
    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      const { error } = await supabase!.from('user_radar_state').upsert({
        user_id: authUserId,
        essentials: state.essentials,
        loans: state.loans,
        cards: state.cards,
        ious: state.ious,
        updated_at: new Date().toISOString(),
      });
      setSyncStatus(error ? 'error' : 'synced');
    }, 600);

    return () => clearTimeout(timer);
  }, [authUserId, state.essentials, state.loans, state.cards, state.ious]);

  const loginOrSignup = (payload: Partial<UserSession>) => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        ...payload,
        signedIn: true,
      },
    }));
  };

  const signInWithSupabaseEmail = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUpWithSupabaseEmail = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
      },
    });
    if (error) return { error: error.message };
    return { error: null, needsVerification: !data.session };
  };

  const signInWithSupabaseOAuth = async (provider: 'google' | 'apple') => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/app`,
      },
    });
    return { error: error ? error.message : null };
  };

  const logout = async () => {
    if (supabase && authUserId) {
      await supabase.auth.signOut();
    }
    setAuthUserId(null);
    setSyncStatus('local');
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        signedIn: false,
      },
    }));
  };

  const updateEssentials = (patch: Partial<EssentialsProfile>) => {
    setState((prev) => ({
      ...prev,
      essentials: { ...prev.essentials, ...patch },
    }));
  };

  const addLoan = (loan: Omit<BnplLoanItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      loans: [{ ...loan, id: `loan-${Date.now()}` }, ...prev.loans],
    }));
  };

  const markLoanKilled = (id: string, redirectToBuffer = true) => {
    setState((prev) => {
      const target = prev.loans.find((l) => l.id === id);
      if (!target) return prev;
      const delta = target.killed ? -target.monthlyAmount : target.monthlyAmount;
      return {
        ...prev,
        loans: prev.loans.map((l) => (l.id === id ? { ...l, killed: !l.killed } : l)),
        essentials: redirectToBuffer
          ? {
              ...prev.essentials,
              emergencyBufferSaved: Math.max(
                0,
                Math.min(
                  prev.essentials.emergencyBufferTarget,
                  prev.essentials.emergencyBufferSaved + delta
                )
              ),
            }
          : prev.essentials,
      };
    });
  };

  const deleteLoan = (id: string) => {
    setState((prev) => ({
      ...prev,
      loans: prev.loans.filter((l) => l.id !== id),
    }));
  };

  const upsertCard = (card: CreditCardItem) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.some((c) => c.id === card.id)
        ? prev.cards.map((c) => (c.id === card.id ? card : c))
        : [...prev.cards, card],
    }));
  };

  const addCard = (card: Omit<CreditCardItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      cards: [...prev.cards, { ...card, id: `card-${Date.now()}` }],
    }));
  };

  const addIou = (iou: Omit<PersonalIouItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      ious: [{ ...iou, id: `iou-${Date.now()}` }, ...prev.ious],
    }));
  };

  const updateIou = (id: string, patch: Partial<PersonalIouItem>) => {
    setState((prev) => ({
      ...prev,
      ious: prev.ious.map((iou) => (iou.id === id ? { ...iou, ...patch } : iou)),
    }));
  };

  const deleteIou = (id: string) => {
    setState((prev) => ({
      ...prev,
      ious: prev.ious.filter((iou) => iou.id !== id),
    }));
  };

  const advanceIouMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      ious: prev.ious.map((iou) => {
        if (iou.id !== id) return iou;
        const step = Math.ceil(iou.totalBorrowed / Math.max(1, iou.milestonesTotal));
        return {
          ...iou,
          paidSoFar: Math.min(iou.totalBorrowed, iou.paidSoFar + step),
        };
      }),
    }));
  };

  const setWhatIfOverlay = (whatIfOverlay: RadarState['whatIfOverlay']) => {
    setState((prev) => ({ ...prev, whatIfOverlay }));
  };

  const wipeAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState((prev) => ({
      ...EMPTY_STATE,
      session: prev.session,
    }));
  };

  const exportBackupJson = () => {
    const payload = {
      app: 'Rinocular Silent Debt Radar V1',
      exportedAt: new Date().toISOString(),
      essentials: state.essentials,
      loans: state.loans,
      cards: state.cards,
      ious: state.ious,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rinocular-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackupJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.essentials) {
        return { ok: false, error: 'Invalid backup JSON format.' };
      }
      setState((prev) => ({
        ...prev,
        essentials: { ...EMPTY_STATE.essentials, ...parsed.essentials },
        loans: Array.isArray(parsed.loans) ? parsed.loans : [],
        cards: Array.isArray(parsed.cards) ? parsed.cards : [],
        ious: Array.isArray(parsed.ious) ? parsed.ious : [],
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  };

  return (
    <RadarContext.Provider
      value={{
        ...state,
        supabaseEnabled: isSupabaseConfigured,
        syncStatus,
        authUserId,
        loginOrSignup,
        signInWithSupabaseEmail,
        signUpWithSupabaseEmail,
        signInWithSupabaseOAuth,
        logout,
        updateEssentials,
        addLoan,
        markLoanKilled,
        deleteLoan,
        upsertCard,
        addCard,
        addIou,
        updateIou,
        deleteIou,
        advanceIouMilestone,
        setWhatIfOverlay,
        resetDemoData: wipeAllData,
        wipeAllData,
        exportBackupJson,
        importBackupJson,
      }}
    >
      {children}
    </RadarContext.Provider>
  );
};

export function useRadar() {
  const ctx = useContext(RadarContext);
  if (!ctx) throw new Error('useRadar must be used inside RadarProvider');
  return ctx;
}
