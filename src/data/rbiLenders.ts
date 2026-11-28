export interface RbiLenderEntry {
  id: string;
  appName: string;
  regulatedEntity: string;
  category: 'NBFC' | 'Bank' | 'Co-Lending NBFC' | 'Unverified / High-Risk';
  status: 'VERIFIED' | 'UNVERIFIED';
  registrationHint: string;
  notes: string;
  aliases: string[];
}

export const RBI_LENDERS: RbiLenderEntry[] = [
  {
    id: 'rbi-1',
    appName: 'KreditBee',
    regulatedEntity: 'Krazybee Services Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC-ND',
    notes: 'Discloses KFS (Key Fact Statement) & regulated grievance officer.',
    aliases: ['kreditbee', 'krazybee'],
  },
  {
    id: 'rbi-2',
    appName: 'NAVI',
    regulatedEntity: 'Navi Finserv Limited',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Listed in RBI DLA directory with transparent APR disclosure.',
    aliases: ['navi', 'navi finserv'],
  },
  {
    id: 'rbi-3',
    appName: 'Paytm Postpaid / Personal Loan',
    regulatedEntity: 'Aditya Birla Finance / Hero FinCorp / SMFG India Credit',
    category: 'Co-Lending NBFC',
    status: 'VERIFIED',
    registrationHint: 'LSP partnered with RBI-Regulated REs',
    notes: 'Verify the exact sanctioning NBFC on your Key Fact Statement.',
    aliases: ['paytm', 'paytm postpaid'],
  },
  {
    id: 'rbi-4',
    appName: 'Amazon Pay Later',
    regulatedEntity: 'Axio (CapFloat Financial Services) / IDFC FIRST Bank',
    category: 'Co-Lending NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC + Scheduled Bank',
    notes: 'Official co-lending partner disclosed during activation.',
    aliases: ['amazon', 'amazon pay later', 'axio', 'capfloat'],
  },
  {
    id: 'rbi-5',
    appName: 'Flipkart Pay Later',
    regulatedEntity: 'IDFC FIRST Bank / Axis Bank',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'Backed directly by RBI-licensed commercial banks.',
    aliases: ['flipkart', 'flipkart pay later'],
  },
  {
    id: 'rbi-6',
    appName: 'LazyPay',
    regulatedEntity: 'PayU Finance India Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Credit facility issued by PayU Finance India.',
    aliases: ['lazypay', 'payu', 'payu finance'],
  },
  {
    id: 'rbi-7',
    appName: 'CRED Cash',
    regulatedEntity: 'IDFC FIRST Bank / LiquiLoans / Credit Saison India',
    category: 'Co-Lending NBFC',
    status: 'VERIFIED',
    registrationHint: 'LSP with RBI Regulated Entities',
    notes: 'Always review the lending partner KFS before accepting.',
    aliases: ['cred', 'cred cash'],
  },
  {
    id: 'rbi-8',
    appName: 'Fibe (EarlySalary)',
    regulatedEntity: 'Social Worth Technologies / EarlySalary Services Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Regulated digital lender on the RBI DLA portal.',
    aliases: ['fibe', 'earlysalary'],
  },
  {
    id: 'rbi-9',
    appName: 'CASHe',
    regulatedEntity: 'Bhanix Finance and Investment Limited',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Watch high short-term APRs even on regulated apps.',
    aliases: ['cashe', 'bhanix'],
  },
  {
    id: 'rbi-10',
    appName: 'mPokket',
    regulatedEntity: 'Mpokket Financial Services Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Student-focused NBFC; verify tenure & processing fee in KFS.',
    aliases: ['mpokket'],
  },
  {
    id: 'rbi-11',
    appName: 'Slice',
    regulatedEntity: 'Quadrillion Finance / North East Small Finance Bank',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Small Finance Bank / NBFC',
    notes: 'Merged into North East Small Finance Bank.',
    aliases: ['slice', 'quadrillion'],
  },
  {
    id: 'rbi-12',
    appName: 'Simpl',
    regulatedEntity: 'One Sigma Technologies (BNPL Facilitator)',
    category: 'Co-Lending NBFC',
    status: 'VERIFIED',
    registrationHint: 'Check merchant-level RE disclosure',
    notes: 'Verify late-fee caps and whether a specific credit line uses a partner NBFC.',
    aliases: ['simpl'],
  },
  {
    id: 'rbi-13',
    appName: 'HDFC Bank / PayZapp',
    regulatedEntity: 'HDFC Bank Ltd.',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'RBI-licensed Scheduled Commercial Bank.',
    aliases: ['hdfc', 'hdfc bank', 'payzapp'],
  },
  {
    id: 'rbi-14',
    appName: 'ICICI Bank / iMobile',
    regulatedEntity: 'ICICI Bank Ltd.',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'RBI-licensed Scheduled Commercial Bank.',
    aliases: ['icici', 'icici bank', 'imobile'],
  },
  {
    id: 'rbi-15',
    appName: 'SBI / YONO / SBI Card',
    regulatedEntity: 'State Bank of India / SBI Cards & Payment Services',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'RBI-licensed Scheduled Commercial Bank.',
    aliases: ['sbi', 'yono', 'sbi card'],
  },
  {
    id: 'rbi-16',
    appName: 'Axis Bank / Freecharge',
    regulatedEntity: 'Axis Bank Ltd.',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'RBI-licensed Scheduled Commercial Bank.',
    aliases: ['axis', 'axis bank', 'freecharge'],
  },
  {
    id: 'rbi-17',
    appName: 'Kotak Mahindra Bank / 811',
    regulatedEntity: 'Kotak Mahindra Bank Ltd.',
    category: 'Bank',
    status: 'VERIFIED',
    registrationHint: 'Scheduled Commercial Bank',
    notes: 'RBI-licensed Scheduled Commercial Bank.',
    aliases: ['kotak', 'kotak 811'],
  },
  {
    id: 'rbi-18',
    appName: 'Bajaj Finserv',
    regulatedEntity: 'Bajaj Finance Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC-ICC',
    notes: 'Verify KFS for processing fees and insurance add-ons.',
    aliases: ['bajaj', 'bajaj finserv', 'bajaj emi'],
  },
  {
    id: 'rbi-19',
    appName: 'MoneyView',
    regulatedEntity: 'Whizdm Finance Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Listed in RBI DLA directory with KFS disclosure.',
    aliases: ['moneyview', 'money view', 'whizdm'],
  },
  {
    id: 'rbi-20',
    appName: 'Kissht / Ring',
    regulatedEntity: 'Si Creva Capital Services Pvt. Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'Check KFS for processing fees & short-tenure APR.',
    aliases: ['kissht', 'ring', 'si creva'],
  },
  {
    id: 'rbi-21',
    appName: 'Tata Neu / Tata Capital',
    regulatedEntity: 'Tata Capital Ltd.',
    category: 'NBFC',
    status: 'VERIFIED',
    registrationHint: 'RBI Registered NBFC',
    notes: 'RBI-regulated NBFC.',
    aliases: ['tata', 'tata capital', 'tata neu'],
  },
  {
    id: 'rbi-22',
    appName: 'Fi Money / Jupiter',
    regulatedEntity: 'Federal Bank / Amica Finance',
    category: 'Co-Lending NBFC',
    status: 'VERIFIED',
    registrationHint: 'Partnered with Federal Bank & RBI NBFCs',
    notes: 'Verify partner bank/NBFC on the loan agreement.',
    aliases: ['fi', 'fi money', 'jupiter'],
  },
  {
    id: 'risk-1',
    appName: 'RupeeFast / CashBox 7-Day',
    regulatedEntity: 'No RBI Regulated Entity Found',
    category: 'Unverified / High-Risk',
    status: 'UNVERIFIED',
    registrationHint: 'Missing from RBI DLA Whitelist',
    notes: 'Known 7-day predatory pattern: asks contact/gallery permissions & harasses contacts.',
    aliases: ['rupeefast', 'cashbox', '7-day', 'instant rupee', 'cashking'],
  },
  {
    id: 'risk-2',
    appName: 'QuickRupee Pro / FlashLoan',
    regulatedEntity: 'Unregistered Overseas / Rebranded APK',
    category: 'Unverified / High-Risk',
    status: 'UNVERIFIED',
    registrationHint: 'No valid NBFC CIN or KFS',
    notes: 'Do NOT upload PAN, Aadhaar, or selfie. Report immediately on 1930 or RBI Sachet.',
    aliases: ['quickrupee', 'flashloan', 'rupeepro', 'speedloan'],
  },
];

export function checkLenderWhitelist(query: string): {
  exactOrBest: RbiLenderEntry | null;
  status: 'VERIFIED' | 'UNVERIFIED' | 'IDLE';
  matches: RbiLenderEntry[];
} {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { exactOrBest: null, status: 'IDLE', matches: RBI_LENDERS.slice(0, 6) };
  }

  const matches = RBI_LENDERS.filter(
    (item) =>
      item.appName.toLowerCase().includes(q) ||
      item.regulatedEntity.toLowerCase().includes(q) ||
      item.aliases.some((a) => a.includes(q) || q.includes(a))
  );

  if (matches.length > 0) {
    return {
      exactOrBest: matches[0],
      status: matches[0].status,
      matches,
    };
  }

  // Any unknown app not in the RBI DLA directory triggers a high-caution Red warning
  return {
    exactOrBest: {
      id: 'unknown',
      appName: query.trim(),
      regulatedEntity: 'Not found in seeded RBI DLA Whitelist',
      category: 'Unverified / High-Risk',
      status: 'UNVERIFIED',
      registrationHint: 'Unverified Lender — Do Not Share PAN / Aadhaar',
      notes:
        'If this app is not backed by an RBI-registered Bank or NBFC on sachet.rbi.org.in, do not grant contacts/storage access or pay upfront fees.',
      aliases: [],
    },
    status: 'UNVERIFIED',
    matches: [],
  };
}
