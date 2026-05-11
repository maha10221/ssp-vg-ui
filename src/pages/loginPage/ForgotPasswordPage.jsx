import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forgotPassword } from '../../services/api';
import Swal from 'sweetalert2';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Email address is required');
      return;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const data = await forgotPassword(email);

      Swal.fire({
        icon: 'success',
        title: data.title || 'Request Processed',
        text: data.message,
        confirmButtonColor: '#b87414ff',
      }).then(() => {
        navigate('/login');
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: err.title || 'Request Failed',
        text: err.message,
        confirmButtonColor: '#d33',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1e42] text-slate-100 font-sans antialiased">
      <header className="bg-[#102138] border-b border-slate-800/50 h-20 flex items-center px-6 md:px-12">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/login')}>
            <div className="w-10 h-10 bg-[#c8a24f] rounded-lg flex items-center justify-center font-bold text-[#0b1e42] text-lg shadow-lg shadow-gold-500/10 transition-transform group-hover:scale-105">VG</div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-slate-100 leading-none">Validation Gateway</span>
              <span className="text-[10px] font-bold text-slate-500 tracking-wider mt-1 uppercase opacity-80">ICP - FEDERAL AUTHORITY</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 md:p-12 bg-[radial-gradient(circle_at_top,rgba(200,162,79,0.05)_0%,transparent_50%)]">
        <div className="w-full max-w-md bg-slate-900/40 border border-gold-500 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">Forgot Password</h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-[280px] mx-auto">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate autoComplete="off">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Email address</label>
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
                    if (error) setError('');
                  }}
                  autoComplete="one-time-code"
                  className={`w-full bg-slate-800/30 border ${error ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl py-3 pl-12 pr-4 text-white text-sm placeholder-slate-500 outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10`}
                />
              </div>
              {error && <span className="text-[11px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{error}</span>}
            </div>

            <button
              type="submit"
              className="w-full bg-[#c8a24f] hover:bg-[#b18e42] text-[#0b1e42] font-bold py-3.5 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-[#c8a24f]/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Sending link...</span>
                </>
              ) : 'Send reset link'}
            </button>

            <button
              type="button"
              className="w-full bg-transparent border border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/30 text-slate-300 font-semibold py-3 rounded-xl transition-all active:scale-[0.98] mt-2"
              onClick={() => navigate('/login')}
            >
              Back to login
            </button>
          </form>
        </div>
      </main>

      <footer className="bg-slate-900/50 border-t border-slate-800/50 py-6 px-6 text-center">
        <div className="text-[10px] font-bold text-slate-500 tracking-[0.2em] uppercase">
          VALIDATION GATEWAY  · © FEDERAL AUTHORITY
        </div>
      </footer>
    </div>
  );
};

export default ForgotPasswordPage;
