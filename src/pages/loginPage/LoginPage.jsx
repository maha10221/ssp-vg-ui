import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ONBOARDING_BASE } from '../../config';
import Swal from 'sweetalert2'; // ✅ import swal

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrgOuid, setSelectedOrgOuid] = useState('');
  const [token, setToken] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [orgError, setOrgError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = { email: '', password: '' };
    let hasError = false;

    if (!email) {
      newErrors.email = 'Email address is required';
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
      hasError = true;
    }

    if (!password) {
      newErrors.password = 'Password is required';
      hasError = true;
    }

    setErrors(newErrors);
    if (hasError) return;

    setLoading(true);

    try {
      const response = await fetch(`${ONBOARDING_BASE}/api/public/spoc/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Invalid email or password');
      }

      // Print login response to console as requested
      console.log('Login Response:', data);

      // Store token
      sessionStorage.setItem('accessToken', data.result.accessToken);
      setToken(data.result.accessToken);
      setOrganizations(data.result.organizations || []);

      // If only one organization, maybe select it? But user asked for choice.
      setShowOrgModal(true);

    } catch (err) {
      // ❌ ERROR POPUP
      Swal.fire({
        icon: 'error',
        title: err.title,
        text: err.message,
        confirmButtonColor: '#0B1F3A'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    navigate('/');
  };

  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrgOuid) {
      setOrgError('Please select establishment');
      return;
    }

    setOrgError('');
    setModalLoading(true);
    try {
      const selectedOrg = organizations.find(org => org.ouid === selectedOrgOuid);

      // Store selected OUID and Name for persistence
      sessionStorage.setItem('selectedOrgOuid', selectedOrgOuid);
      sessionStorage.setItem('selectedOrgName', selectedOrg?.name || '');

      const response = await fetch(`${ONBOARDING_BASE}/api/get/establishment/details/by/ouid/${selectedOrgOuid}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch establishment details');
      }

      // Pass the selected organization and details to onboarding journey
      navigate('/onboarding', {
        state: {
          organization: selectedOrg?.name,
          establishmentDetails: data.result
        }
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: error.title,
        text: error.message,
        confirmButtonColor: '#0B1F3A',
        width: '320px'
      });
    } finally {
      setModalLoading(false);
    }
  };

  return (    
    <div className="min-h-screen flex flex-col bg-[#0b1e42] text-slate-100 font-sans antialiased ">
      <header className="bg-[#102138] border-b border-slate-800/50 h-20 flex items-center px-6 md:px-12 ">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={handleGoBack}>
            <div className="w-10 h-10 bg-[#c8a24f] rounded-lg flex items-center justify-center font-bold text-[#0b1e42] text-lg shadow-lg shadow-gold-500/10 transition-transform group-hover:scale-105">VG</div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-slate-100 leading-none">Validation Gateway</span>
              <span className="text-[10px] font-bold text-slate-500 tracking-wider mt-1 uppercase opacity-80">ICP - FEDERAL AUTHORITY</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 md:p-12 bg-[radial-gradient(circle_at_top,rgba(200,162,79,0.05)_0%,transparent_50%)] ">
        <div className="w-full max-w-md bg-slate-900/40 border border-gold-500 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500 ">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">Register Establishment</h1>
            <p className="text-slate-400 text-sm leading-relaxed">Register the Establishment by Logging In.</p>
          </div>

          <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate autoComplete="off">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-xs font-semibold text-slate-300 uppercase tracking-wider ml-1">Email</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-[#c8a24f]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <input
                  type="email"
                  id="email"
                  placeholder="name@establishment.ae"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  autoComplete="one-time-code"
                  className={`w-full bg-slate-800/30 border ${errors.email ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl py-3 pl-12 pr-4 text-white text-sm placeholder-slate-500 outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10`}
                />
              </div>
              {errors.email && <span className="text-[11px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{errors.email}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center ml-1">
                <label htmlFor="password" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" tabindex="-1" className="text-[11px] font-bold text-[#c8a24f] hover:text-[#b18e42] transition-colors uppercase tracking-wide">Forgot Password?</Link>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-[#c8a24f]">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  autoComplete="new-password"
                  className={`w-full bg-slate-800/30 border ${errors.password ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl py-3 pl-12 pr-12 text-white text-sm placeholder-slate-500 outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10`}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  tabIndex="-1"
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <span className="text-[11px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="w-full bg-[#c8a24f] hover:bg-[#b18e42] text-[#0b1e42] font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-[#c8a24f]/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Logging in...</span>
                </>
              ) : 'Sign in'}
            </button>
          </form>
        </div>
      </main>

      {showOrgModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Select Establishment</h1>
              <p className="text-slate-400 text-sm">Please choose the establishment you want to access.</p>
            </div>

            <form className="flex flex-col gap-6" onSubmit={handleOrgSubmit}>
              <div className="flex flex-col gap-2">
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-[#c8a24f]">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  </div>
                  <select
                    id="organization"
                    value={selectedOrgOuid}
                    onChange={(e) => {
                      setSelectedOrgOuid(e.target.value);
                      setOrgError('');
                    }}
                    className={`w-full appearance-none bg-slate-800/30 border ${orgError ? 'border-red-500/50' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl py-3 pl-12 pr-10 text-white text-sm outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10 cursor-pointer`}
                  >
                    <option value="" disabled className="bg-slate-900">Select Establishment</option>
                    {organizations.map(org => (
                      <option key={org.ouid} value={org.ouid} className="bg-slate-900">{org.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 group-hover:text-slate-300 transition-colors">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>
                </div>
                {orgError && <span className="text-[11px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{orgError}</span>}
              </div>

              <button
                type="submit"
                className="w-full bg-[#c8a24f] hover:bg-[#b18e42] text-[#0b1e42] font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-[#c8a24f]/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
                disabled={modalLoading}
              >
                {modalLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Fetching details...</span>
                  </>
                ) : 'Continue'}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-slate-900/50 border-t border-slate-800/50 py-6 px-6 text-center">
        <div className="text-[10px] font-bold text-slate-500 tracking-[0.2em] uppercase">
          VALIDATION GATEWAY  · © FEDERAL AUTHORITY
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;