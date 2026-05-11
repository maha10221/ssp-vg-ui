// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { API_BASE_URL } from '../../config';
// import Swal from 'sweetalert2'; // ✅ import swal
// import './LoginPage.css';

// const LoginPage = () => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ email, password }),
//         credentials: "include" // ✅ required for session
//       });

//       if (!response.ok) {
//         throw new Error('Invalid email or password');
//       }

//       // ✅ SUCCESS POPUP
//       // await Swal.fire({
//       //   icon: 'success',
//       //   title: 'Login Successful',
//       //   text: 'Welcome back!',
//       //   confirmButtonColor: '#3085d6',
//       //   width: '300px',
//       //   padding: '1em'
//       // });

//       // ✅ redirect after success
//       navigate('/select-organization');

//     } catch (err) {
//       // ❌ ERROR POPUP
//       Swal.fire({
//         icon: 'error',
//         title: 'Login Failed',
//         text: err.message || 'Something went wrong',
//         confirmButtonColor: '#d33',
//         width: '300px',
//         padding: '1em'
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleGoBack = () => {
//     navigate('/');
//   };

//   return (
//     <div className="login-page">
//       <header className="login-header">
//         <div className="header-container">
//           <div className="logo-section" onClick={handleGoBack} style={{ cursor: 'pointer' }}>
//             <div className="logo-box">VG</div>
//             <div className="logo-text">
//               <span className="logo-title">Validation Gateway</span>
//               <span className="logo-subtitle">ICP - FEDERAL AUTHORITY</span>
//             </div>
//           </div>
//           {/* <div className="header-actions">
//             <button className="btn-register" onClick={() => navigate('/register')}>
//               Register establishment
//             </button>
//           </div> */}
//         </div>
//       </header>

//       <main className="login-main">
//         <div className="login-card">
//           <div className="login-card-header">
//             <h1>Register Establishment</h1>
//             <p>Register the Establishment by Logging In.</p>
//           </div>

//           <form className="login-form" onSubmit={handleSubmit}>
//             <div className="form-group">
//               <label htmlFor="email">Work Email</label>
//               <div className="input-wrapper">
//                 <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
//                   <polyline points="22,6 12,13 2,6" />
//                 </svg>
//                 <input
//                   type="email"
//                   id="email"
//                   placeholder="name@establishment.ae"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                 />
//               </div>
//             </div>

//             <div className="form-group">
//               <div className="label-row">
//                 <label htmlFor="password">Password</label>
//                 <a href="#forgot" onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }} className="forgot-link">Forgot password?</a>
//               </div>
//               <div className="input-wrapper">
//                 <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                   <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
//                   <path d="M7 11V7a5 5 0 0 1 10 0v4" />
//                 </svg>
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   id="password"
//                   placeholder="••••••••"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />
//                 <button
//                   type="button"
//                   className="eye-icon"
//                   onClick={() => setShowPassword(!showPassword)}
//                   aria-label="Toggle password visibility"
//                 >
//                   {showPassword ? (
//                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                       <line x1="1" y1="1" x2="23" y2="23"></line>
//                     </svg>
//                   ) : (
//                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                       <circle cx="12" cy="12" r="3"></circle>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//             </div>

//             {/* <div className="form-options">
//               <label>
//                 <input
//                   type="checkbox"
//                   checked={rememberMe}
//                   onChange={(e) => setRememberMe(e.target.checked)}
//                 />
//                 Remember this device
//               </label>
//             </div> */}

//             <button type="submit" className="btn-primary btn-login" disabled={loading}>
//               {loading ? 'Logging in...' : 'Sign in'}
//             </button>
//           </form>

//           {/* <div className="login-card-footer">
//             <p>
//               New to Validation Gateway?{' '}
//               <span onClick={() => navigate('/register')} style={{ cursor: 'pointer', color: 'blue' }}>
//                 Register your establishment
//               </span>
//             </p>
//           </div> */}
//         </div>
//       </main>

//       <footer className="login-footer">
//         <div className="footer-content">
//           VALIDATION GATEWAY V4.2 · © FEDERAL AUTHORITY
//         </div>
//       </footer>
//     </div>
//   );
// };

// export default LoginPage;