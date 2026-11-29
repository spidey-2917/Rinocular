import type {
  BnplLoanItem,
  CreditCardItem,
  EssentialsProfile,
  PersonalIouItem,
  TrapMeta,
} from '../types/radar';

export const TRAPS_METADATA: TrapMeta[] = [
  {
    id: 1,
    code: '01',
    shortTitle: 'Debt Inbox & Collision Radar',
    trapName: 'Scattered BNPL & App Loans',
    counterModule: 'Unified Debt Inbox & Future Collision Radar',
    tagline: 'Spot overlapping BNPL & EMI bills 6–12 months before they collide.',
    badge: '6–12M TIMELINE',
  },
  {
    id: 2,
    code: '02',
    shortTitle: 'Minimum-Due Danger Meter',
    trapName: 'Credit Card "Minimum Due" Illusion',
    counterModule: 'Minimum-Due Danger Meter & Freeze Alert',
    tagline: 'See the hidden 36%–55% APR penalty triggered the moment you skip full pay.',
    badge: 'INTEREST SHIELD',
  },
  {
    id: 3,
    code: '03',
    shortTitle: 'True-Cost EMI X-Ray',
    trapName: 'Fake "No-Cost" & Long-Tenure EMIs',
    counterModule: '3-Second True-Cost EMI X-Ray',
    tagline: 'Reveal lost discounts, 18% GST on hidden interest, and hours of work.',
    badge: 'PRE-CHECKOUT',
  },
  {
    id: 4,
    code: '04',
    shortTitle: 'RBI Whitelist Shield',
    trapName: 'Loan App Dark Patterns & 7-Day Apps',
    counterModule: 'RBI Lender Whitelist Shield',
    tagline: 'Verify RBI-regulated lenders in 2 seconds before sharing PAN or Aadhaar.',
    badge: 'SCAM CHECKER',
  },
  {
    id: 5,
    shortTitle: 'Personal IOU Tracker',
    code: '05',
    trapName: 'Informal Friend & Family Debt',
    counterModule: 'Private Personal IOU Tracker',
    tagline: 'Keep 0% personal promises inside your survival budget with milestone splits.',
    badge: 'TRUST LEDGER',
  },
  {
    id: 6,
    code: '06',
    shortTitle: 'Escape Engine & Wealth Flip',
    trapName: 'Loan-to-Pay-Loan Spiral & Zero Buffer',
    counterModule: 'Essentials Shield, Escape Engine & Wealth Flip',
    tagline: 'Protect rent & food first, crush EMIs one-by-one, flip cash to savings.',
    badge: 'ESCAPE ROADMAP',
  },
  {
    id: 7,
    code: '07',
    shortTitle: 'Survival vs. Fee Leak Detector',
    trapName: 'Career & Survival Disguised Loans',
    counterModule: 'Survival vs. Lifestyle Fee Detector',
    tagline: 'Expose 2%–3% rent-on-credit platform leaks and EdTech disguised loans.',
    badge: 'FEE LEAK AUDIT',
  },
  {
    id: 8,
    code: '08',
    shortTitle: 'Live Credit Health Meter',
    trapName: 'Silent Credit Score Damage',
    counterModule: 'Live Credit Health Meter (<30% Rule)',
    tagline: 'Exact ₹ early-pay amount before statement day to protect your CIBIL score.',
    badge: 'CIBIL GUARD',
  },
];

export function formatINR(value: number): string {
  const rounded = Math.round(value);
  return '₹' + rounded.toLocaleString('en-IN');
}

export function formatOrdinalDay(day: number): string {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export interface ParsedSmsBill {
  provider: string;
  amount: number;
  dueDay: number;
  title: string;
}

export function parseSmsBillText(raw: string): ParsedSmsBill | null {
  const text = raw.trim();
  if (!text) return null;

  const providers = ['Simpl', 'LazyPay', 'Amazon Pay Later', 'Flipkart Pay Later', 'Slice', 'HDFC', 'ICICI', 'CRED'];
  const foundProvider =
    providers.find((p) => text.toLowerCase().includes(p.toLowerCase())) || 'BNPL / App Bill';

  // Match Rs. / INR / ₹ amounts
  const amtMatch = text.match(/(?:rs\.?|inr|₹)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
  const amount = amtMatch ? Math.round(parseFloat(amtMatch[1].replace(/,/g, ''))) : 2450;

  // Match day like "on 5th", "due 12 Dec", "due on 05"
  const dayMatch = text.match(/(?:due(?:\s+on)?|by|on)\s+(\d{1,2})(?:st|nd|rd|th)?/i);
  let dueDay = dayMatch ? parseInt(dayMatch[1], 10) : 5;
  if (dueDay < 1 || dueDay > 28) dueDay = 5;

  return {
    provider: foundProvider,
    amount,
    dueDay,
    title: `${foundProvider} Bill`,
  };
}

export function computeSafeToSpend(
  essentials: EssentialsProfile,
  loans: BnplLoanItem[],
  cards: CreditCardItem[],
  ious: PersonalIouItem[]
) {
  const activeLoans = loans.filter((l) => !l.killed);
  const fixedEssentials =
    essentials.rentOrHostel + essentials.foodAndGroceries + essentials.utilitiesAndCommute;
  const monthlyLoanTotal = activeLoans.reduce(
    (sum, l) =>
      sum +
      l.monthlyAmount * (l.billingCycle === '15-Day BNPL' ? 2 : 1) +
      (l.convenienceFeeMonthly || 0),
    0
  );
  const monthlyCardCommitments = cards.reduce((sum, c) => sum + c.totalBill, 0);
  const monthlyIouCommitments = ious.reduce((sum, i) => {
    const rem = Math.max(0, i.totalBorrowed - i.paidSoFar);
    return sum + (rem > 0 ? Math.ceil(rem / Math.max(1, i.milestonesTotal)) : 0);
  }, 0);

  const totalObligations =
    fixedEssentials + monthlyLoanTotal + monthlyIouCommitments + monthlyCardCommitments;
  const monthlyLeftover = essentials.monthlyIncome - totalObligations;
  const safeDaily = Math.max(0, Math.round(monthlyLeftover / 30));

  return {
    fixedEssentials,
    monthlyLoanTotal,
    monthlyCardCommitments,
    monthlyIouCommitments,
    totalObligations,
    monthlyLeftover,
    safeDaily,
  };
}

export interface MonthCollisionPoint {
  monthLabel: string;
  monthIndex: number;
  baseBills: number;
  whatIfExtra: number;
  totalWithWhatIf: number;
  incomeRatio: number; // 0..100+
  status: 'Safe' | 'Caution' | 'Collision';
}

export function buildCollisionTimeline(
  essentials: EssentialsProfile,
  loans: BnplLoanItem[],
  cards: CreditCardItem[],
  ious: PersonalIouItem[],
  whatIfMonthly = 0,
  whatIfMonths = 0
): MonthCollisionPoint[] {
  const activeLoans = loans.filter((l) => !l.killed);
  const now = new Date();
  const points: MonthCollisionPoint[] = [];

  // Disposable capacity after rent, food, utilities
  const fixedEssentials =
    essentials.rentOrHostel + essentials.foodAndGroceries + essentials.utilitiesAndCommute;
  const disposableForDebt = Math.max(1, essentials.monthlyIncome - fixedEssentials);

  for (let m = 0; m < 12; m++) {
    const d = new Date(now.getFullYear(), now.getMonth() + m, 1);
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });

    let baseBills = 0;
    for (const loan of activeLoans) {
      if (m < loan.remainingMonths) {
        baseBills +=
          loan.monthlyAmount * (loan.billingCycle === '15-Day BNPL' ? 2 : 1) +
          (loan.convenienceFeeMonthly || 0);
      }
    }
    if (m === 0) {
      baseBills += cards.reduce((s, c) => s + c.totalBill, 0);
    }
    for (const iou of ious) {
      const rem = Math.max(0, iou.totalBorrowed - iou.paidSoFar);
      if (rem > 0 && m < iou.milestonesTotal) {
        baseBills += Math.ceil(rem / iou.milestonesTotal);
      }
    }

    const extra = m < whatIfMonths ? whatIfMonthly : 0;
    const total = Math.round(baseBills + extra);
    const incomeRatio =
      essentials.monthlyIncome <= 0
        ? total > 0
          ? 100
          : 0
        : Math.round((total / disposableForDebt) * 100);

    let status: 'Safe' | 'Caution' | 'Collision' = 'Safe';
    if (incomeRatio >= 65) status = 'Collision';
    else if (incomeRatio >= 38) status = 'Caution';

    points.push({
      monthLabel: label,
      monthIndex: m,
      baseBills: Math.round(baseBills),
      whatIfExtra: Math.round(extra),
      totalWithWhatIf: total,
      incomeRatio,
      status,
    });
  }
  return points;
}

export function computeDaysUntilDate(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function formatDurationMonthsAndDays(months: number): string {
  if (months <= 0) return '0 days';
  const days = months * 30;
  return `${months} ${months === 1 ? 'month' : 'months'} (~${days} days)`;
}

export function computeMinimumDueImpact(
  totalBill: number,
  minimumDue: number,
  aprPercent: number,
  partialPayAmount = 0
) {
  const safeTotal = Math.max(0, totalBill);
  const safeMin = Math.min(safeTotal, Math.max(0, minimumDue));
  const unpaidBalance = Math.max(0, safeTotal - safeMin);
  const monthlyRate = Math.max(0.01, aprPercent / 100 / 12);

  // Simulate paying only 5% minimum each month (min ₹500) until balance clears (capped 60m)
  let balance = unpaidBalance;
  let totalInterestBase = 0;
  let monthsToClear = 0;
  while (balance > 50 && monthsToClear < 60) {
    const interest = balance * monthlyRate;
    totalInterestBase += interest;
    const payment = Math.max(Math.min(balance + interest, 500), (balance + interest) * 0.05);
    balance = Math.max(0, balance + interest * 1.18 - payment);
    monthsToClear++;
  }

  const gstOnInterest = Math.round(totalInterestBase * 0.18);
  const totalInterestPaid = Math.round(totalInterestBase + gstOnInterest);

  // Damage-control partial payment simulation (e.g., Pay Max ₹15,000 today)
  const safePartial = Math.min(safeTotal, Math.max(safeMin, partialPayAmount));
  let pBalance = Math.max(0, safeTotal - safePartial);
  let partialInterest = 0;
  let partialMonths = 0;
  const fixedRecoveryPay = Math.max(2500, Math.round(safePartial * 0.35));
  while (pBalance > 50 && partialMonths < 60) {
    const interest = pBalance * monthlyRate;
    partialInterest += interest * 1.18;
    pBalance = Math.max(0, pBalance + interest * 1.18 - fixedRecoveryPay);
    partialMonths++;
  }

  return {
    unpaidBalance,
    interestOnly: Math.round(totalInterestBase),
    gstOnInterest,
    totalInterestPaid,
    monthsToClear,
    totalPaidWithMinimums: Math.round(safeMin + unpaidBalance + totalInterestPaid),
    newSwipePenaltyPer10k: Math.round(10000 * monthlyRate * 1.18),
    partialRemaining: Math.max(0, safeTotal - safePartial),
    partialExtraInterest: Math.round(partialInterest),
    partialInterestSaved: Math.max(0, Math.round(totalInterestPaid - partialInterest)),
    partialMonths,
  };
}

export function computeTrueCostXRay(
  itemPrice: number,
  months: number,
  processingFee: number,
  lostInstantDiscount: number,
  assumedHiddenApr: number,
  monthlyIncome: number,
  monthlyHoursWorked: number,
  emiType: 'No-Cost EMI' | 'Standard EMI' = 'No-Cost EMI'
) {
  const safeMonths = Math.max(1, months);
  const monthlyRate = assumedHiddenApr / 100 / 12;
  // Exact Indian bank reducing-balance EMI formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
  const calcReducingInterest = (p: number, m: number) => {
    if (p <= 0 || m <= 1 || monthlyRate <= 0) return 0;
    const factor = Math.pow(1 + monthlyRate, m);
    const emi = (p * monthlyRate * factor) / (factor - 1);
    return Math.max(0, emi * m - p);
  };

  const totalInterestRaw = calcReducingInterest(itemPrice, safeMonths);
  const gstOnInterest = totalInterestRaw * 0.18;
  const gstOnProcessing = processingFee * 0.18;
  const interestPaidByUser = emiType === 'Standard EMI' ? totalInterestRaw : 0;

  const extraRupeesPaid = Math.round(
    lostInstantDiscount + processingFee + gstOnProcessing + interestPaidByUser + gstOnInterest
  );
  const trueTotalCost = Math.round(itemPrice + extraRupeesPaid);
  const effectiveMonthlyOutflow = Math.round(
    (itemPrice + interestPaidByUser + gstOnInterest) / safeMonths +
      (processingFee + gstOnProcessing) / safeMonths
  );

  const hourlyWage = monthlyIncome > 0 ? Math.max(1, monthlyIncome / Math.max(1, monthlyHoursWorked)) : 0;
  const extraHoursOfWork = hourlyWage > 0 ? +(extraRupeesPaid / hourlyWage).toFixed(1) : 0;
  const totalHoursOfWork = hourlyWage > 0 ? +(trueTotalCost / hourlyWage).toFixed(1) : 0;

  // Compare 6m vs 24m
  const calcFor = (m: number) => {
    const intRaw = calcReducingInterest(itemPrice, m);
    const gst = intRaw * 0.18;
    const userInt = emiType === 'Standard EMI' ? intRaw : 0;
    const extra = Math.round(lostInstantDiscount + processingFee * 1.18 + userInt + gst);
    return {
      months: m,
      monthlyEmi: Math.round((itemPrice + userInt + gst) / m),
      extraPaid: extra,
      totalCost: Math.round(itemPrice + extra),
    };
  };

  return {
    extraRupeesPaid,
    trueTotalCost,
    effectiveMonthlyOutflow,
    gstOnInterest: Math.round(gstOnInterest),
    extraHoursOfWork,
    totalHoursOfWork,
    compare6m: calcFor(6),
    compare24m: calcFor(24),
  };
}

export function computeCardUtilization(card: CreditCardItem) {
  const limit = Math.max(1, card.creditLimit);
  const pct = Math.round((card.currentSpend / limit) * 100);
  const target30Spend = Math.floor(limit * 0.3);
  const earlyPayNeeded = Math.max(0, Math.round(card.currentSpend - target30Spend));

  let status: 'Healthy' | 'Warning' | 'Danger' = 'Healthy';
  if (pct > 50) status = 'Danger';
  else if (pct > 30) status = 'Warning';

  return { pct, target30Spend, earlyPayNeeded, status };
}

export function computeEscapePlan(
  loans: BnplLoanItem[],
  cards: CreditCardItem[],
  strategy: 'avalanche' | 'snowball',
  extraMonthly: number
) {
  const debts = [
    ...loans
      .filter((l) => !l.killed && l.monthlyAmount * l.remainingMonths > 0)
      .map((l) => ({
        id: l.id,
        name: `${l.provider} — ${l.title}`,
        balance: Math.round(l.monthlyAmount * l.remainingMonths),
        monthlyMin: l.monthlyAmount,
        apr: l.interestRateApr,
        type: 'BNPL / EMI' as const,
      })),
    ...cards
      .filter((c) => c.totalBill > 0)
      .map((c) => ({
        id: c.id,
        name: c.cardName,
        balance: c.totalBill,
        monthlyMin: Math.max(500, c.minimumDue),
        apr: c.aprPercent,
        type: 'Credit Card' as const,
      })),
  ];

  const sorted = [...debts].sort((a, b) =>
    strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance
  );

  // Simulate month-by-month compounding APR payoff so Avalanche vs Snowball differ accurately
  const simulatePayoffMonths = (ordered: typeof sorted, extra: number): number => {
    if (ordered.length === 0) return 0;
    const balances = ordered.map((d) => d.balance);
    const mins = ordered.map((d) => d.monthlyMin);
    const rates = ordered.map((d) => Math.max(0, d.apr) / 100 / 12);
    let months = 0;
    const maxMonths = 120;

    while (balances.some((b) => b > 1) && months < maxMonths) {
      months++;
      // Apply monthly interest
      for (let i = 0; i < balances.length; i++) {
        if (balances[i] > 0) {
          balances[i] += balances[i] * rates[i];
        }
      }
      // Pay minimums first; any freed minimums from cleared debts roll into snowball/avalanche pool
      let pool = extra;
      for (let i = 0; i < balances.length; i++) {
        if (balances[i] <= 0) {
          pool += mins[i];
        } else {
          const pay = Math.min(balances[i], mins[i]);
          balances[i] -= pay;
          if (mins[i] > pay) {
            pool += mins[i] - pay;
          }
        }
      }
      // Apply remaining pool to highest-priority active debt(s)
      for (let i = 0; i < balances.length && pool > 0; i++) {
        if (balances[i] > 0) {
          const pay = Math.min(balances[i], pool);
          balances[i] -= pay;
          pool -= pay;
        }
      }
    }
    return months;
  };

  const totalDebt = sorted.reduce((s, d) => s + d.balance, 0);
  const totalBaseMonthly = Math.max(
    1,
    sorted.reduce((s, d) => s + d.monthlyMin, 0)
  );
  const baseMonths = simulatePayoffMonths(sorted, 0);
  const accelMonths = simulatePayoffMonths(sorted, Math.max(0, extraMonthly));
  const monthsSaved = Math.max(0, baseMonths - accelMonths);

  const targetDate = new Date();
  targetDate.setMonth(targetDate.getMonth() + accelMonths);
  const debtFreeLabel =
    totalDebt === 0
      ? 'Already Debt-Free'
      : targetDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return {
    orderedDebts: sorted,
    totalDebt,
    totalBaseMonthly,
    baseMonths,
    accelMonths,
    monthsSaved,
    debtFreeLabel,
  };
}
