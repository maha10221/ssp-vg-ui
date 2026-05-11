import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter , Routes, Route, useLocation } from 'react-router-dom';
import './App.css';

// Lazy load pages
const LandingPage = lazy(() => import('./pages/landingPage/LandingPage'));
const RegisterPage = lazy(() => import('./pages/registerPage/RegisterPage'));
const LoginPage = lazy(() => import('./pages/loginPage/LoginPage'));
const ForgotPasswordPage = lazy(() => import('./pages/loginPage/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/loginPage/ResetPasswordPage'));
const SelectOrganizationPage = lazy(() => import('./pages/selectOrganizationPage/SelectOrganizationPage'));
const DashboardPage = lazy(() => import('./pages/dashboardPage/DashboardPage'));
const OnboardingJourneyPage = lazy(() => import('./pages/onboardingJourneyPage/OnboardingJourneyPage'));

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const PageLoader = () => (
  <div className="page-loader">
    <div className="loader-spinner"></div>
  </div>
);

function App() {
  return (
    <BrowserRouter basename="/ServiceProviderOnboarding">
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/select-organization" element={<SelectOrganizationPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/onboarding" element={<OnboardingJourneyPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
