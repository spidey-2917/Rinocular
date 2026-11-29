export type TrapId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type SpendingBucket = 'Survival' | 'Career & Skill' | 'Lifestyle';

export type BnplProvider =
  | 'Simpl'
  | 'LazyPay'
  | 'Amazon Pay Later'
  | 'Flipkart Pay Later'
  | 'Slice'
  | 'Custom';

export interface BnplLoanItem {
  id: string;
  provider: BnplProvider | string;
  title: string;
  monthlyAmount: number;
  remainingMonths: number;
  dueDay: number; // 1..28
  interestRateApr: number;
  bucket: SpendingBucket;
  billingCycle?: '15-Day BNPL' | 'Monthly EMI';
  convenienceFeeMonthly?: number; // for Trap 7 Rent-on-Credit / intermediary fees
  isRentOnCredit?: boolean;
  killed?: boolean;
}

export interface CreditCardItem {
  id: string;
  cardName: string;
  totalBill: number;
  minimumDue: number;
  dueDate: string; // YYYY-MM-DD
  creditLimit: number;
  currentSpend: number;
  statementDay: number; // 1..28
  aprPercent: number; // 36..55
  frozen?: boolean;
}

export interface PersonalIouItem {
  id: string;
  personName: string;
  relation: 'Friend' | 'Roommate' | 'Family' | 'Colleague';
  totalBorrowed: number;
  paidSoFar: number;
  targetDate: string;
  milestonesTotal: number;
  note?: string;
}

export interface EssentialsProfile {
  monthlyIncome: number;
  rentOrHostel: number;
  foodAndGroceries: number;
  utilitiesAndCommute: number;
  emergencyBufferSaved: number;
  emergencyBufferTarget: number;
  monthlyHoursWorked: number; // used to compute "hours of work" in Trap 3
}

export interface UserSession {
  signedIn: boolean;
  firstName: string;
  lastName: string;
  email: string;
  provider: 'email' | 'google' | 'apple';
  onboardingCompleted: boolean;
}

export interface TrapMeta {
  id: TrapId;
  code: string;
  shortTitle: string;
  trapName: string;
  counterModule: string;
  tagline: string;
  badge: string;
}
