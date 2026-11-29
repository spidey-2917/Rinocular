import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Gauge,
  HeartHandshake,
  Pencil,
  Plus,
  Rocket,
  Shield,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useRadar } from '../../context/useRadar';
import { FieldLabel, InfoHint } from '../InfoHint';
import { PersonalIouItem } from '../../types/radar';
import {
  computeCardUtilization,
  computeEscapePlan,
  computeSafeToSpend,
  formatINR,
  formatOrdinalDay,
} from '../../utils/finance';

/* ============================================================================
 * 5. Personal IOU Tracker — Private Form, Milestones & Ready-to-Copy WhatsApp Note
 * ============================================================================ */
export const Trap5PersonalIou: React.FC = () => {
  const { ious, addIou, updateIou, deleteIou, advanceIouMilestone } = useRadar();
  const [editingIouId, setEditingIouId] = useState<string | null>(null);

  const [personName, setPersonName] = useState('');
  const [relation, setRelation] = useState<PersonalIouItem['relation']>('Roommate');
  const [dateBorrowed, setDateBorrowed] = useState('');
  const [amount, setAmount] = useState('');
  const [repaidSoFar, setRepaidSoFar] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [splits, setSplits] = useState('1');
  const [repayMode, setRepayMode] = useState<'UPI' | 'Cash'>('UPI');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [personalNote, setPersonalNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [selectedIouId, setSelectedIouId] = useState<string>(ious[0]?.id ?? '');

  const totalRemaining = ious.reduce((s, i) => s + Math.max(0, i.totalBorrowed - i.paidSoFar), 0);
  const monthlyIouHoldback = ious.reduce((s, i) => {
    const rem = Math.max(0, i.totalBorrowed - i.paidSoFar);
    return s + (rem > 0 ? Math.ceil(rem / Math.max(1, i.milestonesTotal)) : 0);
  }, 0);

  const primaryIou = ious.find((i) => i.id === selectedIouId) ?? ious[0];
  const previewMessage = primaryIou
    ? `Hey ${primaryIou.personName.split(' ')[0]}, just wanted to update you on the ${formatINR(
        primaryIou.totalBorrowed
      )} I borrowed. Paid back ${formatINR(
        primaryIou.paidSoFar
      )}, and I have scheduled the remaining ${formatINR(
        Math.max(0, primaryIou.totalBorrowed - primaryIou.paidSoFar)
      )} by ${primaryIou.targetDate || 'soon'}. Thanks again for helping out!`
    : 'No active personal IOUs right now.';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) return;
    const total = Math.max(100, Number(amount) || 0);
    const paid = Math.min(total, Math.max(0, Number(repaidSoFar) || 0));
    addIou({
      personName: personName.trim(),
      relation,
      totalBorrowed: total,
      paidSoFar: paid,
      targetDate,
      milestonesTotal: Math.max(1, Number(splits) || 1),
      note: personalNote.trim()
        ? `${personalNote.trim()} · ${repayMode} · ${priority} priority · Borrowed ${dateBorrowed}`
        : `${repayMode} · ${priority} priority · Borrowed ${dateBorrowed}`,
    });
    setPersonName('');
    setPersonalNote('');
  };

  const handleCopyPreview = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
    } catch {
      // clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Record Private IOU */}
      <form onSubmit={handleAdd} className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-white/80" />
          <h3 className="font-display text-lg font-medium text-white">Record Private IOU</h3>
        </div>

        <div>
          <FieldLabel
            label="Person Name"
            hint="The name of the friend or family member you borrowed money from."
          />
          <input
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="e.g. Rohan — Roommate"
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel
              label="Relationship"
              hint="How you know them, like a friend, roommate, or relative."
            />
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value as PersonalIouItem['relation'])}
              className="w-full rounded-xl border border-white/15 bg-[#121319] px-3 py-2 text-sm text-white focus:outline-none"
            >
              <option value="Roommate">Roommate</option>
              <option value="Friend">Friend</option>
              <option value="Family">Family</option>
              <option value="Colleague">Colleague</option>
            </select>
          </div>
          <div>
            <FieldLabel
              label="Date Borrowed"
              hint="The day you took the money from them."
            />
            <input
              type="date"
              value={dateBorrowed}
              onChange={(e) => setDateBorrowed(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Total Borrowed (₹)"
              hint="The full amount of money you borrowed."
            />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Already Repaid (₹)"
              hint="How much of it you have already paid back."
            />
            <input
              type="number"
              value={repaidSoFar}
              onChange={(e) => setRepaidSoFar(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Target Date"
              hint="The date by which you want to finish paying them back completely."
            />
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Split Into"
              hint="How many smaller monthly payments you want to break the remaining amount into."
            />
            <select
              value={splits}
              onChange={(e) => setSplits(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#121319] px-3 py-2 text-sm text-white focus:outline-none"
            >
              <option value="1">1 Lump Sum</option>
              <option value="2">2 Monthly Milestones</option>
              <option value="3">3 Monthly Milestones</option>
              <option value="4">4 Monthly Milestones</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel
              label="Repayment Mode"
              hint="Whether you plan to pay them back by UPI or cash."
            />
            <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
              {(['UPI', 'Cash'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRepayMode(m)}
                  className={`rounded-lg py-1 text-xs font-medium cursor-pointer ${
                    repayMode === m ? 'bg-white text-black' : 'text-white/65'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <FieldLabel
              label="Priority"
              hint="How urgent it is to pay this person back."
            />
            <div className="grid grid-cols-3 rounded-xl border border-white/15 bg-black/40 p-1">
              {(['Low', 'Medium', 'High'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-lg py-1 text-[11px] font-medium cursor-pointer ${
                    priority === p ? 'bg-white text-black' : 'text-white/65'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <FieldLabel
            label="Personal Note"
            hint="A short reminder of why you borrowed the money."
          />
          <input
            value={personalNote}
            onChange={(e) => setPersonalNote(e.target.value)}
            placeholder="e.g. Hostel deposit & mess split"
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Private IOU
        </button>
      </form>

      {/* Right: Safe-to-Spend Impact + IOU List + Ready-to-Copy WhatsApp Preview */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] backdrop-blur-md p-5 space-y-1">
          <div className="font-display text-lg font-semibold text-white">
            Safe-to-Spend Impact: {formatINR(monthlyIouHoldback)}/mo held back
          </div>
          <div className="text-xs text-white/70">
            Total Owed: <strong className="text-white">{formatINR(totalRemaining)} remaining</strong>{' '}
            across {ious.length} personal {ious.length === 1 ? 'promise' : 'promises'} (0% APR).
          </div>
        </div>

        {ious.map((iou) => {
          const pct = Math.min(100, Math.round((iou.paidSoFar / Math.max(1, iou.totalBorrowed)) * 100));
          const rem = Math.max(0, iou.totalBorrowed - iou.paidSoFar);
          const perMilestone = Math.ceil(iou.totalBorrowed / Math.max(1, iou.milestonesTotal));
          return (
            <div key={iou.id} className="frosted-inner-box p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display text-base font-semibold text-white">
                      {iou.personName}
                    </h4>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/75">
                      {iou.relation}
                    </span>
                  </div>
                  <div className="text-xl font-display font-bold tabular-nums text-white mt-1">
                    {formatINR(rem)} Remaining
                  </div>
                </div>
                <div className="text-right text-xs text-white/60">
                  <div>
                    {formatINR(iou.totalBorrowed)} Total · Repaid: {formatINR(iou.paidSoFar)}
                  </div>
                  <div className="font-semibold text-emerald-300 mt-1">{pct}% cleared</div>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
                <span>
                  {iou.milestonesTotal} installments of {formatINR(perMilestone)} · Target {iou.targetDate || 'Flexible'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingIouId(editingIouId === iou.id ? null : iou.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-white/85 hover:bg-white/[0.12] cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    {editingIouId === iou.id ? 'Done' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteIou(iou.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    title="Delete IOU"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => advanceIouMilestone(iou.id)}
                    disabled={rem === 0}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-semibold text-black disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rem === 0 ? 'Repaid' : `Log ${formatINR(Math.min(rem, perMilestone))} Milestone`}
                  </button>
                </div>
              </div>

              {editingIouId === iou.id && (
                <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[10px] text-white/55 mb-1">Total Borrowed (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={iou.totalBorrowed}
                      onChange={(e) =>
                        updateIou(iou.id, { totalBorrowed: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/55 mb-1">Paid So Far (₹)</label>
                    <input
                      type="number"
                      min={0}
                      max={iou.totalBorrowed}
                      value={iou.paidSoFar}
                      onChange={(e) =>
                        updateIou(iou.id, {
                          paidSoFar: Math.min(iou.totalBorrowed, Math.max(0, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/55 mb-1">Splits / EMIs</label>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={iou.milestonesTotal}
                      onChange={(e) =>
                        updateIou(iou.id, {
                          milestonesTotal: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/55 mb-1">Target Date</label>
                    <input
                      type="date"
                      value={iou.targetDate}
                      onChange={(e) => updateIou(iou.id, { targetDate: e.target.value })}
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Ready-to-Copy WhatsApp Update Preview */}
        <div className="frosted-inner-box p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display text-sm font-semibold text-white">
              Ready-to-Copy WhatsApp Update Preview
            </div>
            {ious.length > 1 && (
              <select
                value={primaryIou?.id ?? ''}
                onChange={(e) => setSelectedIouId(e.target.value)}
                aria-label="Select IOU for WhatsApp preview"
                className="rounded-lg border border-white/15 bg-[#121319] px-2.5 py-1 text-xs text-white focus:outline-none"
              >
                {ious.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.personName}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="rounded-xl border border-white/12 bg-black/35 p-3.5 text-xs text-white/80 leading-relaxed">
            {previewMessage}
          </div>
          <button
            type="button"
            onClick={handleCopyPreview}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied Polite Repayment Message
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Polite Repayment Message
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. Essentials & Escape Plan — Survival Shield + Kill Order + Wealth Flip
 * ============================================================================ */
export const Trap6EscapeWealth: React.FC = () => {
  const { essentials, loans, cards, ious, updateEssentials, markLoanKilled } = useRadar();
  const [incomeType, setIncomeType] = useState<'Salaried' | 'Freelance' | 'Allowance'>('Salaried');
  const [strategy, setStrategy] = useState<'avalanche' | 'snowball'>('snowball');
  const [extraMonthly, setExtraMonthly] = useState(0);

  const safeStats = useMemo(
    () => computeSafeToSpend(essentials, loans, cards, ious),
    [essentials, loans, cards, ious]
  );

  const escape = useMemo(
    () => computeEscapePlan(loans, cards, strategy, extraMonthly),
    [loans, cards, strategy, extraMonthly]
  );

  const bufferPct = Math.min(
    100,
    Math.round((essentials.emergencyBufferSaved / Math.max(1, essentials.emergencyBufferTarget)) * 100)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Configure Survival & Payoff Parameters */}
      <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-300" />
          <h3 className="font-display text-lg font-medium text-white">
            Configure Survival &amp; Payoff Parameters
          </h3>
        </div>

        <div>
          <FieldLabel
            label="Monthly Take-Home Income (₹)"
            hint="The total money you get in hand every month."
          />
          <input
            type="number"
            value={essentials.monthlyIncome}
            onChange={(e) =>
              updateEssentials({ monthlyIncome: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
          />
        </div>

        <div>
          <FieldLabel
            label="Income Type"
            hint="Whether your money comes from a fixed job salary, freelance work, or pocket money."
          />
          <div className="grid grid-cols-3 rounded-xl border border-white/15 bg-black/40 p-1">
            {(['Salaried', 'Freelance', 'Allowance'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setIncomeType(t)}
                className={`rounded-lg py-1 text-xs font-medium cursor-pointer ${
                  incomeType === t ? 'bg-white text-black' : 'text-white/65'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            {
              key: 'rentOrHostel',
              label: 'Rent / Hostel (₹)',
              hint: 'How much you must pay every month for your room or house.',
            },
            {
              key: 'foodAndGroceries',
              label: 'Groceries & Food (₹)',
              hint: 'How much you spend every month on basic food.',
            },
            {
              key: 'utilitiesAndCommute',
              label: 'Utilities & Travel (₹)',
              hint: 'Your monthly must-pay bills like electricity, Wi-Fi, travel, and medicines.',
            },
            {
              key: 'emergencyBufferSaved',
              label: 'Current Emergency Cash (₹)',
              hint: 'How much backup money you have saved right now for sudden problems.',
            },
            {
              key: 'emergencyBufferTarget',
              label: 'Target Emergency Buffer (₹)',
              hint: 'The amount of backup money you want saved up so you feel safe.',
            },
          ].map((f) => (
            <div key={f.key} className={f.key === 'emergencyBufferTarget' ? 'col-span-2' : ''}>
              <FieldLabel label={f.label} hint={f.hint} />
              <input
                type="number"
                value={essentials[f.key as keyof typeof essentials]}
                onChange={(e) =>
                  updateEssentials({ [f.key]: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div>
          <FieldLabel
            label="Payoff Strategy Toggle"
            hint="Whether you want to clear your smallest loan first or your most expensive loan first."
          />
          <div className="grid grid-cols-2 rounded-xl border border-white/15 bg-black/40 p-1">
            {(['snowball', 'avalanche'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStrategy(mode)}
                className={`rounded-lg py-1.5 text-xs font-medium cursor-pointer ${
                  strategy === mode ? 'bg-white text-black' : 'text-white/65 hover:text-white'
                }`}
              >
                {mode === 'snowball' ? 'Snowball (Smallest)' : 'Avalanche (High APR)'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-white/70">
              Extra Monthly Cash to Kill Debt
              <InfoHint
                label="Extra Monthly Cash"
                text="Type any extra monthly amount or drag the slider to put toward your loans and finish faster."
              />
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-white/50">₹</span>
              <input
                type="number"
                min={0}
                value={extraMonthly || ''}
                placeholder="0"
                onChange={(e) => setExtraMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 rounded-lg border border-white/20 bg-white/[0.06] px-2 py-1 text-right text-xs font-semibold tabular-nums text-white focus:border-white/45 focus:outline-none"
              />
              <span className="text-white/50">/mo</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={20000}
            step={500}
            value={Math.min(20000, extraMonthly)}
            onChange={(e) => setExtraMonthly(Number(e.target.value))}
            className="w-full accent-white"
          />
        </div>
      </div>

      {/* Right: Safe-to-Spend Today + One-by-One Debt Kill Order + Wealth Flip */}
      <div className="lg:col-span-7 space-y-5">
        {/* Essentials Protected Highlight */}
        <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.1] backdrop-blur-md p-5 sm:p-6 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-emerald-200">
              Safe-to-Spend Today (Essentials Protected · {incomeType})
            </div>
            <div className="text-3xl font-display font-bold tabular-nums text-white">
              {formatINR(safeStats.monthlyLeftover)}{' '}
              <span className="text-sm font-normal text-white/65">/ month</span>
            </div>
            <div className="text-xs text-emerald-300 font-medium tabular-nums">
              {formatINR(safeStats.safeDaily)} / day · {formatINR(safeStats.fixedEssentials)} locked
              for rent, food &amp; utilities
            </div>
          </div>
          <span className="rounded-full bg-white text-black px-3 py-1 text-[11px] font-semibold">
            Essentials Shield Active
          </span>
        </div>

        {/* One-by-One Debt Kill Order */}
        <div className="frosted-inner-box p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-base font-semibold text-white flex items-center gap-2">
                <Rocket className="w-4 h-4" /> One-by-One Debt Kill Order
              </h4>
              <p className="text-xs text-white/55">
                Sequenced {strategy} order across logged BNPL, cards &amp; EMIs
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {escape.orderedDebts.map((debt, idx) => (
              <div
                key={debt.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-black text-xs font-bold">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">{debt.name}</div>
                    <div className="text-[11px] text-white/55">
                      {debt.type} · {debt.apr}% APR · Balance {formatINR(debt.balance)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] text-white/80">
                    {idx === 0 ? 'Target' : 'Scheduled'}
                  </span>
                  {debt.type === 'BNPL / EMI' && (
                    <button
                      type="button"
                      onClick={() => markLoanKilled(debt.id, true)}
                      className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-400 hover:text-black transition-colors cursor-pointer"
                    >
                      Mark Killed → Flip
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-rose-400/30 bg-rose-500/[0.1] px-4 py-3 text-xs text-rose-200 flex items-center justify-between flex-wrap gap-2">
            <span>
              <strong>DEBT-FREE MONTH: {escape.debtFreeLabel.toUpperCase()}</strong> ({escape.accelMonths}{' '}
              months · saves {escape.monthsSaved} months with +{formatINR(extraMonthly)}/mo)
            </span>
          </div>
        </div>

        {/* Wealth Flip: Redirect Dead EMIs */}
        <div className="frosted-inner-box p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Wealth Flip: Redirect Dead EMIs
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-white tabular-nums">
                {formatINR(essentials.emergencyBufferSaved)} /{' '}
                {formatINR(essentials.emergencyBufferTarget)} Target
              </div>
            </div>
            <span className="text-sm font-semibold tabular-nums text-white">{bufferPct}%</span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${bufferPct}%` }}
            />
          </div>

          <p className="text-xs text-white/60">
            From {escape.debtFreeLabel} onwards, {formatINR(escape.totalBaseMonthly + extraMonthly)}
            /mo flips automatically from debt payments into your Emergency Buffer &amp; SIPs.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. Career & Survival Fees — Rent/Hostel on Credit + Course/EdTech Loan Toggle
 * ============================================================================ */
export const Trap7FeeDetector: React.FC = () => {
  const [mode, setMode] = useState<'rent' | 'edtech'>('edtech');

  // Rent / Hostel on Credit state
  const [monthlyRent, setMonthlyRent] = useState('');
  const [feePercent, setFeePercent] = useState('2.5');
  const [leaseMonths, setLeaseMonths] = useState('12');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card Rent App');
  const [copiedNote, setCopiedNote] = useState(false);

  // Course / EdTech Loan state
  const [courseCashPrice, setCourseCashPrice] = useState('');
  const [courseEmi, setCourseEmi] = useState('');
  const [courseMonths, setCourseMonths] = useState('12');
  const [courseFileFee, setCourseFileFee] = useState('');

  // Rent calculations (base fee + 18% GST on fee)
  const rentNum = Math.max(0, Number(monthlyRent) || 0);
  const feePctNum = Math.max(0, Number(feePercent) || 0);
  const leaseNum = Math.max(1, Number(leaseMonths) || 12);
  const baseFeeMonthly = +(rentNum * (feePctNum / 100)).toFixed(2);
  const gstOnFeeMonthly = +(baseFeeMonthly * 0.18).toFixed(2);
  const totalMonthlyLeak = +(baseFeeMonthly + gstOnFeeMonthly).toFixed(2);
  const totalLeaseLeak = Math.round(totalMonthlyLeak * leaseNum);

  // EdTech calculations
  const cashNum = Math.max(0, Number(courseCashPrice) || 0);
  const emiNum = Math.max(0, Number(courseEmi) || 0);
  const mosNum = Math.max(1, Number(courseMonths) || 12);
  const fileNum = Math.max(0, Number(courseFileFee) || 0);
  const totalEmiPayments = emiNum * mosNum;
  const trueTotalCourse = totalEmiPayments + fileNum;
  const hiddenCourseExtra = cashNum > 0 ? Math.max(0, trueTotalCourse - cashNum) : 0;
  const courseMarkupPct = cashNum > 0 ? +((hiddenCourseExtra / cashNum) * 100).toFixed(1) : 0;

  const handleCopyRentNote = async () => {
    try {
      await navigator.clipboard.writeText(
        `Hi, switching monthly rent of ${formatINR(rentNum)} to direct UPI / bank transfer to avoid ${formatINR(totalLeaseLeak)}/yr in card convenience fees.`
      );
    } catch {
      // ignore
    }
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Centered Mode Toggle matching Reference */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-white/15 bg-black/50 p-1">
          <button
            type="button"
            onClick={() => setMode('rent')}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              mode === 'rent' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
            }`}
          >
            Rent / Hostel on Credit
          </button>
          <button
            type="button"
            onClick={() => setMode('edtech')}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              mode === 'edtech' ? 'bg-white text-black' : 'text-white/70 hover:text-white'
            }`}
          >
            Course / EdTech Loan
          </button>
        </div>
      </div>

      {mode === 'edtech' ? (
        /* Course / EdTech Loan Detector (Exact Lassoed Reference Screen) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-medium text-white">EdTech Loan Detector</h3>

            <div>
              <FieldLabel
                label="Course Upfront Cash Price (₹)"
                hint="The price of the course if you paid for it all at once today."
              />
              <input
                type="number"
                value={courseCashPrice}
                onChange={(e) => setCourseCashPrice(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <FieldLabel
                label="Monthly EMI Amount (₹)"
                hint="How much they are asking you to pay every month."
              />
              <input
                type="number"
                value={courseEmi}
                onChange={(e) => setCourseEmi(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
              <span className="text-[10px] text-white/45 mt-1 block">18% GST auto-calculated</span>
            </div>

            <div>
              <FieldLabel
                label="Total EMI Months"
                hint="How many months you have to keep paying that monthly amount."
              />
              <input
                type="number"
                min={1}
                value={courseMonths}
                onChange={(e) => setCourseMonths(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <FieldLabel
                label="One-Time Processing / File Fee (₹)"
                hint="Any extra upfront fee charged to start the course loan."
              />
              <input
                type="number"
                value={courseFileFee}
                onChange={(e) => setCourseFileFee(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-rose-400/35 bg-rose-500/[0.14] backdrop-blur-md p-5 space-y-1">
              <div className="font-display text-lg font-semibold text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-300" />
                Hidden Extra Cost: {formatINR(hiddenCourseExtra)} (+{courseMarkupPct}% Markup)
              </div>
              <p className="text-xs text-white/80">
                Disguised NBFC loan — not a simple monthly subscription.
              </p>
            </div>

            <div className="frosted-inner-box p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h4 className="font-display text-base font-medium text-white">True Cost Breakdown</h4>
              <div className="flex justify-between text-white/70">
                <span>Upfront Cash Price:</span>
                <span className="tabular-nums text-white">{formatINR(cashNum)}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>
                  Total EMI Payments ({mosNum} × {formatINR(emiNum)}):
                </span>
                <span className="tabular-nums text-white">{formatINR(totalEmiPayments)}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Processing / File Fee:</span>
                <span className="tabular-nums text-white">{formatINR(fileNum)}</span>
              </div>
              <div className="pt-3 border-t border-white/15 flex justify-between font-semibold text-white">
                <span>True Total Paid:</span>
                <span className="tabular-nums">
                  {formatINR(trueTotalCourse)} (+{formatINR(hiddenCourseExtra)} extra)
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] backdrop-blur-md p-5 space-y-1.5">
              <div className="font-display text-sm font-semibold text-emerald-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-300" /> Binding NBFC Loan Warning
              </div>
              <p className="text-xs text-white/75 leading-relaxed">
                You must keep paying even if you drop out. Verify the refund &amp; cancellation
                clause before signing, or save to pay {formatINR(cashNum)} upfront.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Rent / Hostel on Credit Detector */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-medium text-white">Survival Fee Detector</h3>

            <div>
              <FieldLabel
                label="Monthly Rent / Hostel Fee (₹)"
                hint="How much rent or hostel fee you pay every month."
              />
              <input
                type="number"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <FieldLabel
                label="App Convenience Fee (%)"
                hint="The extra percentage fee the app charges for using a credit card."
              />
              <input
                type="number"
                step="0.1"
                value={feePercent}
                onChange={(e) => setFeePercent(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
              <span className="text-[10px] text-white/45 mt-1 block">18% GST auto-calculated</span>
            </div>

            <div>
              <FieldLabel
                label="Months Left on Lease"
                hint="How many more months you plan to stay there."
              />
              <input
                type="number"
                min={1}
                value={leaseMonths}
                onChange={(e) => setLeaseMonths(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <FieldLabel
                label="Current Payment Method"
                hint="Whether you are paying through a credit card app or free UPI/bank transfer."
              />
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#121319] px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="Credit Card Rent App">Credit Card Rent App</option>
                <option value="Housing Platform Intermediary">Housing Platform Intermediary</option>
                <option value="Direct UPI / Bank Transfer">Direct UPI / Bank Transfer</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {paymentMethod === 'Direct UPI / Bank Transfer' ? (
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.12] backdrop-blur-md p-5 space-y-1">
                <div className="font-display text-lg font-semibold text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                  ₹0 Fee Leak — Direct UPI / Bank Transfer
                </div>
                <p className="text-xs text-white/80">
                  You are avoiding {formatINR(totalLeaseLeak)}/{leaseNum}m in unnecessary card convenience surcharges.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-400/35 bg-rose-500/[0.14] backdrop-blur-md p-5 space-y-1">
                <div className="font-display text-lg font-semibold text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-300" />
                  Hidden Fee Leak: ₹{totalMonthlyLeak.toLocaleString('en-IN')}/month ={' '}
                  {formatINR(totalLeaseLeak)}/{leaseNum}m Wasted
                </div>
                <p className="text-xs text-white/80">
                  You are paying an unnecessary platform surcharge via {paymentMethod}.
                </p>
              </div>
            )}

            <div className="frosted-inner-box p-5 sm:p-6 space-y-3 text-xs sm:text-sm">
              <h4 className="font-display text-base font-medium text-white">Fee &amp; Tax Breakdown</h4>
              <div className="flex justify-between text-white/70">
                <span>Base {feePctNum}% Fee:</span>
                <span className="tabular-nums text-white">₹{baseFeeMonthly}/mo</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>+ 18% GST on Fee:</span>
                <span className="tabular-nums text-white">₹{gstOnFeeMonthly}/mo</span>
              </div>
              <div className="pt-3 border-t border-white/15 flex justify-between font-semibold text-white">
                <span>Total {leaseNum}-Month Surcharge:</span>
                <span className="tabular-nums">{formatINR(totalLeaseLeak)}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] backdrop-blur-md p-5 space-y-3">
              <div className="font-display text-sm font-semibold text-emerald-200">
                Switch to Direct UPI / Bank Transfer — Save {formatINR(totalLeaseLeak)} (₹0 Fees)
              </div>
              <p className="text-xs text-white/75 leading-relaxed">
                Direct UPI, IMPS, or NEFT bank transfers to your landlord are 100% free with zero
                convenience fees.
              </p>
              <button
                type="button"
                onClick={handleCopyRentNote}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
              >
                {copiedNote ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied Rent Transfer Note
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Rent Transfer Note
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 8. Credit Health Meter — Direct Inputs + Semicircular SVG Gauge + Early Pay
 * ============================================================================ */
export const Trap8CreditHealth: React.FC = () => {
  const { cards, upsertCard, addCard } = useRadar();
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const card = cards.find((c) => c.id === selectedCardId) ?? cards[0];

  return (
    <Trap8CreditHealthInner
      key={card?.id ?? 'empty-card'}
      cards={cards}
      card={card}
      onSelectCard={setSelectedCardId}
      upsertCard={upsertCard}
      addCard={addCard}
    />
  );
};

const Trap8CreditHealthInner: React.FC<{
  cards: ReturnType<typeof useRadar>['cards'];
  card: ReturnType<typeof useRadar>['cards'][number] | undefined;
  onSelectCard: (id: string) => void;
  upsertCard: ReturnType<typeof useRadar>['upsertCard'];
  addCard: ReturnType<typeof useRadar>['addCard'];
}> = ({ cards, card, onSelectCard, upsertCard, addCard }) => {
  const [cardLabel, setCardLabel] = useState(card?.cardName ?? '');
  const [limit, setLimit] = useState(card?.creditLimit ? String(card.creditLimit) : '');
  const [spend, setSpend] = useState(card?.currentSpend ? String(card.currentSpend) : '');
  const [statementDay, setStatementDay] = useState(card?.statementDay ? String(card.statementDay) : '');
  const [oldestMonths, setOldestMonths] = useState('');
  const [inquiries90d, setInquiries90d] = useState('0');
  const [missed6m, setMissed6m] = useState<'No' | 'Yes'>('No');
  const [paidEarlyDone, setPaidEarlyDone] = useState(false);

  const mergedCard = useMemo(
    () => ({
      id: card?.id ?? 'primary-card',
      cardName: cardLabel.trim() || 'Primary Credit Card',
      totalBill: card?.totalBill ?? (Math.max(0, Number(spend) || 0)),
      minimumDue: card?.minimumDue ?? Math.round((Math.max(0, Number(spend) || 0)) * 0.05),
      dueDate: card?.dueDate ?? '',
      aprPercent: card?.aprPercent ?? 42,
      frozen: card?.frozen ?? false,
      creditLimit: Math.max(0, Number(limit) || 0),
      currentSpend: Math.max(0, Number(spend) || 0),
      statementDay: Math.min(28, Math.max(1, Number(statementDay) || 1)),
    }),
    [card, cardLabel, limit, spend, statementDay]
  );

  const persistCardIfEntered = () => {
    if (card || cardLabel.trim() || Number(limit) > 0 || Number(spend) > 0) {
      upsertCard(mergedCard);
    }
  };

  const health = useMemo(() => computeCardUtilization(mergedCard), [mergedCard]);
  const previewCard = useMemo(
    () => ({
      ...mergedCard,
      currentSpend: paidEarlyDone
        ? Math.max(0, mergedCard.currentSpend - health.earlyPayNeeded)
        : mergedCard.currentSpend,
    }),
    [mergedCard, paidEarlyDone, health.earlyPayNeeded]
  );
  const previewHealth = useMemo(() => computeCardUtilization(previewCard), [previewCard]);
  const earlyByDay = Math.max(1, mergedCard.statementDay - 2);
  const inquiriesNum = Math.max(0, Number(inquiries90d) || 0);
  const oldestNum = Math.max(1, Number(oldestMonths) || 14);

  // Semicircular gauge math (180 degrees)
  const clampedPct = Math.min(100, Math.max(0, previewHealth.pct));
  const radius = 84;
  const circumferenceHalf = Math.PI * radius;
  const filledLen = (clampedPct / 100) * circumferenceHalf;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Credit Health Direct Input */}
      <div className="lg:col-span-5 frosted-inner-box p-5 sm:p-6 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-medium text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-white/80" /> Credit Health Direct Input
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
                  card?.id === c.id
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
            label="Card / BNPL Line Name"
            hint="The name of your credit card or Pay Later wallet."
          />
          <input
            value={cardLabel}
            onChange={(e) => setCardLabel(e.target.value)}
            onBlur={persistCardIfEntered}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel
              label="Total Credit Limit (₹)"
              hint="The maximum amount the bank allows you to spend on this card."
            />
            <input
              type="number"
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value);
                setPaidEarlyDone(false);
              }}
              onBlur={persistCardIfEntered}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Current Spend + Bal (₹)"
              hint="How much of that limit you have already used up right now."
            />
            <input
              type="number"
              value={spend}
              onChange={(e) => {
                setSpend(e.target.value);
                setPaidEarlyDone(false);
              }}
              onBlur={persistCardIfEntered}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Statement Day (1–28)"
              hint="The day of the month your bank makes your bill and reports your spending."
            />
            <input
              type="number"
              min={1}
              max={28}
              value={statementDay}
              onChange={(e) => setStatementDay(e.target.value)}
              onBlur={persistCardIfEntered}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Oldest Account (Months)"
              hint="How long ago you got your very first credit card or loan."
            />
            <input
              type="number"
              min={1}
              value={oldestMonths}
              onChange={(e) => setOldestMonths(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="New Apps (Last 90d)"
              hint="How many new loans, cards, or Pay Later apps you applied for in the last 3 months."
            />
            <input
              type="number"
              min={0}
              value={inquiries90d}
              onChange={(e) => setInquiries90d(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white tabular-nums focus:outline-none"
            />
          </div>
          <div>
            <FieldLabel
              label="Missed Payment (6m)?"
              hint="Whether you missed paying any bill on time in the last 6 months."
            />
            <select
              value={missed6m}
              onChange={(e) => setMissed6m(e.target.value as 'No' | 'Yes')}
              className="w-full rounded-xl border border-white/15 bg-[#121319] px-3 py-2 text-sm text-white focus:outline-none"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right: Credit Utilization Gauge + Early-Pay Banner + Inquiry/Age Cards */}
      <div className="lg:col-span-7 space-y-4">
        <div className="frosted-inner-box p-6 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-2">
            <h4 className="font-display text-base font-medium text-white">Credit Utilization Gauge</h4>
            <span className="text-xs text-emerald-300">
              30% Safe Target ({formatINR(health.target30Spend)})
            </span>
          </div>

          <div className="relative w-[240px] h-[140px] flex items-end justify-center">
            <svg viewBox="0 0 220 124" className="w-full h-full overflow-visible">
              {/* Background Track */}
              <path
                d="M 26 110 A 84 84 0 0 1 194 110"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Active Utilization Arc */}
              <path
                d="M 26 110 A 84 84 0 0 1 194 110"
                fill="none"
                stroke={
                  previewHealth.pct <= 30 ? '#34d399' : previewHealth.pct <= 50 ? '#fbbf24' : '#fb7185'
                }
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={`${filledLen} ${circumferenceHalf}`}
              />
            </svg>
            <div className="absolute bottom-2 text-center">
              <div
                className={`text-4xl font-display font-bold tabular-nums ${
                  previewHealth.pct <= 30
                    ? 'text-emerald-300'
                    : previewHealth.pct <= 50
                    ? 'text-amber-300'
                    : 'text-rose-400'
                }`}
              >
                {previewHealth.pct}%
              </div>
              <div className="text-[11px] text-white/60 tabular-nums">
                {formatINR(previewCard.currentSpend)} / {formatINR(previewCard.creditLimit)}
              </div>
            </div>
          </div>

          <p className="mt-2 text-xs text-center text-white/75">
            {previewHealth.pct > 30
              ? `High Utilization (${previewHealth.pct - 30}% Over Safe 30% Threshold)`
              : paidEarlyDone
              ? 'Simulated Early Pay — Utilization Safely Under 30%'
              : 'Optimal Utilization — Under 30% CIBIL Safe Threshold'}
          </p>
        </div>

        {/* Critical Repayment Action Banner */}
        <div
          className={`rounded-2xl border backdrop-blur-md p-5 space-y-3 ${
            health.earlyPayNeeded > 0
              ? 'border-rose-400/35 bg-rose-500/[0.12]'
              : 'border-emerald-400/30 bg-emerald-500/[0.08]'
          }`}
        >
          <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-amber-200">
            CRITICAL REPAYMENT ACTION TO PROTECT CIBIL SCORE
          </div>
          <div className="font-display text-lg font-semibold text-white">
            {health.earlyPayNeeded > 0
              ? `Pay ${formatINR(health.earlyPayNeeded)} Early by ${formatOrdinalDay(earlyByDay)} (2 Days Before Statement)`
              : `Your usage is already under 30% ahead of ${formatOrdinalDay(mergedCard.statementDay)} statement`}
          </div>
          <p className="text-xs text-white/75">
            Dropping your reported balance to {formatINR(health.target30Spend)} before statement
            generation prevents high utilization penalties on your CIBIL trajectory.
          </p>
          {health.earlyPayNeeded > 0 && (
            <button
              type="button"
              onClick={() => setPaidEarlyDone((v) => !v)}
              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer"
            >
              {paidEarlyDone
                ? `Logged Early Pay of ${formatINR(health.earlyPayNeeded)}`
                : `Simulate Early Pay (${formatINR(health.earlyPayNeeded)} via UPI)`}
            </button>
          )}
        </div>

        {/* Inquiry Risk + Oldest Card Anchor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.08] p-4 space-y-1">
            <div className="text-xs font-semibold text-rose-200">
              Hard Inquiry Risk: {inquiriesNum >= 3 ? 'High' : inquiriesNum >= 1 ? 'Moderate' : 'Low'} (
              {inquiriesNum} in 90d)
            </div>
            <p className="text-[11px] text-white/70">
              {inquiriesNum >= 2
                ? 'Pause credit & BNPL applications for 60 days to avoid score suppression.'
                : 'Low recent inquiry velocity protects your approval odds.'}
              {missed6m === 'Yes' ? ' Prioritize 100% on-time streak to recover.' : ''}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] p-4 space-y-1">
            <div className="text-xs font-semibold text-emerald-200">
              Do Not Close Oldest Card ({oldestNum}m age)
            </div>
            <p className="text-[11px] text-white/70">
              Your {oldestNum}-month {cardLabel} line anchors credit history length. Keep it open
              with zero-balance discipline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
