import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Download,
  Gauge,
  Home,
  LayoutGrid,
  LogOut,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { CurrencyMatrixBackground } from '../components/CurrencyMatrixBackground';
import { GuardNetUpcoming } from '../components/GuardNetUpcoming';
import { StarkMinimalFooter } from '../components/StarkMinimalFooter';
import { TrapContent } from '../components/traps/TrapRenderer';
import { useRadar } from '../context/useRadar';
import { TrapId } from '../types/radar';
import {
  buildCollisionTimeline,
  computeCardUtilization,
  computeEscapePlan,
  computeMinimumDueImpact,
  computeSafeToSpend,
  formatINR,
  TRAPS_METADATA,
} from '../utils/finance';

const HUB_CARD_DETAILS: Record<
  TrapId,
  {
    code: string;
    category: string;
    headlineStat: string;
    subStat: string;
    description: string;
  }
> = {
  1: {
    code: '01',
    category: 'TIMELINE & CASHFLOW',
    headlineStat: '6–12 Month Projection',
    subStat: 'Traffic-light collision alerts',
    description:
      'Gather all your scattered "Pay Later" bills from shopping, food, and travel apps into one clean inbox. View a 6-to-12-month traffic-light radar that warns you weeks before overlapping bills collide in the same week.',
  },
  2: {
    code: '02',
    category: 'REVOLVING CREDIT',
    headlineStat: '36%–55% APR Drag',
    subStat: 'Day-one interest on new swipes',
    description:
      'Expose how paying only the tiny 5% minimum due cancels your interest-free period and triggers 36%–55% yearly interest. Compare full payment, realistic partial damage control, and minimum payment side-by-side so you know exactly when to freeze your card.',
  },
  3: {
    code: '03',
    category: 'E-COMMERCE CHECKOUT',
    headlineStat: '+18% GST & Fees',
    subStat: 'Hours-of-work translation',
    description:
      'Unmask fake "0% No-Cost" and long-tenure EMIs in 3 seconds before you click buy. Reveal hidden GST, processing fees, lost cash discounts, and how many hours of your life you have to work to pay for the item.',
  },
  4: {
    code: '04',
    category: 'LENDER VERIFICATION',
    headlineStat: '100% RBI Verified',
    subStat: 'Direct DLA directory check',
    description:
      'Verify any loan app against the official RBI Digital Lending Apps directory in two seconds before sharing your personal data. Detect illegal 7-day scam apps, expose their true predatory APR, and unlock an instant rescue checklist with 1930 Cyber Crime links.',
  },
  5: {
    code: '05',
    category: 'INFORMAL LENDING',
    headlineStat: '0% Interest Milestones',
    subStat: '1-click repayment progress note',
    description:
      'Track money borrowed from friends, roommates, and family privately inside your real monthly budget. Split awkward lump sums into stress-free monthly milestones and copy polite WhatsApp repayment updates in one tap.',
  },
  6: {
    code: '06',
    category: 'DEBT PAYOFF STRATEGY',
    headlineStat: 'Avalanche & Snowball',
    subStat: '₹15,000–₹50,000 buffer flip',
    description:
      'Lock away your rent, food, and survival bills first to reveal one honest daily and monthly Safe-to-Spend number. Follow a step-by-step order to kill every debt faster and automatically flip finished EMIs into your emergency fund.',
  },
  7: {
    code: '07',
    category: 'EXPENSE LEAKS',
    headlineStat: '2%–3% Platform Fees',
    subStat: 'Rent-on-credit & EdTech detector',
    description:
      'Switch between Rent-on-Credit and EdTech Course Loans to catch hidden platform convenience fees and disguised NBFC markups. See exactly how many thousands of rupees leak out every year and how much you save by switching to free UPI or upfront plans.',
  },
  8: {
    code: '08',
    category: 'BUREAU PROTECTION',
    headlineStat: '<30% Target Ratio',
    subStat: 'Pre-statement early-pay math',
    description:
      'Protect your CIBIL score before you ever miss a payment by keeping your card usage under the 30% safe line. Get the exact early-payment amount to clear before your statement date, plus warnings for too many loan applications and protecting your oldest card.',
  },
};

export const DashboardHubPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    session,
    essentials,
    loans,
    cards,
    ious,
    updateEssentials,
    logout,
    wipeAllData,
    exportBackupJson,
    importBackupJson,
    syncStatus,
    authUserId,
  } = useRadar();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialTrapParam = Number(searchParams.get('trap'));
  const activeTrap: TrapId | null =
    initialTrapParam >= 1 && initialTrapParam <= 8 ? (initialTrapParam as TrapId) : null;
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [profileOpen]);

  const safeStats = useMemo(
    () => computeSafeToSpend(essentials, loans, cards, ious),
    [essentials, loans, cards, ious]
  );

  const timeline = useMemo(
    () => buildCollisionTimeline(essentials, loans, cards, ious),
    [essentials, loans, cards, ious]
  );

  const cardHealth = useMemo(
    () => (cards[0] ? computeCardUtilization(cards[0]) : null),
    [cards]
  );

  const minDueSample = useMemo(
    () =>
      computeMinimumDueImpact(
        cards[0]?.totalBill ?? 0,
        cards[0]?.minimumDue ?? 0,
        cards[0]?.aprPercent ?? 42
      ),
    [cards]
  );

  const escapePlan = useMemo(
    () => computeEscapePlan(loans, cards, 'avalanche', 2000),
    [loans, cards]
  );

  const openTrap = (id: TrapId) => {
    setSearchParams({ trap: String(id) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeTrap = () => {
    setSearchParams({});
  };

  const getTrapLiveStat = (id: TrapId): { label: string; tone: string } => {
    switch (id) {
      case 1: {
        const cols = timeline.filter((m) => m.status === 'Collision').length;
        return {
          label: `${cols} collision ${cols === 1 ? 'month' : 'months'} ahead`,
          tone: 'text-white/85',
        };
      }
      case 2:
        return {
          label: `+${formatINR(minDueSample.totalInterestPaid)} APR risk`,
          tone: 'text-white/85',
        };
      case 3:
        return { label: 'Pre-checkout GST & work hrs', tone: 'text-white/85' };
      case 4:
        return { label: 'Instant RBI DLA lookup', tone: 'text-white/85' };
      case 5: {
        const rem = ious.reduce((s, i) => s + Math.max(0, i.totalBorrowed - i.paidSoFar), 0);
        return { label: `${formatINR(rem)} personal IOUs`, tone: 'text-white/85' };
      }
      case 6:
        return {
          label: `${formatINR(safeStats.safeDaily)}/day · ${escapePlan.debtFreeLabel}`,
          tone: 'text-white/85',
        };
      case 7: {
        const annualFee =
          loans.reduce((s, l) => s + (l.convenienceFeeMonthly || 0), 0) * 12;
        return { label: `${formatINR(annualFee)}/yr fee leak`, tone: 'text-white/85' };
      }
      case 8:
        return {
          label: cardHealth ? `${cardHealth.pct}% utilization` : 'Under 30% rule',
          tone: 'text-white/85',
        };
    }
  };

  // Pure monochrome silver/white micro-visuals inside each frosted-glass card
  const renderFintechSpark = (id: TrapId) => {
    switch (id) {
      case 1:
        return (
          <div className="flex items-end gap-1 h-6" aria-hidden="true">
            {timeline.slice(0, 6).map((m) => (
              <span
                key={m.monthLabel}
                className={`w-1.5 rounded-full transition-all ${
                  m.status === 'Collision'
                    ? 'bg-white/90 h-5'
                    : m.status === 'Caution'
                    ? 'bg-white/60 h-3.5'
                    : 'bg-white/35 h-2'
                }`}
              />
            ))}
          </div>
        );
      case 2:
        return (
          <div className="w-16 space-y-1" aria-hidden="true">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-white/50 to-white/95" />
            </div>
            <div className="text-[9px] text-right text-white/45 tabular-nums">5% vs 100%</div>
          </div>
        );
      case 3:
        return (
          <svg viewBox="0 0 64 24" className="w-16 h-6 overflow-visible" aria-hidden="true">
            <path
              d="M2 20 C 16 18, 26 14, 38 12 C 48 10, 56 5, 62 3"
              fill="none"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="62" cy="3" r="2.2" fill="#ffffff" />
          </svg>
        );
      case 4:
        return (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] px-2 py-0.5 text-[9px] font-semibold text-white/90">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            DLA LIVE
          </div>
        );
      case 5: {
        const total = ious.reduce((s, i) => s + i.totalBorrowed, 0);
        const paid = ious.reduce((s, i) => s + i.paidSoFar, 0);
        const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
        return (
          <div className="w-16 space-y-1" aria-hidden="true">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-white/85"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-[9px] text-right text-white/45 tabular-nums">{pct}% paid</div>
          </div>
        );
      }
      case 6:
        return (
          <div className="flex items-end gap-1 h-6" aria-hidden="true">
            <span className="w-1.5 h-2 rounded-full bg-white/35" />
            <span className="w-1.5 h-3 rounded-full bg-white/55" />
            <span className="w-1.5 h-4 rounded-full bg-white/75" />
            <span className="w-1.5 h-5.5 rounded-full bg-white/95" />
          </div>
        );
      case 7:
        return (
          <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/85 tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-white/85" />
            2.5% leak
          </div>
        );
      case 8: {
        const pct = cardHealth?.pct ?? 68;
        return (
          <div className="w-16 space-y-1" aria-hidden="true">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-white/90"
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
            <div className="text-[9px] text-right text-white/45 tabular-nums">{pct}% / 30%</div>
          </div>
        );
      }
    }
  };

  const renderTrapCard = (id: TrapId, extraClass = '') => {
    const meta = TRAPS_METADATA.find((t) => t.id === id)!;
    const detail = HUB_CARD_DETAILS[id];
    const stat = getTrapLiveStat(id);

    return (
      <div
        key={id}
        style={{ animationDelay: `${120 + (id - 1) * 55}ms` }}
        className={`card-stagger-enter relative md:h-[224px] hover:z-30 focus-within:z-30 ${extraClass}`}
      >
        <button
          type="button"
          onClick={() => openTrap(id)}
          className="knowa-frosted-card md:absolute md:inset-x-0 md:top-0 w-full min-h-[224px] text-left p-5 flex flex-col justify-between cursor-pointer group"
        >
        <div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-white/20 bg-white/[0.08] px-2 py-0.5 text-[10px] font-bold tracking-wider text-white/90">
                {detail.code}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/55">
                {detail.category}
              </span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-white/65 group-hover:text-zinc-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
          </div>

          <h3 className="relative z-10 mt-3 font-display text-[17px] font-medium text-white leading-snug">
            {meta.shortTitle}
          </h3>

          <div className="relative z-10 mt-2 flex items-end justify-between gap-3">
            <div>
              <div className="font-display text-xl font-medium tracking-tight text-white leading-snug">
                {detail.headlineStat}
              </div>
              <div className="text-[11px] text-white/55 mt-0.5">{detail.subStat}</div>
            </div>
            {renderFintechSpark(id)}
          </div>

          {/* Expandable 2-line overview drawer on hover / keyboard focus (visible by default on <md) */}
          <div className="relative z-10 grid grid-rows-[1fr] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-visible:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
            <div className="overflow-hidden">
              <p className="pt-3 mt-3 border-t border-white/[0.08] text-xs font-light text-white/80 leading-relaxed md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-visible:opacity-100 md:group-focus-visible:translate-y-0 transition-all duration-300 delay-75">
                {detail.description}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-4 pt-2.5 border-t border-white/[0.1] flex items-center justify-between text-[11px]">
          <span className={`font-semibold tabular-nums ${stat.tone}`}>{stat.label}</span>
          <span className="text-white/60 group-hover:text-white transition-colors">Open →</span>
        </div>
        </button>
      </div>
    );
  };

  const activeMeta = activeTrap ? TRAPS_METADATA.find((t) => t.id === activeTrap) : null;

  return (
    <div className="min-h-screen w-full hub-silver-mist text-white flex flex-col relative overflow-x-hidden">
      <CurrencyMatrixBackground />
      {/* Top SaaS Command Header (no switcher pill) */}
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#0e1015]/75 backdrop-blur-xl">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <BrandLogo
            size="md"
            onClick={() => {
              closeTrap();
              navigate('/');
            }}
          />

          <div ref={profileRef} className="relative flex items-center">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-white/90 hover:border-white/45 hover:bg-white/[0.12] transition-all cursor-pointer"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
                <User className="w-4 h-4" />
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/65 transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-full mt-2.5 w-72 rounded-2xl border border-white/20 bg-[#101218]/95 backdrop-blur-2xl p-2 shadow-[0_24px_60px_rgba(0,0,0,0.85)] z-50"
                >
                  <div className="px-3 py-2.5 border-b border-white/10 mb-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-white truncate">
                        {session.firstName || 'Local'} {session.lastName || 'Profile'}
                      </div>
                      <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/75">
                        {authUserId ? (syncStatus === 'syncing' ? 'Syncing…' : 'Cloud Synced') : 'Local Mode'}
                      </span>
                    </div>
                    <div className="text-[11px] text-white/50 truncate mt-0.5">
                      {session.email || 'Zero-Automation V1'}
                    </div>
                    <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                      <span className="text-white/55">Safe-to-Spend</span>
                      <span className="font-semibold tabular-nums text-white">
                        {formatINR(safeStats.safeDaily)} / day
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeTrap();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-white/65" />
                    8-Tab Command Center
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      openTrap(6);
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-white/65" />
                    Essentials &amp; Escape Plan
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      openTrap(8);
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <Gauge className="w-3.5 h-3.5 text-white/65" />
                    Credit Health (&lt;30% Rule)
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      exportBackupJson();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-white/65" />
                    Export Backup (.json)
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-white/65" />
                    Restore Backup (.json)
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      file.text().then((txt) => {
                        importBackupJson(txt);
                        setProfileOpen(false);
                      });
                      e.target.value = '';
                    }}
                  />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      wipeAllData();
                      setResetNotice(true);
                      setTimeout(() => setResetNotice(false), 1800);
                    }}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Trash2 className="w-3.5 h-3.5" />
                      Wipe All Local Data
                    </span>
                    {resetNotice && <span className="text-[10px] text-white/70">Wiped ✓</span>}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-white/85 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-white/65" />
                    Main Landing Page
                  </button>

                  <div className="my-1.5 border-t border-white/10" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content: Silverish misty fintech background + Knowa-cornered frosted cards */}
      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {activeTrap === null ? (
            <motion.section
              key="hub-grid-view"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-7 pb-14 sm:pt-8 sm:pb-16"
            >
              {/* Centered Heading matching Image 2 */}
              <div className="text-center max-w-2xl mx-auto mb-7 space-y-2.5">
                <div className="text-[10px] uppercase tracking-[0.24em] text-white/60 font-medium">
                  SILENT DEBT RADAR · V1
                </div>
                <h1 className="font-display text-3xl sm:text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.03em] bg-gradient-to-b from-white via-white to-[#b4b9c4] bg-clip-text text-transparent">
                  Your Financial
                  <br />
                  Command Center
                </h1>
                <p className="text-xs sm:text-sm font-light text-white/70 leading-relaxed">
                  Every liability. Every commitment. One clear picture.
                </p>
              </div>

              {essentials.monthlyIncome === 0 && (
                <div className="mb-6 rounded-2xl border border-white/20 bg-white/[0.04] backdrop-blur-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                      60-Second Quick Start
                    </div>
                    <div className="text-sm font-medium text-white">
                      Enter your monthly take-home &amp; essentials to activate live radar signals
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="number"
                      min={0}
                      placeholder="Monthly Income (₹)"
                      aria-label="Monthly Income in Rupees"
                      onChange={(e) =>
                        updateEssentials({ monthlyIncome: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-40 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 tabular-nums focus:border-white/45 focus:outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Rent / Hostel (₹)"
                      aria-label="Monthly Rent or Hostel in Rupees"
                      value={essentials.rentOrHostel || ''}
                      onChange={(e) =>
                        updateEssentials({ rentOrHostel: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-36 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 tabular-nums focus:border-white/45 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => openTrap(1)}
                      className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      Add 1st Bill →
                    </button>
                  </div>
                </div>
              )}

              {/* 8 Knowa-cornered Frosted-Glass Tabs: 6 above fold (01–06), 2 peeking below (07–08) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-5">
                {renderTrapCard(1, 'md:col-span-2')}
                {renderTrapCard(2, 'md:col-span-2')}
                {renderTrapCard(3, 'md:col-span-2')}

                {renderTrapCard(4, 'md:col-span-2')}
                {renderTrapCard(5, 'md:col-span-2')}
                {renderTrapCard(6, 'md:col-span-2')}

                {renderTrapCard(7, 'md:col-start-2 md:col-span-2')}
                {renderTrapCard(8, 'md:col-start-4 md:col-span-2')}
              </div>
            </motion.section>
          ) : (
            /* In-Place Expanded Tab View */
            <motion.section
              key={`hub-inline-${activeTrap}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: 'transform, opacity' }}
              className="px-3 sm:px-8 py-4 sm:py-10 pb-24 md:pb-10"
            >
              <div className="knowa-frosted-panel relative z-10 mx-auto max-w-[1380px] p-4 sm:p-8 space-y-5 sm:space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-white/10 pb-4 sm:pb-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={closeTrap}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> <span className="hidden xs:inline">Back to 8 Tabs</span><span className="xs:hidden">Hub</span>
                    </button>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75 truncate">
                        Trap {activeMeta?.code} · {activeMeta?.badge}
                      </div>
                      <h2 className="font-display text-base sm:text-xl font-semibold text-white truncate">
                        {activeMeta?.counterModule}
                      </h2>
                    </div>
                  </div>

                  {/* Horizontal swipeable trap pills on mobile */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                    {([1, 2, 3, 4, 5, 6, 7, 8] as TrapId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => openTrap(id)}
                        className={`h-9 sm:h-8 min-w-[38px] sm:min-w-[32px] px-3 sm:px-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                          id === activeTrap
                            ? 'bg-white text-black'
                            : 'border border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35 hover:text-white'
                        }`}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>

                <TrapContent trapId={activeTrap} />
              </div>

              {/* Sticky Mobile Bottom Thumb Navigation */}
              <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-[#0a0b0f]/95 backdrop-blur-xl px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openTrap((activeTrap > 1 ? activeTrap - 1 : 8) as TrapId)}
                  className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-xs font-medium text-white active:scale-95 transition"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={closeTrap}
                  className="flex-1 rounded-xl bg-white py-2.5 text-xs font-semibold text-black active:scale-95 transition"
                >
                  All 8 Tabs
                </button>
                <button
                  type="button"
                  onClick={() => openTrap((activeTrap < 8 ? activeTrap + 1 : 1) as TrapId)}
                  className="flex-1 rounded-xl border border-white/15 bg-white/[0.05] py-2.5 text-xs font-medium text-white active:scale-95 transition"
                >
                  Next →
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Upcoming Features Section (GuardNet Benefits style) */}
        <GuardNetUpcoming />

        {/* Stark Minimal Footer */}
        <StarkMinimalFooter onGoHome={() => navigate('/')} />
      </main>
    </div>
  );
};
