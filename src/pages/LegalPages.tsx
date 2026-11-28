import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';

export const PrivacyPolicyPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-[#050507] text-white px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <BrandLogo size="md" onClick={() => navigate('/')} />
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        </div>

        <div className="space-y-4">
          <h1 className="font-display text-3xl font-semibold">Privacy Policy</h1>
          <p className="text-xs text-white/50">Last updated: November 2026 · Rinocular (Silent Debt Radar V1)</p>

          <div className="space-y-4 text-sm leading-relaxed text-white/75">
            <p>
              Rinocular is a zero-automation financial planning tool. We never ask for your bank passwords, UPI PINs, OTPs, or read-only email OAuth access.
            </p>
            <h2 className="text-base font-semibold text-white pt-2">1. Information We Collect</h2>
            <p>
              In <strong>Local Mode</strong>, all income, essentials, BNPL, credit card, and personal IOU entries remain strictly in your browser&apos;s localStorage on your device. If you choose to sign in with Google or Email via Supabase, we store only your authentication email/name and your encrypted-in-transit financial planning state so you can sync across devices.
            </p>
            <h2 className="text-base font-semibold text-white pt-2">2. How We Use Data</h2>
            <p>
              Your entries are used solely to compute your Safe-to-Spend balance, Future Collision Radar, EMI X-Ray, and debt payoff plans inside the application. We do not sell, rent, or share your data with third-party advertisers or lenders.
            </p>
            <h2 className="text-base font-semibold text-white pt-2">3. Your Control &amp; Deletion</h2>
            <p>
              You can export your data as JSON or permanently wipe all local data at any time from the Profile menu inside the dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full bg-[#050507] text-white px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <BrandLogo size="md" onClick={() => navigate('/')} />
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        </div>

        <div className="space-y-4">
          <h1 className="font-display text-3xl font-semibold">Terms of Service</h1>
          <p className="text-xs text-white/50">Last updated: November 2026 · Rinocular (Silent Debt Radar V1)</p>

          <div className="space-y-4 text-sm leading-relaxed text-white/75">
            <h2 className="text-base font-semibold text-white pt-2">1. Educational &amp; Budgeting Tool</h2>
            <p>
              Rinocular provides client-side financial calculators and budgeting estimates for educational and personal planning purposes only. It does not constitute regulated financial, tax, or legal advice.
            </p>
            <h2 className="text-base font-semibold text-white pt-2">2. Verify Official Lender Terms</h2>
            <p>
              Always verify exact APRs, GST, processing fees, and due dates on your bank or NBFC&apos;s official Key Fact Statement (KFS) and check lender registration on sachet.rbi.org.in.
            </p>
            <h2 className="text-base font-semibold text-white pt-2">3. Availability</h2>
            <p>
              The service is provided &ldquo;as is&rdquo; without warranties of any kind. You are responsible for maintaining backups of local-mode data using the built-in JSON export feature.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
