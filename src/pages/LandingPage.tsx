import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Info, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { StarkMinimalFooter } from '../components/StarkMinimalFooter';
import { useRadar } from '../context/RadarContext';
import { TrapId } from '../types/radar';
import { computeMinimumDueImpact, formatINR, TRAPS_METADATA } from '../utils/finance';

const TrapContent = lazy(() =>
  import('../components/traps/TrapRenderer').then((m) => ({ default: m.TrapContent }))
);

const LANDING_TRAPS: TrapId[] = [4, 2, 3];
const EASE_MERIDIAL = [0.22, 1, 0.36, 1] as const;

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, cards } = useRadar();

  const [expandedTrap, setExpandedTrap] = useState<TrapId | null>(null);
  const [rbiHovered, setRbiHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const primaryAuthLabel = session.signedIn ? 'Open 8-Trap Hub' : 'Login / Signup';
  const handleAuthAction = () => navigate(session.signedIn ? '/app' : '/auth');

  const cardSample = cards[0];
  const minDueSample = computeMinimumDueImpact(
    cardSample?.totalBill ?? 0,
    cardSample?.minimumDue ?? 0,
    cardSample?.aprPercent ?? 42
  );

  const isExpanded = expandedTrap !== null;
  const activeMeta = expandedTrap
    ? TRAPS_METADATA.find((t) => t.id === expandedTrap)
    : null;

  return (
    <div className="min-h-screen w-full black-gray-gradient text-white flex flex-col">
      {/* Mobile-only top header */}
      <header className="md:hidden sticky top-0 z-40 border-b border-white/[0.08] bg-black/90 px-5 h-16 flex items-center justify-between">
        <BrandLogo
          size="sm"
          onClick={() => {
            setExpandedTrap(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        <button
          type="button"
          onClick={handleAuthAction}
          className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-black cursor-pointer"
        >
          {primaryAuthLabel}
        </button>
      </header>

      {/* Main GPU-Optimized In-Place Meridial Hero Section (zero width/height layout thrashing) */}
      <main className="relative flex-1">
        <section className="relative w-full min-h-[calc(100vh-4rem)] md:min-h-screen overflow-hidden">
          {/* LAYER 1: Initial 58/42 Split Hero (glides smoothly left/up on GPU when expanded) */}
          <motion.div
            initial={false}
            animate={
              isExpanded
                ? isMobile
                  ? { y: -56, opacity: 0 }
                  : { x: -84, opacity: 0 }
                : { x: 0, y: 0, opacity: 1 }
            }
            transition={{ duration: 0.65, ease: EASE_MERIDIAL }}
            style={{ willChange: 'transform, opacity' }}
            className={`${
              isExpanded ? 'absolute inset-0 pointer-events-none' : 'relative'
            } w-full min-h-[calc(100vh-4rem)] md:min-h-screen flex flex-col md:flex-row`}
          >
            {/* LEFT HALF (Desktop 58%) / TOP SECTION (Mobile) */}
            <div className="w-full md:w-[58%] black-gray-gradient px-6 sm:px-10 lg:px-14 pt-8 pb-10 md:py-8 flex flex-col justify-between">
              {/* Desktop Top Header Row inside Left Panel */}
              <div className="hidden md:flex items-center justify-between gap-4">
                <BrandLogo
                  size="md"
                  onClick={() => {
                    setExpandedTrap(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
                <button
                  type="button"
                  onClick={handleAuthAction}
                  className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black shadow-lg hover:bg-white/90 transition-colors cursor-pointer shrink-0"
                >
                  {primaryAuthLabel}
                </button>
              </div>

              {/* Center Editorial Content — Center-aligned & elevated scale */}
              <div className="my-auto py-8 md:py-10 max-w-2xl mx-auto w-full flex flex-col items-center text-center space-y-6">
                <h1 className="text-[clamp(2.25rem,4vw,4rem)] leading-[1.06]">
                  <span className="block font-display font-medium tracking-[-0.04em] bg-gradient-to-b from-white via-white to-[#8d9199] bg-clip-text text-transparent sm:whitespace-nowrap">
                    Know the true cost.
                  </span>
                  <span className="block font-serif-contrast italic font-normal tracking-[-0.01em] py-0.5 bg-gradient-to-b from-white via-white/95 to-[#9ca0a8] bg-clip-text text-transparent sm:whitespace-nowrap">
                    Skip the guesswork.
                  </span>
                  <span className="block font-display font-medium tracking-[-0.04em] bg-gradient-to-b from-white via-white to-[#8d9199] bg-clip-text text-transparent sm:whitespace-nowrap">
                    Own the decision.
                  </span>
                </h1>

                <p className="text-[15px] sm:text-[17px] font-light text-white/65 max-w-lg mx-auto leading-relaxed">
                  Rinocular gives you real-time visibility across every BNPL split, credit card
                  cycle, and hidden EMI — without bank passwords or email permissions.
                </p>
              </div>

              {/* Bottom Strip: Followed by RBI Guidelines Hover Panel */}
              <div
                className="relative mt-6 pt-5 border-t border-white/[0.08] max-w-xl mx-auto w-full"
                onMouseEnter={() => setRbiHovered(true)}
                onMouseLeave={() => setRbiHovered(false)}
              >
                <button
                  type="button"
                  onClick={() => setRbiHovered((v) => !v)}
                  className="w-full group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left hover:border-white/25 hover:bg-white/[0.05] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/50">
                      <ShieldCheck className="w-3.5 h-3.5 text-white/80" />
                      Followed by RBI Guidelines
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-white/75">
                      <span>RBI DLA Directory</span>
                      <span className="text-white/25">·</span>
                      <span>KFS APR Clarity</span>
                      <span className="text-white/25">·</span>
                      <span>Sachet &amp; 1930 Ready</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/45 group-hover:text-white/85 transition-colors shrink-0">
                    <Info className="w-3.5 h-3.5" /> Details
                  </span>
                </button>

                <AnimatePresence>
                  {rbiHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16 }}
                      className="pt-2 md:absolute md:left-0 md:right-0 md:bottom-full md:pb-2 z-30"
                    >
                      <div className="rounded-xl border border-white/15 bg-[#0c0c0f] p-4 sm:p-5 shadow-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-white/85 font-semibold">
                            RBI Digital Lending Compliance Brief
                          </span>
                          <span className="text-[10px] text-white/40">Zero-Permission V1</span>
                        </div>
                        <p className="text-xs text-white/70 leading-relaxed">
                          Aligned with Reserve Bank of India Digital Lending Guidelines: verifies
                          app entities against the RBI DLA whitelist, surfaces hidden Key Fact
                          Statement (KFS) interest + 18% GST fees, and links directly to RBI Sachet
                          and National Cyber Crime (1930) without accessing your contacts or SMS
                          inbox.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT HALF (Desktop 42%) / BOTTOM SECTION (Mobile): 4 (Larger) -> 2 -> 3 */}
            <div className="w-full md:w-[42%] silver-grain-surface px-5 sm:px-8 py-8 md:py-10 flex flex-col justify-between min-h-[540px] md:min-h-screen">
              <div className="hidden md:block h-4" aria-hidden="true" />

              <div className="relative z-10 space-y-3 my-auto max-w-[390px] w-full mx-auto">
                {/* Card 04 — Frosted Glass + Hover-Expand Overview */}
                <div
                  style={{ animationDelay: '120ms' }}
                  className="card-stagger-enter relative md:h-[152px] hover:z-30 focus-within:z-30"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTrap(4)}
                    className="knowa-frosted-card md:absolute md:inset-x-0 md:top-0 w-full md:min-h-[152px] text-left p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/65">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          04 · RBI Lender Whitelist Shield
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-white/70 group-hover:text-zinc-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                      </div>

                      <div className="relative z-10 mt-2.5 space-y-0.5">
                        <div className="font-display text-lg font-semibold tracking-tight text-white">
                          2-Second Loan App Safety Check
                        </div>
                        <div className="text-[11px] text-white/60">
                          Direct RBI DLA directory check before sharing PAN or Aadhaar
                        </div>
                      </div>

                      <div className="relative z-10 grid grid-rows-[1fr] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-visible:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                        <div className="overflow-hidden">
                          <p className="pt-2.5 mt-2.5 border-t border-white/[0.1] text-xs font-light text-white/85 leading-relaxed md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-visible:opacity-100 md:group-focus-visible:translate-y-0 transition-all duration-300 delay-75">
                            Verify any loan app against the official RBI Digital Lending Apps
                            directory in two seconds before sharing your personal data. Detect illegal
                            7-day scam apps, expose their true predatory APR, and unlock an instant
                            rescue checklist with 1930 Cyber Crime links.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2 text-[11px] text-white/75">
                      <span>Green / Red DLA Verdict</span>
                      <span className="text-white font-medium">1930 &amp; RBI Sachet →</span>
                    </div>
                  </button>
                </div>

                {/* Card 02 — Frosted Glass + Hover-Expand Overview */}
                <div
                  style={{ animationDelay: '175ms' }}
                  className="card-stagger-enter relative md:h-[144px] hover:z-30 focus-within:z-30"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTrap(2)}
                    className="knowa-frosted-card md:absolute md:inset-x-0 md:top-0 w-full md:min-h-[144px] text-left p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/65">
                        <span>02 · Minimum-Due Danger Meter</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-white/70 group-hover:text-zinc-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                      </div>
                      <div className="relative z-10 mt-2 flex items-baseline gap-3">
                        <div>
                          <div className="text-xl font-display font-semibold tabular-nums text-white">
                            36%–55%
                          </div>
                          <div className="text-[10px] text-white/60">yearly APR on unpaid balance</div>
                        </div>
                        <div className="text-white/30 text-lg font-light">/</div>
                        <div>
                          <div className="text-xl font-display font-semibold tabular-nums text-white/85">
                            ₹0
                          </div>
                          <div className="text-[10px] text-white/60">if paid in full</div>
                        </div>
                      </div>

                      <div className="relative z-10 grid grid-rows-[1fr] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-visible:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                        <div className="overflow-hidden">
                          <p className="pt-2.5 mt-2.5 border-t border-white/[0.1] text-xs font-light text-white/85 leading-relaxed md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-visible:opacity-100 md:group-focus-visible:translate-y-0 transition-all duration-300 delay-75">
                            Expose how paying only the tiny 5% minimum due cancels your interest-free
                            period and triggers 36%–55% yearly interest. Compare full payment,
                            realistic partial damage control, and minimum payment side-by-side so
                            you know exactly when to freeze your card.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between text-[11px]">
                      <span className="text-white/65">₹1,750 min on ₹35,000 cancels grace</span>
                      <span className="font-semibold tabular-nums text-rose-300">
                        +{formatINR(minDueSample.totalInterestPaid)}
                      </span>
                    </div>
                  </button>
                </div>

                {/* Card 03 — Frosted Glass + Hover-Expand Overview */}
                <div
                  style={{ animationDelay: '230ms' }}
                  className="card-stagger-enter relative md:h-[164px] hover:z-30 focus-within:z-30"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTrap(3)}
                    className="knowa-frosted-card md:absolute md:inset-x-0 md:top-0 w-full md:min-h-[164px] text-left p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/65">
                        <span>03 · True-Cost &amp; EMI X-Ray</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-white/70 group-hover:text-zinc-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                      </div>
                      <div className="relative z-10 mt-1.5 flex items-baseline justify-between gap-2">
                        <div className="text-xl font-display font-semibold tabular-nums text-white">
                          ₹60,000
                        </div>
                        <span className="text-[11px] text-white/55">6m vs. 24m laptop check</span>
                      </div>
                      <svg viewBox="0 0 260 30" className="relative z-10 w-full h-7 mt-1 overflow-visible" aria-hidden="true">
                        <path
                          d="M0 25 C 35 23, 58 17, 92 19 C 126 21, 148 11, 182 13 C 212 15, 232 5, 260 4"
                          fill="none"
                          stroke="rgba(255,255,255,0.65)"
                          strokeWidth="1.5"
                        />
                      </svg>

                      <div className="relative z-10 grid grid-rows-[1fr] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-visible:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                        <div className="overflow-hidden">
                          <p className="pt-2.5 mt-2 border-t border-white/[0.1] text-xs font-light text-white/85 leading-relaxed md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-visible:opacity-100 md:group-focus-visible:translate-y-0 transition-all duration-300 delay-75">
                            Unmask fake &quot;0% No-Cost&quot; and long-tenure EMIs in 3 seconds
                            before you click buy. Reveal hidden GST, processing fees, lost cash
                            discounts, and how many hours of your life you have to work to pay for
                            the item.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/60">
                      <span>Lost discount, fees, GST &amp; work hours</span>
                      <span className="text-white/90 font-medium">What-If Test →</span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="relative z-10 mt-6 text-center space-y-0.5">
                <div className="text-sm font-medium text-white">Real-time trap detection</div>
                <div className="text-xs text-white/65">
                  Every card, every EMI, one clear signal
                </div>
              </div>
            </div>
          </motion.div>

          {/* LAYER 2: Expanded In-Place Silver-Grain Stage (exact symmetric reverse on Back) */}
          <AnimatePresence>
            {isExpanded && expandedTrap !== null && (
              <motion.div
                key="expanded-silver-stage"
                initial={
                  isMobile
                    ? { clipPath: 'inset(48% 0% 0% 0%)', opacity: 0.75 }
                    : { clipPath: 'inset(0% 0% 0% 58%)', opacity: 0.75 }
                }
                animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                exit={
                  isMobile
                    ? { clipPath: 'inset(48% 0% 0% 0%)', opacity: 0.75 }
                    : { clipPath: 'inset(0% 0% 0% 58%)', opacity: 0.75 }
                }
                transition={{ duration: 0.72, ease: EASE_MERIDIAL }}
                style={{ willChange: 'clip-path, opacity' }}
                className={`${
                  isExpanded ? 'relative' : 'absolute top-0 inset-x-0 pointer-events-none'
                } z-20 w-full min-h-screen silver-grain-surface px-4 sm:px-8 lg:px-12 py-6 sm:py-8 flex flex-col justify-between`}
              >
                <div className="relative z-10 flex-1 flex flex-col justify-between max-w-[1380px] w-full mx-auto">
                  <div className="hidden md:flex items-center justify-between mb-6">
                    <BrandLogo
                      size="md"
                      onClick={() => {
                        setExpandedTrap(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAuthAction}
                      className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      {primaryAuthLabel}
                    </button>
                  </div>

                  {/* Expanded Dark Glass Card sliding smoothly in & reversing smoothly out */}
                  <motion.div
                    initial={isMobile ? { y: 40, opacity: 0 } : { x: 72, opacity: 0 }}
                    animate={{
                      x: 0,
                      y: 0,
                      opacity: 1,
                      transition: { duration: 0.58, delay: 0.08, ease: EASE_MERIDIAL },
                    }}
                    exit={
                      isMobile
                        ? { y: 40, opacity: 0, transition: { duration: 0.45, ease: EASE_MERIDIAL } }
                        : { x: 72, opacity: 0, transition: { duration: 0.45, ease: EASE_MERIDIAL } }
                    }
                    style={{ willChange: 'transform, opacity' }}
                    className="knowa-frosted-panel p-5 sm:p-8 space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedTrap(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" /> Back
                        </button>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
                            Module {activeMeta?.code} · {activeMeta?.badge}
                          </div>
                          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                            {activeMeta?.counterModule}
                          </h2>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {LANDING_TRAPS.map((id) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setExpandedTrap(id)}
                            className={`h-8 min-w-[34px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                              id === expandedTrap
                                ? 'bg-white text-black'
                                : 'border border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35 hover:text-white'
                            }`}
                          >
                            0{id}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Suspense
                      fallback={
                        <div className="py-12 text-center text-xs uppercase tracking-[0.2em] text-white/50">
                          Loading module...
                        </div>
                      }
                    >
                      <TrapContent trapId={expandedTrap} />
                    </Suspense>
                  </motion.div>

                  <p className="text-center text-sm sm:text-base font-light text-white/85 mt-6">
                    Every EMI, every card, one clear signal
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Stark Minimal Footer (Upcoming Features now lives strictly post-signup on /app) */}
        <StarkMinimalFooter
          onGoHome={() => {
            setExpandedTrap(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </main>
    </div>
  );
};
