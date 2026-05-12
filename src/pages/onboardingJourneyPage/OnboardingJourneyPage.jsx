import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Eye, EyeOff, Map, Layers, History, Wallet, Settings, Bell, Search, Check, LogOut, MoreVertical, HelpCircle, KeyRound, Sun, Menu, X, Lock, Download, Upload, Tag, FileCode, Smartphone, Apple, Monitor, Terminal, Cpu } from 'lucide-react';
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
  const [showSdkModal, setShowSdkModal] = useState(false);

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
    // Try to find exact match
    const entry = history.find(h => h.statusNumber === statusNum);
    if (entry?.changedAt) {
      return new Date(entry.changedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    // Fallback: If the step is completed but history is missing, use the latest history date
    if (history.length > 0) {
      const latest = [...history].sort((a, b) => b.statusNumber - a.statusNumber)[0];
      if (latest && latest.changedAt) {
        return new Date(latest.changedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }

    return null;
  };

  const getGoLiveDate = () => {
    const history = establishmentDetails?.statusHistory || [];
    const entry = history.find(h => h.statusNumber === 2 || h.status === 'APPROVED');
    if (entry?.changedAt) {
      const d = new Date(entry.changedAt);
      d.setDate(d.getDate() + 90);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return 'Pending';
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

  const tracks = useMemo(() => {
    const isStage1Done = trackerStep >= 2;
    const isStage2Done = trackerStep >= 3;
    const isStage3Done = trackerStep >= 7;

    return [
      {
        id: '01',
        title: 'INITIAL REQUEST',
        steps: [
          { id: 1, label: 'Submitted', date: trackerStep >= 1 ? getStatusDate(1) : null, status: (isStage1Done || trackerStep >= 1) ? 'done' : (trackerStep + 1 === 1 ? 'active' : 'pending') },
          { id: 2, label: 'Under Review', date: trackerStep >= 2 ? getStatusDate(2) : null, status: (isStage1Done || trackerStep >= 2) ? 'done' : (trackerStep + 1 === 2 ? 'active' : 'pending') },
          { id: 3, label: 'Approved', date: trackerStep >= 2 ? getStatusDate(2) : null, status: isStage1Done ? 'done' : (trackerStep + 1 === 2 ? 'active' : 'pending') },
        ]
      },
      {
        id: '02',
        title: 'LEGAL & CONTRACTS',
        steps: [
          { id: 4, label: 'NDA Generated', date: trackerStep >= 2 ? getStatusDate(2) : null, status: (isStage2Done || trackerStep >= 2) ? 'done' : 'pending' },
          { id: 5, label: 'NDA Download', status: (isStage2Done || hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SUBMITTED' || trackerStep > 3) ? 'done' : (trackerStep === 2 ? 'active' : 'pending'), action: isStage2Done ? null : 'Download', date: (isStage2Done || hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SUBMITTED' || trackerStep > 3) ? getStatusDate(3) : null },
          { id: 6, label: 'Upload Signed NDA', status: (isStage2Done || establishmentDetails?.currentStatus === 'NDA_SUBMITTED' || trackerStep > 3) ? 'done' : (hasDownloadedNDA && trackerStep === 2) ? 'active' : 'pending', action: (isStage2Done || establishmentDetails?.currentStatus === 'NDA_SUBMITTED') ? null : 'Upload', date: (isStage2Done || establishmentDetails?.currentStatus === 'NDA_SUBMITTED' || trackerStep > 3) ? getStatusDate(3) : null },
          { id: 7, label: 'NDA Submitted for Review', status: establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED' ? 'rejected' : (isStage2Done || trackerStep >= 3) ? 'done' : (establishmentDetails?.currentStatus === 'NDA_SUBMITTED') ? 'active' : 'pending', date: (isStage2Done || trackerStep >= 3) ? getStatusDate(3) : null },
          { id: 8, label: 'Approved', date: trackerStep >= 3 ? getStatusDate(3) : null, status: isStage2Done ? 'done' : 'pending' },
        ]
      },
      {
        id: '03',
        title: 'SOFTWARE & INTEGRATION TOOLS', 
        steps: [
          { id: 9, label: 'Download SDK Files', date: trackerStep >= 4 ? getStatusDate(4) : null, status: (isStage3Done || trackerStep >= 4) ? 'done' : (trackerStep + 1 === 4 ? 'active' : 'pending'), action: 'Download' },
          { id: 10, label: 'Request Test Cards', status: (isStage3Done || trackerStep >= 5) ? 'done' : (trackerStep + 1 === 5 ? 'active' : 'pending'), action: 'Request EID Cards', desc: trackerStep < 4 ? 'Awaiting SDK download' : '', date: (isStage3Done || trackerStep >= 5) ? getStatusDate(5) : null },
          { id: 11, label: 'Test Cards Generated', status: (isStage3Done || trackerStep >= 5) ? 'done' : 'pending', desc: trackerStep < 4 ? 'Awaiting request' : '', date: (isStage3Done || trackerStep >= 5) ? getStatusDate(5) : null },
          { id: 12, label: 'Submit Test Cases', status: (isStage3Done || trackerStep >= 6) ? 'done' : (trackerStep + 1 === 6 ? 'active' : 'pending'), desc: trackerStep < 5 ? 'Awaiting test cards' : '', date: (isStage3Done || trackerStep >= 6) ? getStatusDate(6) : null },
          { id: 13, label: 'Test Cases Approval', status: isStage3Done ? 'done' : (trackerStep + 1 === 7 ? 'active' : 'pending'), desc: trackerStep < 6 ? 'Awaiting submission' : '', date: isStage3Done ? getStatusDate(7) : null },
        ]
      },
      {
        id: '04',
        title: 'OPERATIONAL READINESS',
        steps: [
          { id: 14, label: 'Request for Production Deployment', status: trackerStep >= 7 ? 'done' : 'pending', desc: trackerStep < 7 ? 'Awaiting test cases approval' : '', date: trackerStep >= 7 ? getStatusDate(7) : null },
          { id: 15, label: 'Service Fees Payment', status: 'pending', desc: trackerStep < 7 ? 'Awaiting deployment request' : '' },
          { id: 16, label: 'Completed', status: 'pending', desc: trackerStep < 7 ? 'Awaiting service fees payment' : '' },
        ]
      }
    ];

  }, [trackerStep, establishmentDetails?.statusHistory, establishmentDetails?.currentStatus, hasDownloadedNDA, getStatusDate]);


  const stats = useMemo(() => {
    const allSteps = tracks.flatMap(t => t.steps);
    const total = allSteps.length;
    const done = allSteps.filter(s => s.status === 'done').length;
    const active = allSteps.filter(s => s.status === 'active').length;
    const pending = total - done - active;
    const percent = Math.round((done / total) * 100);

    return { total, done, active, pending, percent };
  }, [tracks]);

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
    const interval = setInterval(fetchStatus, 8000);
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
                {stats.percent}%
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
          <div className="page-header page-header-section">
            <span className="text-uppercase-label">ONBOARDING</span>
            <h1 className="text-[22px] font-bold text-slate-900 mt-1 mb-0.5 tracking-tight">Onboarding Journey</h1>
            <p className="ph-sub"> Legal onboarding track — must complete before you go live in production.</p>
          </div>
          {/* OVERALL COMPLETION CARD */}
          <div className="overall-completion-card">
            <div className="completion-info">
              <span className="completion-label">OVERALL COMPLETION</span>
              <h2 className="completion-value">{stats.percent}%</h2>
            </div>

            <div className="completion-progress-section flex-1">
              <div className="flex justify-end mb-2">
                <div className="completion-pills">
                  <div className="status-pill pill-done">{stats.done} of {stats.total} steps done</div>
                  <div className="status-pill pill-progress">{stats.active} in progress</div>
                  <div className="status-pill pill-pending">{stats.pending} not started</div>
                </div>
              </div>
              <div className="progress-bar-container w-full">
                <div className="progress-bar-fill" style={{ width: `${stats.percent}%`, backgroundColor: '#10b981' }} />
              </div>
              <div className="completion-footer">
                <span>Started {getStatusDate(2) || 'Pending'}</span>
                <span className="text-slate-300">•</span>
                <span>target go-live {getGoLiveDate()}</span>
              </div>
            </div>
          </div>

          {/* TRACK PROGRESSION CARD */}
          <div className="journey-card">
            <div className="card-header">
              <h3 className="text-[14px] font-bold text-slate-900">Track progression</h3>
              <p className="text-[12px] text-slate-500 mt-0.5">Each step unlocks the next</p>
            </div>
            <div className="p-8">
              {tracks.map((track) => (
                <div key={track.id} className="track-section">
                  <div className="track-header">
                    <h4 className="track-title">{track.id} / {track.title}</h4>
                    <span className="track-count">
                      {track.steps.filter(s => s.status === 'done').length} of {track.steps.length} done
                    </span>
                  </div>

                  <div className="timeline-container">
                    <div className="timeline-line"></div>
                    {track.steps.map((step, idx) => (
                      <div key={idx} className="timeline-step">
                        <div className={`step-marker ${step.status}`}>
                          {step.status === 'done' && <Check size={13} strokeWidth={4} color="#ffffffff" />}
                          {step.status === 'rejected' && <X size={13} strokeWidth={4} color="#ef4444" />}
                        </div>
                        <div className="step-content">
                          <span className={`step-title ${step.status === 'pending' ? 'text-slate-400' : step.status === 'rejected' ? 'text-red-500' : 'text-slate-900'}`}>
                            {step.label}
                          </span>
                          {step.date && <span className="step-desc">Completed {step.date}</span>}
                          {step.status === 'active' && <span className="step-desc text-amber-500">In progress {step.desc && `· ${step.desc}`}</span>}
                          {step.status === 'rejected' && <span className="step-desc text-red-500">Rejected {step.desc && `· ${step.desc}`}</span>}
                          {step.status === 'pending' && <span className="step-desc">Not started {step.desc && `· ${step.desc}`}</span>}
                        </div>

                        {step.action && (
                          <div className="step-action">
                            {step.label === 'NDA Download' ? (
                              <button onClick={handleDownloadNDA} className="btn-action">
                                <Download size={14} /> Download
                              </button>
                            ) : step.label === 'Upload Signed NDA' ? (
                              <button onClick={() => document.getElementById('nda-file-input').click()} className="btn-action">
                                <Upload size={14} /> Upload
                              </button>
                            ) : step.label === 'Download SDK Files' ? (
                              <button onClick={() => setShowSdkModal(true)} className="btn-action">
                                <Download size={14} /> Download
                              </button>
                            ) : step.label === 'Request Test Cards' ? (
                              <button className="btn-action btn-primary-action" onClick={() => { }}>
                                Request EID Cards <span className="ml-1">›</span>
                              </button>
                            ) : (
                              <button className="btn-action" onClick={() => { }}>
                                {step.action}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <input
            id="nda-file-input"
            type="file"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleUploadNDA}
          />

          <div className="bottom-grid mt-8">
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
                    {(!hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED') && (
                      <button
                        onClick={handleDownloadNDA}
                        className="btn-action btn-primary-action h-10 px-5"
                      >
                        <Download size={16} /> Download Pre-filled NDA
                      </button>
                    )}

                    {(hasDownloadedNDA || establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED') && (
                      <button
                        onClick={() => document.getElementById('nda-file-input').click()}
                        className="btn-action h-10 px-5"
                      >
                        <Upload size={16} /> {establishmentDetails?.currentStatus === 'NDA_SIGNING_REJECTED' ? 'Re-upload Signed NDA' : 'Upload Signed NDA'}
                      </button>
                    )}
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
                  <div className="py-4 text-center text-slate-400 text-[12px]">No recent activity</div>
                )}
              </div>
            </div>

            {/* DOCUMENTS SECTION */}
            {(establishmentDetails?.documents || []).length > 0 && (
              <div className="journey-card lg:col-span-2">
                <div className="px-5 pt-4 pb-3 border-b border-slate-200">
                  <h3 className="text-[15px] font-semibold text-slate-800 leading-none">Tracking Documents</h3>
                </div>
                <div className="p-0">
                  {establishmentDetails.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between px-5 py-4 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-4">
                        <FileCode size={20} className="text-slate-400" />
                        <div>
                          <p className="text-[13px] font-bold text-slate-800 leading-tight">{doc.fileName}</p>
                          <p className="text-[11px] text-slate-400 font-medium">{doc.documentType}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${doc.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{doc.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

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

      {/* SDK Download Modal */}
      {showSdkModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setShowSdkModal(false)}></div>
          <div className="relative bg-white w-full max-w-[700px] rounded-[24px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
              <div>
                <h2 className="text-[18px] font-bold text-slate-900">Download SDK Files</h2>
                <p className="text-[12px] text-slate-500 mt-0.5">Select a category to download its SDK</p>
              </div>
              <button onClick={() => setShowSdkModal(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-1 overflow-hidden min-h-[400px]">
              {/* Sidebar Tabs */}
              <div className="w-[220px] bg-slate-50/50 border-r border-slate-100 p-3 overflow-y-auto">
                {isLoadingSoftwares ? (
                  <div className="text-[12px] text-slate-500 p-3 text-center">Loading categories...</div>
                ) : softwareData && softwareData.length > 0 ? (
                  softwareData.map((platform) => (
                    <button
                      key={platform.id}
                      onClick={() => setSelectedPlatform(platform)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all mb-1.5 ${selectedPlatform?.id === platform.id ? 'bg-white text-[#38BDF8] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] ring-1 ring-slate-200' : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'}`}
                    >
                      <Layers size={16} className={selectedPlatform?.id === platform.id ? 'text-[#38BDF8]' : 'text-slate-400'} />
                      <span className="truncate">{platform.name || platform.platformName || platform.title || 'Category'}</span>
                    </button>
                  ))
                ) : (
                  <div className="text-[13px] font-medium text-slate-500 p-6 text-center">No categories available</div>
                )}
              </div>

              {/* Content Area */}
              <div className="flex-1 p-6 overflow-y-auto bg-white">
                {selectedPlatform ? (
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800 mb-5">{selectedPlatform.name || selectedPlatform.platformName || selectedPlatform.title || ''} Versions</h3>
                    {(selectedPlatform.softwares || selectedPlatform.versions || selectedPlatform.platformVersions) && (selectedPlatform.softwares || selectedPlatform.versions || selectedPlatform.platformVersions).length > 0 ? (
                      <div className="space-y-3">
                        {(selectedPlatform.softwares || selectedPlatform.versions || selectedPlatform.platformVersions).map((ver, idx) => (
                          <div key={ver.id || idx} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all bg-white group">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:bg-[#38BDF8]/5 group-hover:border-[#38BDF8]/20 transition-colors">
                                <FileCode size={24} className="text-slate-400 group-hover:text-[#38BDF8] transition-colors" />
                              </div>
                              <div>
                                <p className="text-[15px] font-bold text-slate-900">v{ver.version}</p>
                                <p className="text-[12px] font-medium text-slate-500 mt-0.5">{ver.fileSize || 'SDK Package'}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDownloadSoftware(ver, selectedPlatform.name || selectedPlatform.platformName || selectedPlatform.title || 'Platform')}
                              className="px-5 py-2.5 bg-slate-50 hover:bg-[#38BDF8] hover:text-white text-slate-700 text-[13px] font-bold rounded-xl transition-all flex items-center gap-2"
                            >
                              <Download size={16} /> Download
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-100">
                          <FileCode size={28} className="text-slate-300" />
                        </div>
                        <p className="text-[14px] font-bold text-slate-700">No versions available</p>
                        <p className="text-[13px] font-medium text-slate-500 mt-1">There are no downloadable files for {selectedPlatform.name || selectedPlatform.platformName || selectedPlatform.title || 'this category'} yet.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6">
                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                      <Layers size={28} className="text-slate-300" />
                    </div>
                    <p className="text-[14px] font-bold text-slate-700">Select a category</p>
                    <p className="text-[13px] font-medium text-slate-500 mt-1">Choose a category from the sidebar to view available SDK versions and files.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingJourneyPage;
