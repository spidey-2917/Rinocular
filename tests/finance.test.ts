import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCollisionTimeline,
  computeCardUtilization,
  computeEscapePlan,
  computeMinimumDueImpact,
  computeSafeToSpend,
  computeTrueCostXRay,
  parseSmsBillText,
} from '../src/utils/finance.ts';
import type { BnplLoanItem, CreditCardItem, EssentialsProfile, PersonalIouItem } from '../src/types/radar.ts';

const baseEssentials: EssentialsProfile = {
  monthlyIncome: 60000,
  rentOrHostel: 15000,
  foodAndGroceries: 8000,
  utilitiesAndCommute: 4000,
  emergencyBufferSaved: 5000,
  emergencyBufferTarget: 25000,
  monthlyHoursWorked: 160,
};

test('parseSmsBillText extracts provider, amount, and dueDay', () => {
  const parsed = parseSmsBillText('Your Simpl bill of Rs. 3,250.00 is due on 12th.');
  assert.ok(parsed);
  assert.equal(parsed.provider, 'Simpl');
  assert.equal(parsed.amount, 3250);
  assert.equal(parsed.dueDay, 12);
});

test('computeSafeToSpend deducts full card commitments and active loans', () => {
  const loans: BnplLoanItem[] = [
    {
      id: 'l1',
      provider: 'LazyPay',
      title: 'Split',
      monthlyAmount: 3000,
      remainingMonths: 3,
      dueDay: 5,
      interestRateApr: 24,
      bucket: 'Lifestyle',
    },
    {
      id: 'l2',
      provider: 'Simpl',
      title: 'Killed',
      monthlyAmount: 5000,
      remainingMonths: 2,
      dueDay: 5,
      interestRateApr: 24,
      bucket: 'Lifestyle',
      killed: true,
    },
  ];
  const cards: CreditCardItem[] = [
    {
      id: 'c1',
      cardName: 'HDFC Millennia',
      totalBill: 10000,
      minimumDue: 500,
      dueDate: '2026-12-10',
      creditLimit: 50000,
      currentSpend: 10000,
      statementDay: 20,
      aprPercent: 42,
    },
  ];
  const ious: PersonalIouItem[] = [];

  const res = computeSafeToSpend(baseEssentials, loans, cards, ious);
  assert.equal(res.totalObligations, 40000);
  assert.equal(res.monthlyLeftover, 20000);
  assert.equal(res.safeDaily, Math.round(20000 / 30));
});

test('computeMinimumDueImpact shows 0 interest when bill is 0 and positive interest when unpaid', () => {
  const zero = computeMinimumDueImpact(0, 0, 42);
  assert.equal(zero.totalInterestPaid, 0);
  assert.equal(zero.monthsToClear, 0);

  const active = computeMinimumDueImpact(35000, 1750, 42, 15000);
  assert.ok(active.totalInterestPaid > 0);
  assert.ok(active.gstOnInterest > 0);
  assert.ok(active.partialInterestSaved > 0);
  assert.equal(active.partialRemaining, 20000);
});

test('computeTrueCostXRay computes GST, lost discount, and work hours', () => {
  const xray = computeTrueCostXRay(60000, 12, 500, 3000, 15, 80000, 160, 'No-Cost EMI');
  assert.ok(xray.gstOnInterest > 0);
  assert.ok(xray.extraRupeesPaid > 3500);
  assert.equal(xray.trueTotalCost, 60000 + xray.extraRupeesPaid);
  assert.ok(xray.compare24m.totalCost > xray.compare6m.totalCost);
  assert.ok(xray.totalHoursOfWork > 0);
});

test('computeCardUtilization flags >30% and computes exact earlyPayNeeded', () => {
  const card: CreditCardItem = {
    id: 'c1',
    cardName: 'ICICI',
    totalBill: 30000,
    minimumDue: 1500,
    dueDate: '2026-12-15',
    creditLimit: 50000,
    currentSpend: 30000,
    statementDay: 20,
    aprPercent: 42,
  };
  const util = computeCardUtilization(card);
  assert.equal(util.pct, 60);
  assert.equal(util.target30Spend, 15000);
  assert.equal(util.earlyPayNeeded, 15000);
  assert.equal(util.status, 'Danger');
});

test('computeEscapePlan differentiates Avalanche vs Snowball with APR compounding', () => {
  const cards: CreditCardItem[] = [
    {
      id: 'c1',
      cardName: 'High APR Card',
      totalBill: 40000,
      minimumDue: 2000,
      dueDate: '',
      creditLimit: 100000,
      currentSpend: 40000,
      statementDay: 15,
      aprPercent: 48,
    },
  ];
  const loans: BnplLoanItem[] = [
    {
      id: 'l1',
      provider: 'Low APR Loan',
      title: 'Laptop',
      monthlyAmount: 3000,
      remainingMonths: 5,
      dueDay: 10,
      interestRateApr: 12,
      bucket: 'Career & Skill',
    },
  ];

  const avalanche = computeEscapePlan(loans, cards, 'avalanche', 2000);
  const snowball = computeEscapePlan(loans, cards, 'snowball', 2000);

  assert.equal(avalanche.orderedDebts[0].id, 'c1');
  assert.equal(snowball.orderedDebts[0].id, 'l1');
  assert.ok(avalanche.accelMonths <= snowball.accelMonths);
  assert.ok(avalanche.monthsSaved > 0);
});

test('buildCollisionTimeline returns 12 months and flags high ratio months', () => {
  const loans: BnplLoanItem[] = [
    {
      id: 'l1',
      provider: 'Simpl',
      title: 'Bill',
      monthlyAmount: 25000,
      remainingMonths: 2,
      dueDay: 5,
      interestRateApr: 24,
      bucket: 'Lifestyle',
    },
  ];
  const timeline = buildCollisionTimeline(baseEssentials, loans, [], []);
  assert.equal(timeline.length, 12);
  assert.equal(timeline[0].status, 'Collision');
  assert.equal(timeline[2].status, 'Safe');
});

test('15-Day BNPL doubles monthly cashflow impact in Safe-to-Spend and timeline', () => {
  const biweekly: BnplLoanItem[] = [
    {
      id: 'l1',
      provider: 'Simpl',
      title: '15-Day BNPL',
      monthlyAmount: 2000,
      remainingMonths: 2,
      dueDay: 5,
      interestRateApr: 24,
      bucket: 'Lifestyle',
      billingCycle: '15-Day BNPL',
    },
  ];
  const safe = computeSafeToSpend(baseEssentials, biweekly, [], []);
  assert.equal(safe.monthlyLoanTotal, 4000);
  const timeline = buildCollisionTimeline(baseEssentials, biweekly, [], []);
  assert.equal(timeline[0].baseBills, 4000);
});
