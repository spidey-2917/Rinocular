import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Flame,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useRadar } from '../../context/useRadar';
import { FieldLabel, InfoHint } from '../InfoHint';
import { checkLenderWhitelist, RBI_LENDERS } from '../../data/rbiLenders';
import { BnplProvider, SpendingBucket } from '../../types/radar';
import {
  buildCollisionTimeline,
  computeDaysUntilDate,
  computeMinimumDueImpact,
  computeTrueCostXRay,
  formatDurationMonthsAndDays,
  formatINR,
  formatOrdinalDay,
  parseSmsBillText,
} from '../../utils/finance';

const QUICK_APP_TEMPLATES: {
  provider: BnplProvider;
  defaultTitle: string;
  defaultMonthly: number;
  defaultMonths: number;
  defaultDueDay: number;
  apr: number;
}[] = [
  { provider: 'Simpl', defaultTitle: 'Simpl (Zomato / Quick)', defaultMonthly: 3200, defaultMonths: 4, defaultDueDay: 5, apr: 24 },
  { provider: 'LazyPay', defaultTitle: 'LazyPay Bill', defaultMonthly: 2400, defaultMonths: 2, defaultDueDay: 12, apr: 26 },
  { provider: 'Amazon Pay Later', defaultTitle: 'Amazon Pay Later EMI', defaultMonthly: 4500, defaultMonths: 3, defaultDueDay: 10, apr: 18 },
  { provider: 'Flipkart Pay Later', defaultTitle: 'Flipkart Pay Later', defaultMonthly: 2700, defaultMonths: 3, defaultDueDay: 15, apr: 20 },
];

/* ============================================================================
 * 1. BNPL & App Loans — Unified Debt Inbox & Future Collision Radar
 * ============================================================================ */
export const Trap1CollisionRadar: React.FC = () => {
  const { essentials, loans, cards, ious, updateEssentials, addLoan, deleteLoan, whatIfOverlay, setWhatIfOverlay } =
    useRadar();

  const [safeLimitPct, setSafeLimitPct] = useState(25);
  const [provider, setProvider] = useState<string>('Simpl (Zomato/Dunzo)');
  const [billingCycle, setBillingCycle] = useState<'15-Day BNPL' | 'Monthly EMI'>('15-Day BNPL');
  const [totalBalance, setTotalBalance] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [aprRate, setAprRate] = useState('');
  const [dueDay, setDueDay] = useState('');
  const [remainingMonths, setRemainingMonths] = useState('');
  const [lateFee, setLateFee] = useState('');
  const [bucket, setBucket] = useState<SpendingBucket>('Lifestyle');
  const [smsText, setSmsText] = useState('');
  const [smsNotice, setSmsNotice] = useState('');

  const safeLimitAmount = Math.round((essentials.monthlyIncome * safeLimitPct) / 100);

  const timeline = useMemo(
    () =>
      buildCollisionTimeline(
        essentials,
        loans,
        cards,
        ious,
        whatIfOverlay.active ? whatIfOverlay.monthly : 0,
        whatIfOverlay.active ? whatIfOverlay.months : 0
      ),
    [essentials, loans, cards, ious, whatIfOverlay]
  );

  const activeLoans = loans.filter((l) => !l.killed);
  const totalActiveBnplDebt = activeLoans.reduce(
    (s, l) => s + l.monthlyAmount * l.remainingMonths,
    0
  );
  const nextMonthDue = activeLoans.reduce((s, l) => s + l.monthlyAmount, 0);
  const exceedsSafeBy = nextMonthDue - safeLimitAmount;

  // Weekly cash-flow cluster (bills due between 1st–5th)
  const week1Bills = activeLoans.filter((l) => l.dueDay >= 1 && l.dueDay <= 5);
  const week1Total = week1Bills.reduce((s, l) => s + l.monthlyAmount, 0);

  const chartData = timeline.slice(0, 6).map((pt) => ({
    ...pt,
    barStatus:
      pt.totalWithWhatIf > safeLimitAmount
        ? 'Collision'
        : pt.totalWithWhatIf >= safeLimitAmount * 0.8
        ? 'Caution'
        : 'Safe',
  }));
  const peakMonth = chartData.reduce(
    (max, p) => (p.totalWithWhatIf > max.totalWithWhatIf ? p : max),
    chartData[0]
  );

  const handleSmsParse = () => {
    const parsed = parseSmsBillText(smsText);
    if (!parsed) {
      setSmsNotice('Paste any BNPL/EMI SMS first (e.g. "Simpl bill of Rs. 3,200 due on 5th").');
      return;
    }
    setProvider(parsed.provider);
    setMonthlyAmount(String(parsed.amount));
    setDueDay(String(parsed.dueDay));
    setSmsNotice(`Extracted ${parsed.provider} · ${formatINR(parsed.amount)} · Due ${formatOrdinalDay(parsed.dueDay)}`);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(100, Number(monthlyAmount) || 0);
    const totalBal = Number(totalBalance) || 0;
    const mos = Math.max(
      1,
      Number(remainingMonths) || (totalBal > 0 ? Math.ceil(totalBal / amt) : 1)
    );
    const day = Math.min(28, Math.max(1, Number(dueDay) || 5));
    addLoan({
      provider: provider.trim() || 'BNPL App',
      title: `${billingCycle} · Late fee ${formatINR(Number(lateFee) || 0)}`,
      monthlyAmount: amt,
      remainingMonths: mos,
      dueDay: day,
      interestRateApr: Math.max(0, Number(aprRate) || 24),
      bucket,
      billingCycle,
    });
    setSmsText('');
    setSmsNotice('');
  };

  return (
    <div className="space-y-6">
      {/* Top 4-metric strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="frosted-inner-box p-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/50">Monthly Take-Home</div>
          <div className="mt-1 text-xl font-display font-semibold tabular-nums text-white">
            {formatINR(essentials.monthlyIncome)}
          </div>
        </div>
        <div className="frosted-inner-box p-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/50">
            Safe Debt Limit ({safeLimitPct}%)
          </div>
          <div className="mt-1 text-xl font-display font-semibold tabular-nums text-white">
            {formatINR(safeLimitAmount)}/mo
          </div>
        </div>
        <div className="frosted-inner-box p-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/50">Total Active BNPL Debt</div>
          <div className="mt-1 text-xl font-display font-semibold tabular-nums text-white">
            {formatINR(totalActiveBnplDebt)}
          </div>
        </div>
        <div className="frosted-inner-box p-4">
          <div className="text-[11px] uppercase tracking-[0.14em] text-white/50">Next Month Due</div>
          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            <span className="text-xl font-display font-semibold tabular-nums text-white">
              {formatINR(nextMonthDue)}
            </span>
            {exceedsSafeBy > 0 && (
              <span className="text-[11px] font-semibold text-rose-300">
                (Exceeds by {formatINR(exceedsSafeBy)})
              </span>
            )}
          </div>
        </div>
      </div>

      {whatIfOverlay.active && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
          <span>
            <strong>What-If Overlay Active:</strong> Testing {whatIfOverlay.label} (
            {formatINR(whatIfOverlay.monthly)}/mo for {whatIfOverlay.months}m)
          </span>
          <button
            type="button"
            onClick={() => setWhatIfOverlay({ active: false, monthly: 0, months: 0, label: '' })}
            className="rounded-full bg-white/10 px-3 py-1 text-white hover:bg-white/20 cursor-pointer"
          >
            Clear Overlay
          </button>
        </div>
      )}

      {/* Left Form + Right Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add New BNPL / App Loan */}
        <form onSubmit={handleAdd} className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-medium text-white">Add New BNPL / App Loan</h3>

          {/* 1-Tap Indian Templates + SMS Parser */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_APP_TEMPLATES.map((tpl) => (
              <button
                key={tpl.provider}
                type="button"
                onClick={() => {
                  setProvider(tpl.provider);
                  setMonthlyAmount(String(tpl.defaultMonthly));
                  setRemainingMonths(String(tpl.defaultMonths));
                  setTotalBalance(String(tpl.defaultMonthly * tpl.defaultMonths));
                  setDueDay(String(tpl.defaultDueDay));
                  setAprRate(String(tpl.apr));
                }}
                className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  provider.includes(tpl.provider)
                    ? 'bg-white text-black border-white'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35'
                }`}
              >
                {tpl.provider}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel
                label="Monthly Income (₹)"
                hint="How much money actually comes into your bank account every month."
              />
              <input
                type="number"
                min={0}
                placeholder="0"
                value={essentials.monthlyIncome || ''}
                onChange={(e) =>
                  updateEssentials({ monthlyIncome: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Safe Debt Limit (%)"
                hint="The maximum part of your monthly money you are comfortable spending on bills and loans."
              />
              <input
                type="number"
                min={5}
                max={60}
                value={safeLimitPct}
                onChange={(e) => setSafeLimitPct(Math.max(5, Math.min(60, Number(e.target.value) || 25)))}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <FieldLabel
              label="App / Lender Name"
              hint="The name of the app you owe money to, like Simpl, LazyPay, or Amazon Pay Later."
            />
            <input
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
            />
          </div>

          {/* Billing Cycle Toggle */}
          <div>
            <FieldLabel
              label="Billing Cycle"
              hint="Whether the app asks you to pay every 15 days or once a month."
            />
            <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
              {(['15-Day BNPL', 'Monthly EMI'] as const).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBillingCycle(cycle)}
                  className={`rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    billingCycle === cycle ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel
                label="Total Remaining (₹)"
                hint="The total amount of money you still owe that app overall."
              />
              <input
                type="number"
                value={totalBalance}
                onChange={(e) => setTotalBalance(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Bill / EMI Amount (₹)"
                hint="The exact amount you have to pay on the next due date."
              />
              <input
                type="number"
                value={monthlyAmount}
                onChange={(e) => setMonthlyAmount(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="APR (% p.a.)"
                hint="The extra percentage the app charges you if you pay late or carry the bill forward."
              />
              <input
                type="number"
                value={aprRate}
                onChange={(e) => setAprRate(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Due Day (1–28)"
                hint="The last day to pay this bill before it becomes late."
              />
              <input
                type="number"
                min={1}
                max={28}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Remaining Installments"
                hint="How many more payments are left until this bill is completely over."
              />
              <input
                type="number"
                min={1}
                placeholder="1"
                value={remainingMonths}
                onChange={(e) => setRemainingMonths(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Late Fee Penalty (₹)"
                hint="The extra fine the app charges if you miss the due date."
              />
              <input
                type="number"
                value={lateFee}
                onChange={(e) => setLateFee(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={bucket}
              onChange={(e) => setBucket(e.target.value as SpendingBucket)}
              className="rounded-xl border border-white/15 bg-[#121319] px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="Lifestyle">Lifestyle</option>
              <option value="Career & Skill">Career &amp; Skill</option>
              <option value="Survival">Survival</option>
            </select>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add to Debt Radar
            </button>
          </div>

          {/* Optional SMS Paste Parser */}
          <div className="pt-3 border-t border-white/10 space-y-1.5">
            <label className="text-[11px] text-white/60 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Quick-Parse BNPL SMS
            </label>
            <div className="flex gap-2">
              <input
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder='e.g. "Simpl bill Rs. 3,200 due 5th"'
                className="flex-1 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSmsParse}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20 cursor-pointer"
              >
                Parse
              </button>
            </div>
            {smsNotice && <p className="text-[11px] text-emerald-300">{smsNotice}</p>}
          </div>
        </form>

        {/* Right: 6-Month Collision Radar + Weekly Cluster Alert + Unified Inbox Table */}
        <div className="lg:col-span-7 space-y-5">
          {/* 6-Month Traffic-Light Projection */}
          <div className="frosted-inner-box p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-medium text-white">
                  Future Collision Radar (6-Month Traffic-Light Projection)
                </h3>
                <p className="text-xs text-white/55">
                  Projected monthly EMIs vs. {formatINR(safeLimitAmount)} safe threshold
                </p>
              </div>
              {peakMonth && peakMonth.totalWithWhatIf > safeLimitAmount && (
                <span className="rounded-full bg-rose-500/20 border border-rose-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-rose-200">
                  COLLISION ALERT · {peakMonth.monthLabel}
                </span>
              )}
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="monthLabel" stroke="rgba(255,255,255,0.5)" fontSize={11} />
                  <YAxis
                    stroke="rgba(255,255,255,0.5)"
                    fontSize={11}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <ReferenceLine
                    y={safeLimitAmount}
                    stroke="rgba(255,255,255,0.45)"
                    strokeDasharray="4 4"
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    contentStyle={{
                      backgroundColor: '#0c0e14',
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                    formatter={(value, name) => [
                      formatINR(Number(value ?? 0)),
                      name === 'whatIfExtra' ? 'What-If EMI' : 'Scheduled Bills',
                    ]}
                  />
                  <Bar dataKey="baseBills" stackId="a" radius={[5, 5, 0, 0]}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.monthLabel}
                        fill={
                          entry.barStatus === 'Collision'
                            ? '#f43f5e'
                            : entry.barStatus === 'Caution'
                            ? '#f59e0b'
                            : '#10b981'
                        }
                      />
                    ))}
                  </Bar>
                  {whatIfOverlay.active && (
                    <Bar dataKey="whatIfExtra" stackId="a" fill="#e5e7eb" radius={[5, 5, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>

            {peakMonth && peakMonth.totalWithWhatIf > safeLimitAmount && (
              <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  Collision Warning: In {peakMonth.monthLabel}, overlapping bills hit{' '}
                  <strong>{formatINR(peakMonth.totalWithWhatIf)}</strong> (
                  {Math.round((peakMonth.totalWithWhatIf / Math.max(1, essentials.monthlyIncome)) * 100)}
                  % of income).
                </span>
              </div>
            )}
          </div>

          {/* Weekly Cash-Flow Collision Alert */}
          {week1Bills.length > 0 && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.08] backdrop-blur-md p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                Weekly Cash-Flow Collision Alert — {week1Bills.length} bills hit between 1st–5th totaling{' '}
                {formatINR(week1Total)}
              </div>
              <div className="flex flex-wrap gap-2">
                {week1Bills.map((b) => (
                  <span
                    key={b.id}
                    className="rounded-lg border border-amber-300/25 bg-black/30 px-2.5 py-1 text-[11px] text-amber-100"
                  >
                    {b.provider}: {formatINR(b.monthlyAmount)} (Due {formatOrdinalDay(b.dueDay)})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Unified Debt Inbox Table */}
          <div className="frosted-inner-box p-5 sm:p-6">
            <h4 className="font-display text-base font-medium text-white mb-3">
              Unified Debt Inbox ({loans.length})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-white/50">
                    <th className="py-2 pr-3 font-medium">App / Lender</th>
                    <th className="py-2 px-3 font-medium">Due Day</th>
                    <th className="py-2 px-3 font-medium">Amount Due</th>
                    <th className="py-2 px-3 font-medium">Remaining</th>
                    <th className="py-2 pl-3 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {loans.map((loan) => (
                    <tr key={loan.id} className={loan.killed ? 'opacity-50' : ''}>
                      <td className="py-3 pr-3 font-medium text-white">
                        {loan.provider}
                        <span className="block text-[10px] text-white/45 font-normal">
                          {loan.bucket}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-white/75">{formatOrdinalDay(loan.dueDay)}</td>
                      <td className="py-3 px-3 tabular-nums text-white font-semibold">
                        {formatINR(loan.monthlyAmount)}
                      </td>
                      <td className="py-3 px-3 tabular-nums text-white/75">
                        {formatINR(loan.monthlyAmount * loan.remainingMonths)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] text-white/85">
                            {loan.killed ? 'Cleared' : `${loan.remainingMonths} left`}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteLoan(loan.id)}
                            aria-label="Remove entry"
                            className="p-1 text-white/40 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Credit Card Minimum Due — 3-Way Outcome Comparison + Freeze Card Alert
 * ============================================================================ */
export const Trap2MinimumDue: React.FC = () => {
  const { cards, upsertCard, addCard } = useRadar();
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const activeCard = cards.find((c) => c.id === selectedCardId) ?? cards[0];

  return (
    <Trap2MinimumDueInner
      key={activeCard?.id ?? 'empty-card'}
      cards={cards}
      activeCard={activeCard}
      onSelectCard={setSelectedCardId}
      upsertCard={upsertCard}
      addCard={addCard}
    />
  );
};

const Trap2MinimumDueInner: React.FC<{
  cards: ReturnType<typeof useRadar>['cards'];
  activeCard: ReturnType<typeof useRadar>['cards'][number] | undefined;
  onSelectCard: (id: string) => void;
  upsertCard: ReturnType<typeof useRadar>['upsertCard'];
  addCard: ReturnType<typeof useRadar>['addCard'];
}> = ({ cards, activeCard, onSelectCard, upsertCard, addCard }) => {
  const [cardName, setCardName] = useState(activeCard?.cardName ?? '');
  const [totalBill, setTotalBill] = useState(activeCard?.totalBill ? String(activeCard.totalBill) : '');
  const [minimumDue, setMinimumDue] = useState(activeCard?.minimumDue ? String(activeCard.minimumDue) : '');
  const [maxPayToday, setMaxPayToday] = useState('');
  const [apr, setApr] = useState(activeCard?.aprPercent ? String(activeCard.aprPercent) : '42');
  const [dueDate, setDueDate] = useState(activeCard?.dueDate ?? '');
  const [newSwipes, setNewSwipes] = useState('');
  const [lateFee, setLateFee] = useState('');
  const [frozen, setFrozen] = useState(Boolean(activeCard?.frozen));
  const daysUntilDue = useMemo(() => computeDaysUntilDate(dueDate), [dueDate]);

  const billNum = Math.max(0, Number(totalBill) || 0);
  const minNum = Math.min(billNum, Math.max(0, Number(minimumDue) || 0));
  const partialNum = Math.min(billNum, Math.max(minNum, Number(maxPayToday) || 0));
  const aprNum = Math.min(60, Math.max(12, Number(apr) || 42));

  const impact = useMemo(
    () => computeMinimumDueImpact(billNum, minNum, aprNum, partialNum),
    [billNum, minNum, aprNum, partialNum]
  );

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const baseCard = activeCard ?? {
      id: `card-${Date.now()}`,
      cardName: 'Primary Credit Card',
      totalBill: 0,
      minimumDue: 0,
      dueDate: '',
      creditLimit: Math.max(50000, billNum * 2),
      currentSpend: billNum,
      statementDay: 15,
      aprPercent: aprNum,
      frozen: false,
    };
    upsertCard({
      ...baseCard,
      cardName: cardName.trim() || 'Primary Credit Card',
      totalBill: billNum,
      minimumDue: minNum,
      dueDate,
      aprPercent: aprNum,
      frozen,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Calculator Form */}
      <form onSubmit={handleAnalyze} className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-white">
            Credit Card Minimum Due Calculator
          </h3>
          <button
            type="button"
            onClick={() => {
              addCard({
                cardName: `Card ${cards.length + 1}`,
                totalBill: 0,
                minimumDue: 0,
                dueDate: '',
                creditLimit: 50000,
                currentSpend: 0,
                statementDay: 15,
                aprPercent: 42,
              });
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/85 hover:bg-white hover:text-black transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Card
          </button>
        </div>

        {cards.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {cards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCard(c.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  activeCard?.id === c.id
                    ? 'bg-white text-black border-white'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35'
                }`}
              >
                {c.cardName || 'Card'}
              </button>
            ))}
          </div>
        )}

        <div>
          <FieldLabel
            label="Credit Card / Bank Name"
            hint="The name of the credit card you are checking."
          />
          <input
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
          />
        </div>

        <div>
          <FieldLabel
            label="Total Statement Bill (₹)"
            hint="The full amount you spent on this card last month."
          />
          <input
            type="number"
            value={totalBill}
            onChange={(e) => setTotalBill(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel
              label="Minimum Amount Due (₹)"
              hint="The tiny amount the bank says you can pay now to avoid a late fine."
            />
            <input
              type="number"
              value={minimumDue}
              onChange={(e) => setMinimumDue(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Max You Can Pay Today (₹)"
              hint="The most money you can actually afford to pay toward this bill right now."
            />
            <input
              type="number"
              value={maxPayToday}
              onChange={(e) => setMaxPayToday(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Annual APR (% · 36–55%)"
              hint="The heavy extra percentage the bank charges if you don't pay the full bill."
            />
            <input
              type="number"
              value={apr}
              onChange={(e) => setApr(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Due Date"
              hint="The day your bill was made and the last day you have to pay it."
            />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Expected New Swipes (₹)"
              hint="How much more shopping you plan to do on this same card next month."
            />
            <input
              type="number"
              value={newSwipes}
              onChange={(e) => setNewSwipes(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Late Fee (₹)"
              hint="The fine the bank charges if you miss the due date completely."
            />
            <input
              type="number"
              value={lateFee}
              onChange={(e) => setLateFee(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
        >
          Analyze Trap &amp; Damage Control →
        </button>
      </form>

      {/* Right: 3-Way Outcome Comparison + Freeze Card Box */}
      <div className="lg:col-span-7 space-y-3.5">
        <div>
          <h3 className="font-display text-lg font-medium text-white">3-Way Outcome Comparison</h3>
          <p className="text-xs text-white/55">
            What happens to your balance and grace period based on your payment choice
          </p>
        </div>

        {/* 1. Pay Full */}
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] backdrop-blur-md p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold text-emerald-200">
              Pay Full {formatINR(billNum)}: ₹0 Interest
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Total Cost: <strong>{formatINR(billNum)}</strong> · Extra Interest: <strong>₹0</strong> ·
            Interest Saved: <strong>{formatINR(impact.totalInterestPaid)}</strong> · Time to Clear:{' '}
            <strong>1 Month</strong> · Grace Period: <strong>RETAINED</strong> (0% interest on new{' '}
            {formatINR(Number(newSwipes) || 0)} swipes).
          </p>
        </div>

        {/* 2. Pay Max Partial (Damage Control) */}
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.08] backdrop-blur-md p-4 sm:p-5 space-y-1.5">
          <div className="font-display text-base font-semibold text-amber-200">
            Pay Max {formatINR(partialNum)} (Damage Control): Saves{' '}
            {formatINR(impact.partialInterestSaved)} vs Minimum
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Amount Paid: <strong>{formatINR(partialNum)}</strong> · Remaining Balance:{' '}
            <strong>{formatINR(impact.partialRemaining)}</strong> · Extra Interest:{' '}
            <strong>{formatINR(impact.partialExtraInterest)}</strong> · Time to Clear:{' '}
            <strong>{formatDurationMonthsAndDays(impact.partialMonths)}</strong>
            {daysUntilDue !== null && (
              <>
                {' '}· Due in:{' '}
                <strong>
                  {daysUntilDue < 0
                    ? `${Math.abs(daysUntilDue)} days overdue`
                    : daysUntilDue === 0
                    ? 'Today'
                    : `${daysUntilDue} ${daysUntilDue === 1 ? 'day' : 'days'}`}
                </strong>
              </>
            )}{' '}
            · Status: Partial damage control.
          </p>
        </div>

        {/* 3. Pay Minimum */}
        <div className="rounded-2xl border border-rose-400/35 bg-rose-500/[0.1] backdrop-blur-md p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-semibold text-rose-200">
              Pay Minimum {formatINR(minNum)}: +{formatINR(impact.interestOnly)} Interest + 18% GST (
              {formatDurationMonthsAndDays(impact.monthsToClear)})
            </span>
            <Flame className="w-4 h-4 text-rose-300" />
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Total Paid Over Time: <strong>{formatINR(impact.totalPaidWithMinimums)}</strong> ·
            Extra Interest: <strong>{formatINR(impact.interestOnly)}</strong> · 18% GST:{' '}
            <strong>+{formatINR(impact.gstOnInterest)}</strong> · All new swipes accrue instant
            daily interest (plus {formatINR(Number(lateFee) || 0)} fee if missed).
          </p>
        </div>

        {/* 4. FREEZE CARD Advisory */}
        <div className="frosted-inner-box p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-sm sm:text-base font-semibold text-white">
              FREEZE CARD: Grace Period Cancelled Until 2 Full Cycles Paid
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !frozen;
                setFrozen(next);
                const baseCard = activeCard ?? {
                  id: `card-${Date.now()}`,
                  cardName: cardName.trim() || 'Primary Credit Card',
                  totalBill: billNum,
                  minimumDue: minNum,
                  dueDate,
                  creditLimit: Math.max(50000, billNum * 2),
                  currentSpend: billNum,
                  statementDay: 15,
                  aprPercent: aprNum,
                };
                upsertCard({ ...baseCard, frozen: next });
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                frozen
                  ? 'bg-sky-400 text-black'
                  : 'border border-white/25 bg-white/10 text-white hover:bg-white hover:text-black'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
              {frozen ? 'Card Freeze Active' : 'Freeze Card'}
            </button>
          </div>
          <p className="text-xs text-white/75 leading-relaxed">
            Paying less than full statement balance immediately cancels your 45-day interest-free
            grace period. Every new swipe is charged {aprNum}% APR from day one until cleared in
            full. Recommendation: Pay {formatINR(partialNum)} today and freeze new swipes.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. True-Cost EMI X-Ray — Simulator + 6m vs 24m Bar + Hours of Work + Verdict
 * ============================================================================ */
export const Trap3TrueCostXRay: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { essentials, loans, whatIfOverlay, setWhatIfOverlay } = useRadar();

  const [emiType, setEmiType] = useState<'No-Cost EMI' | 'Standard EMI'>('No-Cost EMI');
  const [itemName, setItemName] = useState('');
  const [price, setPrice] = useState('');
  const [lostDiscount, setLostDiscount] = useState('');
  const [tenureYears, setTenureYears] = useState('1');
  const [tenureMonths, setTenureMonths] = useState('0');
  const months = Math.max(1, (Number(tenureYears) || 0) * 12 + (Number(tenureMonths) || 0));
  const [hiddenApr, setHiddenApr] = useState('15');
  const [processingFee, setProcessingFee] = useState('');
  const [salaryOverride, setSalaryOverride] = useState<string | null>(null);
  const [workHoursOverride, setWorkHoursOverride] = useState<string | null>(null);
  const salary = salaryOverride ?? (essentials.monthlyIncome ? String(essentials.monthlyIncome) : '');
  const workHours = workHoursOverride ?? String(essentials.monthlyHoursWorked || 160);
  const existingEmisDefault = loans
    .filter((l) => !l.killed)
    .reduce((s, l) => s + l.monthlyAmount, 0);
  const [existingEmis, setExistingEmis] = useState(existingEmisDefault ? String(existingEmisDefault) : '');

  const priceNum = Math.max(0, Number(price) || 0);
  const aprNum = Math.max(0, Number(hiddenApr) || 15);
  const feeNum = Math.max(0, Number(processingFee) || 0);
  const discNum = emiType === 'No-Cost EMI' ? Math.max(0, Number(lostDiscount) || 0) : 0;
  const salNum = Math.max(0, Number(salary) || 0);
  const hrsNum = Math.max(1, Number(workHours) || 160);
  const existNum = Math.max(0, Number(existingEmis) || 0);

  const calc = useMemo(
    () => computeTrueCostXRay(priceNum, months, feeNum, discNum, aprNum, salNum, hrsNum, emiType),
    [priceNum, months, feeNum, discNum, aprNum, salNum, hrsNum, emiType]
  );

  const hourlyWage = salNum > 0 ? Math.round(salNum / hrsNum) : 0;
  const combinedEmis = existNum + calc.effectiveMonthlyOutflow;
  const incomeSharePct = salNum > 0 ? +((combinedEmis / salNum) * 100).toFixed(1) : 0;
  const overheadPct = priceNum > 0 ? +((calc.extraRupeesPaid / priceNum) * 100).toFixed(1) : 0;
  const diff24vs6 = Math.max(0, calc.compare24m.totalCost - calc.compare6m.totalCost);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: True-Cost EMI X-Ray Simulator */}
      <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-lg font-medium text-white">
          True-Cost EMI X-Ray Simulator
        </h3>

        <div>
          <FieldLabel
            label="EMI Type Toggle"
            hint='Whether the store calls it a "No-Cost EMI" or a normal EMI with interest.'
          />
          <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
            {(['No-Cost EMI', 'Standard EMI'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEmiType(t)}
                className={`rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  emiType === t ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <FieldLabel
              label="Item Name"
              hint="What you are buying and its normal price if you paid all at once today."
            />
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Cash Price (₹)"
              hint="What you are buying and its normal price if you paid all at once today."
            />
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Lost Bank Discount (₹)"
              hint="Any instant cash discount you lose just because you chose EMI."
            />
            <input
              type="number"
              value={lostDiscount}
              onChange={(e) => setLostDiscount(e.target.value)}
              disabled={emiType === 'Standard EMI'}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums disabled:opacity-45 focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <FieldLabel
            label={`EMI Tenure (Years & Months — Total: ${months} mo)`}
            hint="Enter how many years and months you are splitting the payment into."
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-white/50 mb-1">Years</label>
              <input
                type="number"
                min={0}
                max={30}
                value={tenureYears}
                onChange={(e) => setTenureYears(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/50 mb-1">Months</label>
              <input
                type="number"
                min={0}
                max={11}
                value={tenureMonths}
                onChange={(e) => setTenureMonths(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel
              label="Bank EMI Rate (% p.a. — Auto 15%)"
              hint="You don't need to know this! Indian banks use ~13%–16% p.a. behind 'No-Cost' EMIs to compute the 18% GST you pay. Pick a preset or leave at 15%."
            />
            <div className="flex gap-1.5 mb-1.5">
              {[
                { label: '13% Low', val: '13' },
                { label: '15% Avg', val: '15' },
                { label: '18% High', val: '18' },
              ].map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setHiddenApr(p.val)}
                  className={`flex-1 rounded-lg border py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                    hiddenApr === p.val
                      ? 'border-white bg-white text-black'
                      : 'border-white/15 bg-white/[0.04] text-white/70 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={hiddenApr}
              onChange={(e) => setHiddenApr(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Processing Fee (₹)"
              hint="The one-time extra fee and tax the bank adds just for setting up the EMI."
            />
            <input
              type="number"
              value={processingFee}
              onChange={(e) => setProcessingFee(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Monthly Salary (₹)"
              hint="How much you earn in a month and how many hours you work for it."
            />
            <input
              type="number"
              value={salary}
              onChange={(e) => setSalaryOverride(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Work Hours / Mo"
              hint="How much you earn in a month and how many hours you work for it."
            />
            <input
              type="number"
              value={workHours}
              onChange={(e) => setWorkHoursOverride(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <FieldLabel
            label="Existing Monthly EMIs (₹)"
            hint="The total money you are already paying every month for other EMIs."
          />
          <input
            type="number"
            value={existingEmis}
            onChange={(e) => setExistingEmis(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:border-white/40 focus:outline-none"
          />
        </div>

        {!compact && (
          <button
            type="button"
            onClick={() =>
              setWhatIfOverlay({
                active: !whatIfOverlay.active,
                monthly: calc.effectiveMonthlyOutflow,
                months,
                label: `${itemName.trim() || 'New EMI'} (${months}m)`,
              })
            }
            className={`w-full rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              whatIfOverlay.active ? 'bg-amber-400 text-black' : 'bg-white text-black hover:bg-white/90'
            }`}
          >
            {whatIfOverlay.active
              ? 'What-If Active on Collision Radar (Click to Clear)'
              : 'Run 3-Second X-Ray & Test Radar →'}
          </button>
        )}
      </div>

      {/* Right: Simulation Results & Radar Impact */}
      <div className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="frosted-inner-box p-5">
            <div className="text-xs text-white/55">True Total Cost:</div>
            <div className="mt-1 text-3xl font-display font-bold tabular-nums text-white">
              {formatINR(calc.trueTotalCost)}
            </div>
            <div className="mt-1 text-xs text-white/50">Cash Price: {formatINR(priceNum)}</div>
          </div>

          <div className="rounded-2xl border border-rose-400/35 bg-rose-500/[0.1] backdrop-blur-md p-5">
            <div className="text-xs text-rose-200">Hidden Extra Paid:</div>
            <div className="mt-1 text-3xl font-display font-bold tabular-nums text-rose-300">
              {formatINR(calc.extraRupeesPaid)}
            </div>
            <div className="mt-1 text-xs text-rose-200/80">
              +{overheadPct}% financing overhead (GST + Fees + Lost Discount)
            </div>
          </div>
        </div>

        {/* 6-Month vs 24-Month Cost Bar Comparison */}
        <div className="frosted-inner-box p-5 space-y-4">
          <h4 className="font-display text-base font-medium text-white">
            6-Month vs. 24-Month Cost Bar Comparison
          </h4>
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between text-white/80">
                <span>6-Month Tenure ({formatINR(calc.compare6m.monthlyEmi)}/mo)</span>
                <strong className="tabular-nums text-white">{formatINR(calc.compare6m.totalCost)}</strong>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{
                    width: `${
                      calc.compare24m.totalCost > 0
                        ? Math.min(100, Math.round((calc.compare6m.totalCost / calc.compare24m.totalCost) * 100))
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-white/80">
                <span>24-Month Tenure ({formatINR(calc.compare24m.monthlyEmi)}/mo)</span>
                <strong className="tabular-nums text-white">{formatINR(calc.compare24m.totalCost)}</strong>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-rose-400 w-full" />
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2 text-xs text-amber-200">
            Stretching to 24 months adds <strong>{formatINR(diff24vs6)}</strong> in extra GST &amp;
            forfeited discount compared to 6 months.
          </div>
        </div>

        {/* Hours of Work */}
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] backdrop-blur-md p-5 space-y-1">
          <div className="font-display text-base font-semibold text-emerald-200">
            Equals {Math.round(calc.totalHoursOfWork)} Hours of Work (at {formatINR(hourlyWage)}/hr)
          </div>
          <p className="text-xs text-white/75 leading-relaxed">
            Based on your {formatINR(salNum)} salary, you must work{' '}
            <strong>{Math.round(calc.totalHoursOfWork)} hours</strong> total — including{' '}
            <strong>{calc.extraHoursOfWork} extra hours</strong> just for the hidden EMI fees.
          </p>
        </div>

        {/* Verdict */}
        <div
          className={`rounded-2xl border backdrop-blur-md p-5 space-y-1 ${
            incomeSharePct >= 25
              ? 'border-rose-400/35 bg-rose-500/[0.1]'
              : 'border-emerald-400/30 bg-emerald-500/[0.08]'
          }`}
        >
          <div className="font-display text-sm font-semibold text-white">
            {incomeSharePct >= 25
              ? `Verdict: WAIT OR PAY CASH — Pushes Monthly EMIs to ${incomeSharePct}% of Income`
              : `Verdict: MANAGEABLE — Combined EMIs stay at ${incomeSharePct}% of Income`}
          </div>
          <p className="text-xs text-white/75 leading-relaxed">
            Combined EMIs will hit {formatINR(combinedEmis)}/mo ({incomeSharePct}% of{' '}
            {formatINR(salNum)}).{' '}
            {incomeSharePct >= 25
              ? `Pay ${formatINR(priceNum - discNum)} cash with upfront discount, or restrict tenure to 6 months max.`
              : 'Test the What-If toggle on Collision Radar before clicking Buy.'}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. RBI Lender Shield — Scam Verification Form + 2,027% APR Math + Risk Flags
 * ============================================================================ */
export const Trap4RbiShield: React.FC = () => {
  const [query, setQuery] = useState('');
  const [credited, setCredited] = useState('');
  const [demanded, setDemanded] = useState('');
  const [tenureDays, setTenureDays] = useState('');
  const [upfrontFee, setUpfrontFee] = useState<'Yes' | 'No'>('No');
  const [alreadyShared, setAlreadyShared] = useState<'Yes' | 'No'>('No');
  const [perms, setPerms] = useState({
    contacts: false,
    gallery: false,
    sms: false,
  });

  const result = useMemo(() => checkLenderWhitelist(query), [query]);

  const credNum = Math.max(0, Number(credited) || 0);
  const demNum = Math.max(credNum, Number(demanded) || 0);
  const daysNum = Math.max(0, Number(tenureDays) || 0);

  const trueAnnualApr =
    credNum > 0 && demNum > credNum && daysNum > 0
      ? Math.round(((demNum - credNum) / credNum) * (365 / daysNum) * 100)
      : 0;
  const upfrontCutPct = demNum > 0 ? Math.round(((demNum - credNum) / demNum) * 100) : 0;
  const isIllegalTenure = daysNum > 0 && daysNum < 60;
  const hasInvasivePerms = perms.contacts || perms.gallery || perms.sms;
  const isUnverified = result.status === 'UNVERIFIED';

  const riskFlags: string[] = [];
  if (isUnverified) riskFlags.push('Unregistered Entity: No RBI-registered NBFC backing found in DLA directory.');
  if (isIllegalTenure) riskFlags.push(`Illegal ${daysNum}-Day Tenure: RBI strictly prohibits digital loan tenures under 60 days.`);
  if (upfrontCutPct >= 10 || upfrontFee === 'Yes')
    riskFlags.push(`Extortionate ${upfrontCutPct}% Upfront Cut: Disbursed ${formatINR(credNum)} on ${formatINR(demNum)} demand.`);
  if (hasInvasivePerms)
    riskFlags.push('Invasive Permissions: Requesting contacts, gallery, or SMS/call logs violates RBI rules.');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Lender Safety Verification Form */}
        <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="font-display text-lg font-medium text-white">
              Lender Safety Verification Form
            </h3>
            <p className="text-xs text-white/55">Check risk factors without sharing identity</p>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="inline-flex items-center gap-1.5 text-white/60">
                Search Loan App or NBFC Name
                <InfoHint
                  label="Search Loan App or NBFC Name"
                  text="The name of the loan app you want to check for safety."
                />
              </span>
              {query.trim() && (
                <span className={isUnverified ? 'text-amber-300' : 'text-emerald-300'}>
                  {isUnverified ? 'Not on RBI Whitelist' : 'On RBI Whitelist'}
                </span>
              )}
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-white/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. KreditBee, NAVI, QuickRupee Pro..."
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] pl-10 pr-3 py-2 text-sm text-white focus:border-white/45 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick chips */}
          <div className="flex flex-wrap gap-1.5">
            {['KreditBee', 'NAVI', 'Amazon Pay Later', 'LazyPay', 'QuickRupee Pro'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] cursor-pointer transition-colors ${
                  query.toLowerCase() === chip.toLowerCase()
                    ? 'bg-white text-black border-white'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel
                label="Amount Credited (₹)"
                hint="The actual money the app sent into your bank account."
              />
              <input
                type="number"
                value={credited}
                onChange={(e) => setCredited(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
            <div>
              <FieldLabel
                label="Amount Demanded (₹)"
                hint="The total money the app is forcing you to pay back."
              />
              <input
                type="number"
                value={demanded}
                onChange={(e) => setDemanded(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="inline-flex items-center gap-1.5 text-white/60">
                Tenure Offered (Days)
                <InfoHint
                  label="Tenure Offered"
                  text="How many days or months they are giving you to return the money."
                />
              </span>
              {isIllegalTenure && <span className="text-amber-300">RBI requires min 60-day tenure</span>}
            </div>
            <input
              type="number"
              min={1}
              value={tenureDays}
              onChange={(e) => setTenureDays(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel
                label="Upfront Fee Asked?"
                hint="Whether they told you to send them money first before giving you the loan."
              />
              <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
                {(['Yes', 'No'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setUpfrontFee(v)}
                    className={`rounded-lg py-1 text-xs font-medium cursor-pointer ${
                      upfrontFee === v ? 'bg-white text-black' : 'text-white/65'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <FieldLabel
                label="Installed / Shared Data?"
                hint="Whether you already downloaded the app or gave them your details."
              />
              <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
                {(['Yes', 'No'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAlreadyShared(v)}
                    className={`rounded-lg py-1 text-xs font-medium cursor-pointer ${
                      alreadyShared === v ? 'bg-white text-black' : 'text-white/65'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <FieldLabel
              label="Permissions Requested"
              hint="Whether the app asked to see your phone contacts, photos, or call logs."
              className="mb-1.5"
            />
            <div className="flex flex-wrap gap-3 text-xs text-white/80">
              {(
                [
                  { k: 'contacts', label: 'Contacts' },
                  { k: 'gallery', label: 'Photo Gallery' },
                  { k: 'sms', label: 'Call Logs & SMS' },
                ] as const
              ).map((p) => (
                <label key={p.k} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={perms[p.k]}
                    onChange={(e) => setPerms((prev) => ({ ...prev, [p.k]: e.target.checked }))}
                    className="accent-white"
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Verdict Banner + Severe Risk Flags + Emergency Damage-Control Checklist */}
        <div className="lg:col-span-7 space-y-4">
          {result.exactOrBest && (
            <div
              className={`rounded-2xl border backdrop-blur-md p-5 space-y-2 ${
                !isUnverified && riskFlags.length === 0
                  ? 'border-emerald-400/35 bg-emerald-500/[0.1]'
                  : 'border-rose-400/40 bg-rose-500/[0.14]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {!isUnverified && riskFlags.length === 0 ? (
                  <ShieldCheck className="w-6 h-6 text-emerald-300 shrink-0" />
                ) : (
                  <ShieldAlert className="w-6 h-6 text-rose-300 shrink-0" />
                )}
                <div className="font-display text-base sm:text-lg font-bold text-white">
                  {isUnverified
                    ? `UNVERIFIED SCAM APP — TRUE APR: ${trueAnnualApr.toLocaleString('en-IN')}% p.a.`
                    : `VERIFIED RBI ENTITY — ${result.exactOrBest.regulatedEntity}`}
                </div>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                {isUnverified
                  ? `CRITICAL RISK: "${result.exactOrBest.appName}" is NOT registered in the official RBI Digital Lending Apps (DLA) whitelist. True annualized cost on ${formatINR(credNum)} disbursed is ${trueAnnualApr.toLocaleString('en-IN')}% p.a.`
                  : `${result.exactOrBest.registrationHint}. ${result.exactOrBest.notes}`}
              </p>
            </div>
          )}

          {/* Severe Risk Flags */}
          <div className="frosted-inner-box p-5 space-y-4">
            <h4 className="font-display text-sm font-semibold text-white">
              Risk Flags Detected ({riskFlags.length} Alerts)
            </h4>
            {riskFlags.length === 0 ? (
              <p className="text-xs text-emerald-300">
                No 7-day scam flags triggered. Still confirm the Key Fact Statement (KFS) inside
                the app before accepting.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-white/80">
                {riskFlags.map((flag) => (
                  <li key={flag} className="flex items-start gap-2">
                    <span className="text-rose-400 font-bold">✕</span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Emergency Damage-Control Checklist */}
            {(isUnverified || alreadyShared === 'Yes') && (
              <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.08] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Emergency Damage-Control Checklist
                </div>
                <ol className="text-xs text-white/75 space-y-1 list-decimal list-inside">
                  <li>Revoke Contacts, Storage &amp; SMS permissions immediately in phone settings.</li>
                  <li>Save screenshots of loan offer, SMS, UPI IDs, and app transaction logs.</li>
                  <li>Warn close contacts so extortion broadcasts lose leverage.</li>
                  <li>Do NOT pay penalty fees to illegal extortion UPI accounts.</li>
                </ol>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-white/90 transition-colors"
              >
                Report to Cyber Crime (1930) <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://sachet.rbi.org.in/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
              >
                File on RBI Sachet <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Seeded DLA Reference */}
          <div className="frosted-inner-box p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-medium text-white/75">
                Seeded RBI Digital Lending Apps Reference ({RBI_LENDERS.length} entries)
              </span>
              <span className="text-[10px] text-white/45">Last verified: Nov 2026</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {RBI_LENDERS.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQuery(item.appName)}
                  className="text-left rounded-xl border border-white/12 bg-white/[0.03] px-3 py-2 hover:border-white/30 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-white">
                    <span className="truncate">{item.appName}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                  </div>
                  <div className="text-[10px] text-white/50 truncate">{item.regulatedEntity}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
