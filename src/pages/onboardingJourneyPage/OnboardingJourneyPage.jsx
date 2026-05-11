import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Eye, EyeOff, Map, Layers, History, Wallet, Settings, Bell, Search, Check, LogOut, MoreVertical, HelpCircle, KeyRound, Sun, Menu, X, Lock, Download, Upload, Tag, Smartphone, Apple, FileCode, Monitor, Terminal, Cpu } from 'lucide-react';
import { changePassword } from '../../services/api';
import { ONBOARDING_BASE } from '../../config';
import Swal from 'sweetalert2';
import './OnboardingJourneyPage.css';

const OnboardingJourneyPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('onboarding');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasDownloadedNDA, setHasDownloadedNDA] = useState(false);

  const { organization: initialOrg, establishmentDetails: initialDetails } = location.state || {
    organization: sessionStorage.getItem('selectedOrgName') || '',
    establishmentDetails: {
      currentStatus: 'SUBMITTED',
      currentStatusNumber: 1,
      establishmentNo: '',
      statusHistory: [],
      ouid: sessionStorage.getItem('selectedOrgOuid') || null
    }
  };

  const [establishmentDetails, setEstablishmentDetails] = useState(initialDetails);
  const [organization, setOrganization] = useState(initialOrg);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [isUpdating, setIsUpdating] = useState(false);
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [modalErrors, setModalErrors] = useState({ current: '', next: '', general: '' });
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });

  // Software related state
  const [softwareData, setSoftwareData] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [isLoadingSoftwares, setIsLoadingSoftwares] = useState(false);

  const handleNewPasswordChange = (val) => {
    setPasswords({ ...passwords, next: val });
    if (modalErrors.next) setModalErrors({ ...modalErrors, next: '' });
    setPasswordValidation({
      length: val.length >= 8,
      uppercase: /[A-Z]/.test(val),
      lowercase: /[a-z]/.test(val),
      number: /[0-9]/.test(val),
      special: /[^A-Za-z0-9]/.test(val)
    });
  };

  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  // Helper to parse JWT without external library
  const parseJwt = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  // Initialize user data from Token or fallback
  const [userData, setUserData] = useState(() => {
    const token = sessionStorage.getItem('accessToken');
    const decoded = token ? parseJwt(token) : null;

    const fullName = decoded?.name || decoded?.fullName || sessionStorage.getItem('userName') || 'user';
    const email = decoded?.email || decoded?.sub || 'user@example.com';

    return {
      name: fullName,
      email: email,
      role: decoded?.role || sessionStorage.getItem('userRole') || 'Account Owner',
      initials: email.charAt(0).toUpperCase()
    };
  });

  const getStatusDate = (statusNum) => {
    const history = establishmentDetails?.statusHistory || [];
    const entry = history.find(h => h.statusNumber === statusNum);
    if (!entry?.changedAt) return null;
    return new Date(entry.changedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const calculateActiveStep = (details) => {
    const statusMap = {
      'SUBMITTED': 1,
      'IN_PROGRESS': 2,
      'PENDING_SIGNING_NDA': 3,
      'NDA_SUBMITTED': 3,
      'NDA_SIGNING_REJECTED': 3,
      'UNDER_DEVELOPMENT': 4,
      'TESTING_IN_PROGRESS': 5,
      'READY_FOR_PRODUCTION': 6,
      'COMPLETED': 7,
      'APPROVED': 7
    };

    if (details.currentStatus && statusMap[details.currentStatus]) {
      return statusMap[details.currentStatus];
    }

    const history = details?.statusHistory || [];
    const maxStatus = history.reduce((max, item) => {
      const step = statusMap[item.status] || 0;
      return step > max ? step : max;
    }, 0);

    return maxStatus || 1;
  };

  const activeStep = useMemo(() => {
    return calculateActiveStep(establishmentDetails);
  }, [establishmentDetails?.currentStatus, establishmentDetails?.currentStatusNumber, establishmentDetails?.statusHistory]);

  const trackerStep = useMemo(() => {
    if (activeStep <= 2) return activeStep;
    if (activeStep >= 7) return 7;
    return activeStep - 1;
  }, [activeStep]);

  const steps = useMemo(() => [
    { id: 1, label: 'Submitted', date: trackerStep >= 1 ? getStatusDate(1) : null, subtext: trackerStep + 1 === 1 ? 'In progress' : null, status: 'SUBMITTED' },
    { id: 2, label: 'In Progress', date: trackerStep >= 2 ? getStatusDate(2) : null, subtext: trackerStep + 1 === 2 ? 'In progress' : null, status: 'IN_PROGRESS' },
    {
      id: 3,
      label: 'Pending Signing NDA',
      date: trackerStep >= 3 ? getStatusDate(3) : null,
      subtext: establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED' ? 'REJECTED - REUPLOAD' :
        establishmentDetails?.currentStatus === 'NDA_SUBMITTED' ? 'WAITING FOR ADMIN RESULT' :
          hasDownloadedNDA ? 'WAITING FOR UPLOAD' : 'WAITING FOR DOWNLOAD',
      status: 'PENDING_SIGNING_NDA'
    },
    { id: 4, label: 'Under Development', date: trackerStep >= 4 ? getStatusDate(4) : null, subtext: trackerStep + 1 === 4 ? 'In progress' : null, status: 'UNDER_DEVELOPMENT' },
    { id: 5, label: 'Testing In progress', date: trackerStep >= 5 ? getStatusDate(5) : null, subtext: trackerStep + 1 === 5 ? 'In progress' : null, status: 'TESTING_IN_PROGRESS' },
    { id: 6, label: 'Ready for Production', date: trackerStep >= 6 ? getStatusDate(6) : null, subtext: trackerStep + 1 === 6 ? 'In progress' : null, status: 'READY_FOR_PRODUCTION' },
    { id: 7, label: 'Completed', date: trackerStep >= 7 ? getStatusDate(7) : null, subtext: trackerStep + 1 === 7 ? 'In progress' : null, status: 'COMPLETED' },
  ], [trackerStep, establishmentDetails?.statusHistory, establishmentDetails?.currentStatus, hasDownloadedNDA]);

  const fetchStatus = async () => {
    const ouid = establishmentDetails?.ouid || sessionStorage.getItem('selectedOrgOuid');
    const token = sessionStorage.getItem('accessToken');
    const baseUrl = ONBOARDING_BASE || (import.meta.env.DEV ? '/spp-backend' : '');

    if (ouid && token && baseUrl) {
      try {
        const response = await fetch(`${baseUrl}/api/get/establishment/details/by/ouid/${ouid}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && data.result) {
          setEstablishmentDetails(data.result);
          setOrganization(data.result.name);

          sessionStorage.setItem('selectedOrgOuid', data.result.ouid);
          sessionStorage.setItem('selectedOrgName', data.result.name);
        }
      } catch (error) {
        console.error("[Journey] Failed to fetch tracking status:", error);
      }
    }
  };

  const fetchSoftwares = async () => {
    const token = sessionStorage.getItem('accessToken');
    const baseUrl = ONBOARDING_BASE || (import.meta.env.DEV ? '/spp-backend' : '');

    if (!token || !baseUrl) return;

    setIsLoadingSoftwares(true);
    try {
      const response = await fetch(`${baseUrl}/api/get/all/softwares`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      const data = await response.json();
      if (data.success && data.result?.platforms) {
        setSoftwareData(data.result.platforms);
        if (!selectedPlatform && data.result.platforms.length > 0) {
          setSelectedPlatform(data.result.platforms[0]);
        }
      }
    } catch (error) {
      console.error("[Journey] Failed to fetch softwares:", error);
    } finally {
      setIsLoadingSoftwares(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 60000);
    return () => clearInterval(interval);
  }, [establishmentDetails?.ouid]);

  useEffect(() => {
    if (activeStep >= 4) {
      fetchSoftwares();
    }
  }, [activeStep]);

  useEffect(() => {
    if (!showChangePasswordModal) {
      setPasswords({ current: '', next: '' });
      setModalErrors({ current: '', next: '', general: '' });
      setShowModalPassword(false);
    }
  }, [showChangePasswordModal]);

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userRole');
    sessionStorage.removeItem('selectedOrgOuid');
    navigate('/login');
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    const errors = { current: '', next: '', general: '' };
    let hasError = false;

    if (!passwords.current) {
      errors.current = 'Current password is required';
      hasError = true;
    }
    if (!passwords.next) {
      errors.next = 'New password is required';
      hasError = true;
    } else if (passwords.next.length < 8) {
      errors.next = 'New password must be at least 8 characters';
      hasError = true;
    }

    setModalErrors(errors);
    if (hasError) return;

    setIsUpdating(true);
    if (!isPasswordValid) {
      errors.next = 'Password does not meet requirements';
      hasError = true;
    }

    setModalErrors(errors);
    if (hasError) return;

    setIsUpdating(true);
    try {
      const response = await changePassword(passwords.current, passwords.next, { skipGlobalAlert: true });

      if (response.success === false) {
        throw {
          message: response.message,
          title: response.title,
          status: 400
        };
      }

      setShowChangePasswordModal(false);
      setPasswords({ current: '', next: '' });
      setModalErrors({ current: '', next: '', general: '' });
      setPasswordValidation({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false
      });
      setShowModalPassword(false);

      Swal.fire({
        icon: 'success',
        title: response.title,
        text: response.message,
        confirmButtonColor: '#0B1F3A',
        customClass: { popup: 'rounded-2xl' }
      });
    } catch (error) {
      const message = error.message;
      const lowerMsg = message.toLowerCase();

      if (error.status === 401 || lowerMsg.includes('current')) {
        setModalErrors(prev => ({ ...prev, current: message }));
      } else if (lowerMsg.includes('new') || lowerMsg.includes('next')) {
        setModalErrors(prev => ({ ...prev, next: message }));
      } else {
        setModalErrors(prev => ({ ...prev, general: message }));

        Swal.fire({
          icon: 'error',
          title: error.title,
          text: message,
          confirmButtonColor: '#0B1F3A',
          customClass: { popup: 'rounded-2xl' }
        });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDownloadNDA = async () => {
    const ouid = establishmentDetails?.ouid || sessionStorage.getItem('selectedOrgOuid');
    const token = sessionStorage.getItem('accessToken');
    const baseUrl = ONBOARDING_BASE || (import.meta.env.DEV ? '/spp-backend' : '');

    if (!ouid || !token || !baseUrl) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Missing session information. Please login again.',
        confirmButtonColor: '#0B1F3A'
      });
      return;
    }

    try {
      Swal.fire({
        title: 'Downloading...',
        text: 'Generating your pre-filled NDA document.',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const response = await fetch(`${baseUrl}/api/download/nda/by/ouid/${ouid}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const contentType = response.headers.get('content-type');
      const isPdf = contentType && contentType.toLowerCase().includes('application/pdf');

      // If response is not ok OR is NOT a PDF, investigate for errors
      if (!response.ok || !isPdf) {
        const clone = response.clone();
        try {
          const errorData = await clone.json();
          // If it's a JSON error body
          if (!response.ok || (errorData && errorData.success === false) || !isPdf) {
            const err = new Error(errorData.message);
            err.title = errorData.title;
            throw err;
          }
        } catch (e) {
          // If we already threw a backend error, re-throw it
          if (e.title || e.message) throw e;

          // If not JSON but still an error status or unexpected content type, read as text
          if (!response.ok || !isPdf) {
            const errorText = await response.text();
            throw new Error(errorText);
          }
        }
      }

      // Robust filename extraction from Content-Disposition
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `NDA_${establishmentDetails?.establishmentNo || 'Establishment'}.pdf`;
      if (contentDisposition) {
        // Support filename, filename*, and quoted/unquoted names
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
          // Handle RFC 5987 UTF-8 encoding
          if (filename.startsWith("UTF-8''")) {
            filename = decodeURIComponent(filename.substring(7));
          }
        }
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      setHasDownloadedNDA(true);
      Swal.close();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: error.title,
        text: error.message,
        confirmButtonColor: '#0B1F3A'
      });
    }
  };

  const handleUploadNDA = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      // Let the backend handle size errors if possible, or show a generic alert if mandatory
      // But user requested backend-only, so we'll proceed and let the API fail
    }

    const ouid = establishmentDetails?.ouid || sessionStorage.getItem('selectedOrgOuid');
    const token = sessionStorage.getItem('accessToken');
    const baseUrl = ONBOARDING_BASE || (import.meta.env.DEV ? '/spp-backend' : '');

    if (!ouid || !token || !baseUrl) {
      return;
    }

    try {
      Swal.fire({
        title: 'Uploading...',
        text: 'Sending your signed NDA to the verification team.',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${baseUrl}/api/upload-nda/${ouid}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const err = new Error(data.message);
        err.title = data.title;
        throw err;
      }

      await Swal.fire({
        icon: 'success',
        title: data.title,
        text: data.message,
        confirmButtonColor: '#0B1F3A'
      });

      fetchStatus();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: error.title,
        text: error.message,
        confirmButtonColor: '#0B1F3A'
      });
    } finally {
      event.target.value = '';
    }
  };

  const handleDownloadSoftware = async (ver, platformName) => {
    const token = sessionStorage.getItem('accessToken');
    const baseUrl = ONBOARDING_BASE || (import.meta.env.DEV ? '/spp-backend' : '');

    if (!token || !baseUrl) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Session information missing. Please login again.', confirmButtonColor: '#0B1F3A' });
      return;
    }

    try {
      Swal.fire({
        title: 'Downloading...',
        text: `Preparing ${platformName} SDK v${ver.version}`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const response = await fetch(`${baseUrl}/api/download/software?fileUrl=${ver.fileUrl}&versionId=${ver.id}&versionName=${encodeURIComponent(platformName)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const contentType = response.headers.get('content-type');
      const isFile = contentType && (
        contentType.includes('application/zip') ||
        contentType.includes('application/octet-stream') ||
        contentType.includes('application/x-zip-compressed')
      );

      if (!response.ok || !isFile) {
        const clone = response.clone();
        try {
          const errorData = await clone.json();
          if (!response.ok || (errorData && errorData.success === false) || !isFile) {
            const err = new Error(errorData.message);
            err.title = errorData.title;
            throw err;
          }
        } catch (e) {
          if (e.title || e.message) throw e;
          if (!response.ok || !isFile) {
            const errorText = await response.text();
            throw new Error(errorText);
          }
        }
      }

      // Robust filename extraction
      const contentDisposition = response.headers.get('content-disposition');
      let filename = ver.fileUrl || `${platformName}_SDK_${ver.version}.zip`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
          if (filename.startsWith("UTF-8''")) {
            filename = decodeURIComponent(filename.substring(7));
          }
        }
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      Swal.close();
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: error.title,
        text: error.message,
        confirmButtonColor: '#0B1F3A'
      });
    }
  };


  return (
    <div className="onboarding-container font-sans text-slate-900">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[40] lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-[260px] bg-[#0B1F3A] text-white flex flex-col z-[50] transition-transform duration-300 transform lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>

        {/* Logo */}
        <div className="h-[64px] px-5 flex items-center gap-3 border-b border-white/5">
          <div className="bg-[#F2A900] text-black font-extrabold w-9 h-9 flex items-center justify-center rounded-md text-[13px]">
            VG
          </div>

          <div className="leading-tight">
            <p className="text-[14px] font-semibold tracking-tight">
              Validation Gateway
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.15em] font-semibold">
              {organization?.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6">
          <div className="mb-6">
            <h3 className="px-5 text-[10px] text-slate-500 font-semibold tracking-[0.18em] uppercase mb-3">
              OVERVIEW
            </h3>
            <button className="flex items-center w-full px-5 py-2.5 mt-1 text-[13px] font-semibold bg-[#0F2A4D] border-l-[3px] border-[#38BDF8] text-white rounded-r-md">
              <Map size={18} className="mr-3 text-[#38BDF8]" />
              Dashboard
              <span className="ml-auto text-[10px] bg-[#38BDF8]/10 text-[#38BDF8] px-1.5 py-0.5 rounded">
                {Math.round((trackerStep / 7) * 100)}%
              </span>
            </button>
          </div>
        </nav>

        {/* Bottom Section */}
        <div className="px-5 py-5 border-t border-white/5">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5 border border-white/10">
            <div className="w-8 h-8 bg-[#38BDF8] rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-lg">
              {userData.initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-white truncate">{userData.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        <header className="onboarding-header-top">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} className="text-slate-600" />
            </button>
            <div className="breadcrumb hidden sm:block">
              <span className="company-name">{organization}</span> / <span className="current-page">Onboarding Journey</span>
            </div>
            <div className="sm:hidden font-bold text-slate-800 text-[14px]">
              Journey
            </div>
          </div>
          <div className="header-actions">
            <div className="relative">
              <button
                className={`flex items-center gap-2 p-1.5 rounded-full transition-all ${showProfileMenu ? 'bg-slate-100 shadow-inner' : 'hover:bg-slate-50'}`}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="w-8 h-8 bg-[#0B1F3A] text-white rounded-full flex items-center justify-center text-[11px] font-bold border-2 border-white shadow-sm">
                  {userData.initials}
                </div>
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 animate-in">
                    <div className="px-4 py-3 border-b border-slate-100 mb-1">
                      <p className="text-[13px] font-bold text-slate-900 leading-tight truncate">{userData.email}</p>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">User Account</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowChangePasswordModal(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <KeyRound size={16} className="text-slate-400" />
                      Change Password
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="page-content-wrapper animate-in">
          <div className="page-header-section">
            <span className="text-uppercase-label">ONBOARDING</span>
            <h1 className="text-[22px] font-bold text-slate-900 mt-1 mb-0.5 tracking-tight font-outfit">Onboarding Journey</h1>
            <p className="text-[12px] text-slate-500 font-medium">Legal onboarding track — must complete before you go live in production.</p>
          </div>

          {/* TRACK PROGRESSION CARD */}
          <div className="journey-card">
            <div className="px-5 pt-4 pb-3 border-b border-slate-200">
              <h3 className="text-[15px] font-semibold text-slate-800 leading-none">
                Track progression
              </h3>
              <p className="text-[12px] text-slate-500 mt-1">
                Each step unlocks the next
              </p>
            </div>

            <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 gap-3 sm:gap-0">
              <div className="flex items-center gap-3">
                <span className="bg-slate-100 text-slate-500 text-[9px] font-bold font-mono px-2 py-[3.5px] rounded-[3px] tracking-[0.18em] uppercase shrink-0">TRACK 01</span>
                <span className="text-[13px] font-bold text-slate-900 tracking-tight">
                  {establishmentDetails?.establishmentNo || 'Request Number'}
                </span>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap">{trackerStep}/7 steps</span>
                  <div className="w-[80px] sm:w-[100px] progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${(trackerStep / 7) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-1 py-6 overflow-x-auto scrollbar-hide">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', minWidth: '800px' }}>
                {steps.map((step, index) => {
                  const isCompleted = step.id <= trackerStep;
                  const isActive = step.id === trackerStep + 1;
                  const isLast = index === steps.length - 1;

                  return (
                    <div key={step.id} style={{ position: 'relative', paddingTop: '32px' }}>
                      {!isLast && (
                        <div style={{
                          position: 'absolute',
                          top: '23px',
                          left: 'calc(50% + 14.5px)',
                          right: 'calc(-50% + 14.5px)',
                          height: '2.5px',
                          background: isCompleted ? '#C8A44C' : '#E2E8F0',
                          zIndex: 0,
                        }} />
                      )}
                      <div style={{
                        position: 'absolute',
                        top: '13px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: isActive ? '26px' : '22px',
                        height: isActive ? '26px' : '22px',
                        borderRadius: '50%',
                        background: isCompleted ? '#C8A44C' : isActive ? '#0B1F3A' : '#fff',
                        border: isCompleted ? '2px solid #C8A44C' : isActive ? '2px solid #0B1F3A' : '1.5px solid #CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1,
                      }}>
                        {isCompleted ? <Check size={11} strokeWidth={3} color="#fff" /> : <span style={{ fontSize: '11px', fontWeight: 600, color: isActive ? '#fff' : '#94A3B8' }}>{step.id}</span>}
                      </div>
                      <div style={{ textAlign: 'center', padding: '0 2px' }}>
                        <span style={{ display: 'block', fontSize: '11px', fontWeight: isActive ? 700 : isCompleted ? 600 : 500, color: isActive || isCompleted ? '#1E293B' : '#94A3B8', lineHeight: 3.2 }}>
                          {step.label}
                        </span>
                        {isCompleted && step.date && <span style={{ display: 'block', fontSize: '10px', color: '#94A3B8' }}>{step.date}</span>}
                        {isActive && step.subtext && <span style={{ display: 'block', fontSize: '10px', color: '#64748B' }}>{step.subtext}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bottom-grid">
            <div className="instructions-card">
              <div className="inner-card-wrapper">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[13px] font-bold text-slate-900">Next Action Instructions</h3>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gold-500 animate-pulse"></span>
                    <span className="text-[10px] font-bold text-gold-600 uppercase tracking-wider">Action Required</span>
                  </div>
                </div>
                <p className="text-[13px] text-slate-600 leading-relaxed font-medium mb-6">
                  {establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED' ?
                    "Your NDA document has been rejected. Please review the requirements, download the pre-filled document again if needed, and re-upload the correctly signed and stamped NDA to proceed with the technical integration." :
                    activeStep === 1 ? "We are currently setting up your profile in our gateway. No action is required at this stage." :
                      (activeStep === 2 || activeStep === 3) ? (
                        establishmentDetails?.currentStatus === 'NDA_SUBMITTED' ?
                          "Your signed NDA has been submitted successfully. Our legal team is currently verifying the document. You will be notified once the verification is complete." :
                          "Your NDA is ready. Please download the document, sign it, and upload it back to proceed to the development phase."
                      ) :
                        activeStep === 4 ? "The ICP technical team is building and configuring the integration on your behalf. You can now access the Software Catalog below to begin your local setup." :
                          activeStep === 5 ? "Your integration is now in the testing phase. Please coordinate with the technical team for verification." :
                            activeStep === 6 ? "Testing is complete! We are preparing your production environment for final deployment." :
                              "Your onboarding is complete. You can now use all production features."}
                </p>

                {/* ACTION BUTTONS */}
                {(activeStep === 2 || activeStep === 3) && establishmentDetails?.currentStatus !== 'NDA_SUBMITTED' && (
                  <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-3">
                    {/* Only show download if NOT yet downloaded OR if rejected */}
                    {(!hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED') && (
                      <button
                        onClick={handleDownloadNDA}
                        className="h-10 px-5 bg-[#0B1F3A] text-white rounded-lg text-[13px] font-bold flex items-center gap-2 hover:bg-[#152e52] transition-all shadow-lg shadow-blue-900/10 active:scale-95"
                      >
                        <Download size={16} /> Download Pre-filled NDA
                      </button>
                    )}

                    {/* Show upload if downloaded OR if rejected */}
                    {(hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED') && (
                      <button
                        onClick={() => document.getElementById('nda-file-input').click()}
                        className="h-10 px-5 bg-white border-2 border-slate-200 text-slate-700 rounded-lg text-[13px] font-bold flex items-center gap-2 hover:border-[#c5a04d] hover:text-[#c5a04d] transition-all active:scale-95"
                      >
                        <Upload size={16} /> {establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED' ? 'Re-upload Signed NDA' : 'Upload Signed NDA'}
                      </button>
                    )}

                    <input
                      id="nda-file-input"
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleUploadNDA}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="activity-card">
              <div className="inner-card-wrapper">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-[13px] font-bold text-slate-900">Recent activity</h3>
                  <button className="text-slate-300 hover:text-slate-500 transition-colors"><MoreVertical size={18} /></button>
                </div>
                {(establishmentDetails?.statusHistory || []).length > 0 ? (
                  (establishmentDetails.statusHistory || []).slice().reverse().slice(0, 4).map((act, i) => {
                    const statusLabels = {
                      'SUBMITTED': 'Application Submitted',
                      'IN_PROGRESS': 'Request In Progress',
                      'PENDING_SIGNING_NDA': 'NDA Pending Signature',
                      'NDA_SUBMITTED': 'NDA Document Submitted',
                      'NDA_SIGNING_REJECTED': 'NDA Signature Rejected',
                      'UNDER_DEVELOPMENT': 'Under Development',
                      'TESTING_IN_PROGRESS': 'Testing Phase Started',
                      'READY_FOR_PRODUCTION': 'Ready for Production',
                      'COMPLETED': 'Onboarding Completed'
                    };
                    const dateObj = new Date(act.changedAt);
                    const timeStr = dateObj.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
                    const dateStr = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

                    return (
                      <div key={i} className="activity-item group">
                        <span className="text-[11px] font-bold text-slate-300 min-w-[45px] pt-1 font-mono group-hover:text-gold-500 transition-colors">
                          {timeStr}
                        </span>
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold text-slate-800 leading-tight">
                            {statusLabels[act.status] || act.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {dateStr}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  [{ time: 'Today', title: 'Application Submitted', date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) },
                  { time: 'Today', title: 'Registration Verified', date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) }].map((act, i) => (
                    <div key={i} className="activity-item group">
                      <span className="text-[11px] font-bold text-slate-300 min-w-[45px] pt-1 font-mono group-hover:text-gold-500 transition-colors">{act.time}</span>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-bold text-slate-800 leading-tight">{act.title}</span>
                        <span className="text-[11px] text-slate-400 font-medium">{act.date}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* DOCUMENTS SECTION - NEW */}
            {(establishmentDetails?.documents || []).length > 0 && (
              <div className="journey-card mt-6 lg:col-span-2">
                <div className="px-5 pt-4 pb-3 border-b border-slate-200">
                  <h3 className="text-[15px] font-semibold text-slate-800 leading-none">
                    Tracking Documents
                  </h3>
                  <p className="text-[12px] text-slate-500 mt-1">
                    Files uploaded and their current status
                  </p>
                </div>
                <div className="p-0">
                  {establishmentDetails.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between px-5 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                          <FileCode size={20} />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-slate-800 leading-tight">{doc.fileName}</p>
                          <p className="text-[11px] text-slate-400 font-medium mt-0.5">{doc.documentType}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${doc.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' :
                          doc.status === 'REJECTED' ? 'bg-red-50 text-red-600' :
                            'bg-amber-50 text-amber-600'
                          }`}>
                          {doc.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* SOFTWARE CATALOG SECTION - UNLOCKS AT UNDER DEVELOPMENT (Step 4+) */}
          {activeStep >= 4 && (
            <div className="mt-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div className="flex items-center gap-3 mb-5 px-1">
                <div className="w-10 h-10 bg-[#0B1F3A] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#0B1F3A]/10">
                  <Layers size={20} />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-slate-900 tracking-tight">Software & Integration Tools</h2>
                  <p className="text-[12px] text-slate-500 font-medium">Download the latest SDKs and licenses to begin your integration.</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-[24px] shadow-sm overflow-hidden mb-12">
                {/* Platform Tabs */}
                <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center gap-3 overflow-x-auto scrollbar-hide">
                  {(softwareData || []).map((platform) => {
                    const isSelected = selectedPlatform?.platformName === platform.platformName;
                    const PlatformIcon = platform.platformName.toLowerCase().includes('ios') ? Apple :
                      platform.platformName.toLowerCase().includes('android') ? Smartphone :
                        platform.platformName.toLowerCase().includes('java') ? FileCode :
                          platform.platformName.toLowerCase().includes('window') ? Monitor :
                            platform.platformName.toLowerCase().includes('mac') ? Apple :
                              platform.platformName.toLowerCase().includes('linux') ? Terminal : Cpu;

                    return (
                      <button
                        key={platform.platformName}
                        onClick={() => setSelectedPlatform(platform)}
                        className={`flex items-center gap-2.5 px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all whitespace-nowrap ${isSelected ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-200' : 'bg-transparent text-slate-500 hover:text-slate-700'}`}
                      >
                        <PlatformIcon size={16} strokeWidth={isSelected ? 2.5 : 2} className={isSelected ? 'text-slate-900' : 'text-slate-400'} />
                        {platform.platformName}
                      </button>
                    );
                  })}
                </div>

                {selectedPlatform ? (
                  <div className="p-6 sm:p-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-all">
                        <div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">Total Versions</p>
                          <p className="text-[28px] font-black text-slate-800">{selectedPlatform.platformStats.totalVersions}</p>
                        </div>
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                          <Layers size={22} />
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-emerald-200 transition-all">
                        <div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">Total Downloads</p>
                          <p className="text-[28px] font-black text-slate-800">{selectedPlatform.platformStats.totalDownloads}</p>
                        </div>
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                          <Download size={22} />
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
                        <div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">Latest Version</p>
                          <p className="text-[28px] font-black text-slate-800">{selectedPlatform.platformStats.latestVersion}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
                          <Tag size={22} />
                        </div>
                      </div>
                    </div>

                    <h3 className="text-[18px] font-bold text-slate-900 mb-6 flex items-center gap-2">
                      Latest Versions
                    </h3>

                    <div className="space-y-6">
                      {selectedPlatform.versions.map((ver) => (
                        <div key={ver.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:border-slate-200 transition-all shadow-sm">
                          <div className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                              <div className="flex items-center gap-3">
                                <span className="text-[20px] font-black text-slate-900 tracking-tight">{ver.version}</span>
                                <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wide border border-emerald-100">
                                  {ver.status || 'STABLE'}
                                </span>
                                {/* Dynamic Tags from API */}
                                {ver.versionTags?.map(t => (
                                  <span key={t.tag.id} className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wide border" style={{ backgroundColor: t.tag.color + '20', color: t.tag.color, borderColor: t.tag.color + '40' }}>
                                    {t.tag.name}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-[12px] font-bold text-slate-400">Released: <span className="text-slate-800 ml-1">{new Date(ver.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></p>
                                </div>
                                <button
                                  onClick={() => handleDownloadSoftware(ver, selectedPlatform.platformName)}
                                  className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all active:scale-90"
                                >
                                  <Download size={18} strokeWidth={2.5} />
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-6 text-[11px] font-bold text-slate-400 mb-5">
                              <div className="flex items-center gap-1.5">
                                <span>Downloads:</span>
                                <span className="text-slate-700">{ver.downloadCount}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span>Size:</span>
                                <span className="text-slate-700">{(ver.fileSize / (1024 * 1024)).toFixed(1)} MB</span>
                              </div>
                            </div>

                            <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4">
                              <p className="text-[13px] text-slate-600 font-medium leading-relaxed">
                                {ver.releaseNotes?.[0]?.content || 'New build with performance improvements and security patches.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 animate-pulse">
                      <Layers size={32} className="text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-bold tracking-tight">Fetching available platforms...</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => !isUpdating && setShowChangePasswordModal(false)}></div>
          <div className="relative bg-white w-full max-w-[480px] rounded-[24px] shadow-2xl p-10 animate-in zoom-in-95 duration-200">
            <div className="text-center mb-8">
              <h2 className="text-[28px] font-bold text-[#334155] tracking-tight">Change Password</h2>
            </div>
            <form onSubmit={handleChangePasswordSubmit} className="space-y-6" noValidate>
              <div className="space-y-2">
                <label className="block text-[13px] font-bold text-[#475569] ml-1 uppercase tracking-wider">Current Password</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#38BDF8] transition-colors">
                    <Lock size={18} strokeWidth={2.2} />
                  </div>
                  <input
                    type={showModalPassword ? 'text' : 'password'}
                    value={passwords.current}
                    autoComplete="one-time-code"
                    onChange={(e) => {
                      setPasswords({ ...passwords, current: e.target.value });
                      if (modalErrors.current) setModalErrors({ ...modalErrors, current: '' });
                    }}
                    className={`w-full h-14 pl-12 pr-12 bg-slate-50/50 border ${modalErrors.current ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 group-hover:border-slate-300'} rounded-2xl text-[15px] font-medium outline-none transition-all focus:bg-white focus:border-[#38BDF8] focus:ring-4 focus:ring-[#38BDF8]/10 placeholder:text-slate-300`}
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowModalPassword(!showModalPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showModalPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {modalErrors.current && <p className="text-[11px] text-red-500 font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">{modalErrors.current}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-[13px] font-bold text-[#475569] ml-1 uppercase tracking-wider">New Password</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#38BDF8] transition-colors">
                    <Lock size={18} strokeWidth={2.2} />
                  </div>
                  <input
                    type={showModalPassword ? 'text' : 'password'}
                    value={passwords.next}
                    autoComplete="new-password"
                    onChange={(e) => handleNewPasswordChange(e.target.value)}
                    className={`w-full h-14 pl-12 pr-12 bg-slate-50/50 border ${modalErrors.next ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 group-hover:border-slate-300'} rounded-2xl text-[15px] font-medium outline-none transition-all focus:bg-white focus:border-[#38BDF8] focus:ring-4 focus:ring-[#38BDF8]/10 placeholder:text-slate-300`}
                    placeholder="••••••••"
                  />
                </div>
                <div className="mt-3 px-1">
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {[{ key: 'length', label: '8+ Char' }, { key: 'uppercase', label: 'Upper' }, { key: 'lowercase', label: 'Lower' }, { key: 'number', label: 'Number' }, { key: 'special', label: 'Special' }].map((req) => (
                      <div key={req.key} className="flex items-center gap-1.5">
                        <div className={`w-2.5 h-2.5 rounded-full flex items-center justify-center transition-all duration-300 ${passwordValidation[req.key] ? 'bg-green-500' : 'bg-slate-300'}`}>
                          {passwordValidation[req.key] && <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="6"><polyline points="20 6 9 17 4 12" /></svg>}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-tight transition-colors ${passwordValidation[req.key] ? 'text-green-600' : 'text-slate-400'}`}>{req.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {modalErrors.next && <p className="text-[11px] text-red-500 font-bold mt-1.5 ml-1 animate-in fade-in slide-in-from-top-1">{modalErrors.next}</p>}
              </div>

              {modalErrors.general && <p className="text-[12px] text-red-500 font-bold text-center animate-in fade-in slide-in-from-top-1">{modalErrors.general}</p>}

              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={isUpdating} className="flex-1 bg-[#0B1F3A] text-white py-3.5 rounded-xl text-[14px] font-bold shadow-lg shadow-[#0B1F3A]/20 hover:bg-[#0B1F3A]/95 transition-all disabled:opacity-70">
                  {isUpdating ? 'Updating...' : 'Update Password'}
                </button>
                <button type="button" onClick={() => setShowChangePasswordModal(false)} disabled={isUpdating} className="flex-1 bg-slate-100 text-slate-600 py-3.5 rounded-xl text-[14px] font-bold hover:bg-slate-200 transition-all disabled:opacity-70">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingJourneyPage;
