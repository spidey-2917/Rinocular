import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RadarProvider } from './context/RadarContext';
import { LandingPage } from './pages/LandingPage';

const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardHubPage = lazy(() =>
  import('./pages/DashboardHubPage').then((m) => ({ default: m.DashboardHubPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsOfServicePage }))
);

const RouteFallback = () => (
  <div className="min-h-screen w-full bg-[#050507] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/50">
    Loading Rinocular...
  </div>
);

export function App() {
  return (
    <RadarProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/app" element={<DashboardHubPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </RadarProvider>
  );
}

export default App;
