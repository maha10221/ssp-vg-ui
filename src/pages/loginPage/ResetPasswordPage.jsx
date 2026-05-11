import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../services/api';
import { Lock, Eye, EyeOff, ShieldCheck, ArrowLeft, Check, ShieldAlert } from 'lucide-react';
import Swal from 'sweetalert2';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ newPassword: '', confirmPassword: '' });
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });
  const navigate = useNavigate();

  const handlePasswordChange = (val) => {
    setNewPassword(val);
    if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
    setPasswordValidation({
      length: val.length >= 8,
      uppercase: /[A-Z]/.test(val),
      lowercase: /[a-z]/.test(val),
      number: /[0-9]/.test(val),
      special: /[^A-Za-z0-9]/.test(val)
    });
  };

  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  useEffect(() => {
    // Clear any existing session data to prevent 401 errors from old tokens during reset
    sessionStorage.clear();

    if (!token) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Link',
        text: 'The password reset link is invalid or has expired.',
        confirmButtonColor: '#0b1e42',
      }).then(() => {
        navigate('/login');
      });
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isPasswordValid) {
      setErrors(prev => ({ ...prev, newPassword: 'Password does not meet requirements' }));
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      return;
    }

    setLoading(true);

    try {
      const data = await resetPassword(token, newPassword);

      Swal.fire({
        icon: 'success',
        title: data.title,
        text: data.message,
        confirmButtonColor: '#0b1e42',
      }).then(() => {
        navigate('/login');
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: err.title,
        text: err.message,
        confirmButtonColor: '#0b1e42',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b1e42] text-slate-100 font-sans antialiased selection:bg-gold-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-[#c8a24f]/5 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-slate-900/50 blur-[120px]" />
      </div>

      <header className="relative z-10 bg-[#102138] border-b border-slate-800/50 h-20 flex items-center px-6 md:px-12">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate('/login')}
          >
            <div className="w-10 h-10 bg-[#c8a24f] text-[#0b1e42] flex items-center justify-center font-bold text-lg rounded-lg shadow-lg shadow-[#c8a24f]/10 group-hover:scale-105 transition-all duration-300">
              VG
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-slate-100 leading-none">Validation Gateway</span>
              <span className="text-[10px] font-bold text-slate-500 tracking-wider mt-1 uppercase opacity-80">Federal Authority</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,rgba(200,162,79,0.05)_0%,transparent_50%)]">
        <div className="w-full max-w-[450px] bg-slate-900/40 border border-gold-500 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Reset Password</h1>
            <p className="text-slate-400 text-[13px] leading-relaxed max-w-[280px] mx-auto">
              Choose a strong password to secure your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate autoComplete="nope">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider ml-1">New Password</label>

              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#c8a24f] transition-colors">
                  <Lock size={16} strokeWidth={2.5} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  autoComplete="new-password"
                  className={`w-full h-11 bg-slate-800/30 border ${errors.newPassword ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl pl-11 pr-11 text-white text-sm placeholder-slate-500 outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Compact Validation Checklist - Row Wise */}
              <div className="mt-2 px-1">
                <div className="flex flex-wrap gap-x-3 gap-y-2">
                  {[
                    { key: 'length', label: '8+ Char' },
                    { key: 'uppercase', label: 'Upper' },
                    { key: 'lowercase', label: 'Lower' },
                    { key: 'number', label: 'Number' },
                    { key: 'special', label: 'Special' }
                  ].map((req) => (
                    <div key={req.key} className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full flex items-center justify-center transition-all duration-300 ${passwordValidation[req.key] ? 'bg-green-500' : 'bg-slate-700'}`}>
                        {passwordValidation[req.key] && <Check size={7} color="white" strokeWidth={6} />}
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-tight transition-colors ${passwordValidation[req.key] ? 'text-green-400' : 'text-slate-500'}`}>
                        {req.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {errors.newPassword && <span className="text-[10px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{errors.newPassword}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider ml-1">Confirm New Password</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#c8a24f] transition-colors">
                  <Lock size={16} strokeWidth={2.5} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                  }}
                  autoComplete="new-password"
                  className={`w-full h-11 bg-slate-800/30 border ${errors.confirmPassword ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700/50 group-hover:border-slate-600'} rounded-xl pl-11 pr-11 text-white text-sm placeholder-slate-500 outline-none transition-all focus:border-[#c8a24f] focus:ring-4 focus:ring-[#c8a24f]/10`}
                  required
                />
              </div>
              {errors.confirmPassword && <span className="text-[10px] text-red-400 font-medium ml-1 mt-1 animate-in fade-in duration-300">{errors.confirmPassword}</span>}
            </div>

            <div className="flex flex-col gap-3 mt-2">
              <button
                type="submit"
                disabled={loading || !token}
                className="w-full bg-[#c8a24f] hover:bg-[#b18e42] text-[#0b1e42] font-bold h-11 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-[#c8a24f]/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-[#0b1e42]/30 border-t-[#0b1e42] rounded-full animate-spin" />
                ) : (
                  'Reset Password'
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full bg-transparent border border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/30 text-slate-400 text-xs font-semibold h-10 rounded-xl transition-all active:scale-[0.98]"
              >
                Back to Login
              </button>
            </div>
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

export default ResetPasswordPage;
