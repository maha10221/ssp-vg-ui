import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, Layers, History, Wallet, Settings, Bell, Search, ChevronRight, Check, Clock3, ArrowRight, LogOut, Building2, MoreVertical, HelpCircle } from 'lucide-react';
import './DashboardPage.css';

const OnboardingJourney = ({ details, organization }) => {
  // Map API status to step number
  const getActiveStep = (status) => {
    switch (status) {
      case 'SUBMITTED': return 1;
      case 'IN_PROGRESS': return 2;
      case 'NDA_PENDING': return 3;
      case 'DEVELOPMENT': return 4;
      case 'TESTING': return 5;
      case 'DEPLOYMENT': return 6;
      case 'APPROVED': return 7;
      default: return 4; // Default to step 4 as seen in screenshot if unknown
    }
  };

  const activeStep = getActiveStep(details?.status);
  
  const steps = [
    { id: 1, label: 'Submitted', date: details?.submittedOn ? new Date(details.submittedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Feb 19' },
    { id: 2, label: 'In Progress', date: 'Feb 21' },
    { id: 3, label: 'Pending Signing NDA', date: 'Feb 27' },
    { id: 4, label: 'Under Development', status: 'active', subtext: 'In progress' },
    { id: 5, label: 'Testing In progress', status: 'pending' },
    { id: 6, label: 'Pending Deployment', status: 'pending' },
    { id: 7, label: 'Completed', status: 'pending', date: details?.approvedOn ? new Date(details.approvedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '' },
  ];

  return (
    <div className="onboarding-journey-content animate-in fade-in duration-500">
      <div className="onboarding-header mb-8">
        <span className="onboarding-tag">ONBOARDING</span>
        <h1 className="text-2xl font-bold text-[#0f172a] mt-2 mb-1">Onboarding Journey</h1>
        <p className="text-[14px] text-slate-500 font-medium">Legal onboarding track — must complete before you go live in production.</p>
      </div>

      {/* TRACK PROGRESSION CARD */}
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm mb-8">
        <div className="flex justify-between items-start mb-12">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900 m-0">Track progression</h3>
            <p className="text-[13px] text-slate-500 m-0 mt-1">Each step unlocks the next</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-[12px] font-bold text-slate-400 tracking-widest uppercase font-mono">TRACK 01</div>
             <div className="text-[14px] font-bold text-slate-900">{details?.establishmentNo || 'Request Number'}</div>
             <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold text-slate-500">{activeStep}/7 steps</span>
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                   <div className="h-full bg-[#c5a04d]" style={{width: `${(activeStep / 7) * 100}%`}}></div>
                </div>
             </div>
          </div>
        </div>

        {/* PROGRESS LINE */}
        <div className="relative flex justify-between items-center px-4">
          <div className="absolute left-8 right-8 h-[2px] bg-slate-100 z-0 top-[15px]">
             <div className="h-full bg-[#c5a04d]" style={{width: `${((activeStep - 1) / 6) * 100}%`}}></div>
          </div>
          
          {steps.map((step, idx) => {
            const isCompleted = step.id < activeStep || (details?.status === 'APPROVED' && step.id <= 7);
            const isActive = step.id === activeStep && details?.status !== 'APPROVED';
            
            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center min-w-[100px]">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isCompleted ? 'bg-[#c5a04d] text-white shadow-lg' : 
                  isActive ? 'bg-white border-4 border-[#0b1e42] text-[#0b1e42] scale-110 shadow-md' : 
                  'bg-white border-2 border-slate-200 text-slate-300'
                }`}>
                  {isCompleted ? <Check size={18} /> : 
                   isActive ? <span className="font-bold text-[13px]">{step.id}</span> : 
                   <span className="font-bold text-[13px]">{step.id}</span>}
                </div>
                <div className="mt-4 text-center">
                  <div className={`text-[12px] font-bold leading-tight ${isActive ? 'text-[#0b1e42]' : 'text-slate-700'}`}>{step.label}</div>
                  <div className="text-[11px] text-slate-400 font-medium mt-1 uppercase tracking-tight">
                    {step.date || step.subtext || ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-6">Next Action Instructions</h3>
            <p className="text-[15px] leading-relaxed text-slate-700 mb-8">
              {details?.status === 'APPROVED' ? 
                `Your registration for ${organization} has been successfully APPROVED. You can now access all validation gateway services.` :
                `Your request is currently Under Development. The ICP technical team is building and configuring the integration on your behalf. No action is required from you at this stage.`
              }
            </p>

            <div className="bg-slate-50 border border-slate-100 rounded-lg p-6">
              <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3 font-mono">STATUS DETAILS</span>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <span className="block text-[11px] text-slate-400 font-bold uppercase">Establishment No</span>
                    <span className="text-[14px] font-bold text-slate-800">{details?.establishmentNo || '—'}</span>
                 </div>
                 <div>
                    <span className="block text-[11px] text-slate-400 font-bold uppercase">Status</span>
                    <span className="text-[14px] font-bold text-[#c5a04d]">{details?.status || 'SUBMITTED'}</span>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-bold text-slate-900 m-0">Recent activity</h3>
              <LuMoreVertical className="text-slate-400 cursor-pointer" size={18} />
            </div>
            <div className="flex flex-col gap-6">
              {[
                { time: details?.approvedOn ? 'Today' : 'Yest.', title: details?.status === 'APPROVED' ? 'Final Approval Granted' : 'Application Submitted', sub: 'System' },
                { time: '11:08', title: 'Security review completed', sub: 'Internal' },
                { time: '09:20', title: 'Data validation passed', sub: 'Automated' },
              ].map((act, i) => (
                <div key={i} className="flex gap-4">
                  <span className="text-[11px] font-bold text-slate-300 min-w-[40px] pt-1 font-mono">{act.time}</span>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-bold text-slate-800">{act.title}</span>
                    <span className="text-[12px] text-slate-400 font-medium">{act.sub}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('onboarding');
  
  const { organization, establishmentDetails } = location.state || { 
    organization: 'AL FUTTAIM TECHNOLOGIES LLC', 
    establishmentDetails: null
  };

  const handleLogout = () => {
    sessionStorage.removeItem('accessToken');
    navigate('/LoginPage');
  };

  return (
    <div className="dashboard-container">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">VG</div>
          <div className="sidebar-title-box">
            <span className="sidebar-title">Validation Gateway</span>
            <span className="sidebar-subtitle">{organization?.toUpperCase()}</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">
            <h3 className="nav-section-title">OVERVIEW</h3>
            <button onClick={() => setActiveTab('dashboard')} className={`nav-item w-full bg-transparent border-none text-left cursor-pointer ${activeTab === 'dashboard' ? 'active' : ''}`}>
              <LayoutDashboard className="nav-icon" size={18} /> Dashboard
            </button>
            <button onClick={() => setActiveTab('onboarding')} className={`nav-item w-full bg-transparent border-none text-left cursor-pointer ${activeTab === 'onboarding' ? 'active' : ''}`}>
              <Map className="nav-icon" size={18} /> Onboarding Journey
              <span className="nav-badge">64%</span>
            </button>
          </div>
          <div className="nav-section">
            <h3 className="nav-section-title">OPERATIONS</h3>
            <button className="nav-item w-full bg-transparent border-none text-left cursor-default opacity-50"><Layers className="nav-icon" size={18} /> Services</button>
            <button className="nav-item w-full bg-transparent border-none text-left cursor-default opacity-50"><History className="nav-icon" size={18} /> Transactions</button>
          </div>
        </nav>
        <div className="sidebar-footer">
          <div className="portal-switch">
            <button className="portal-btn active">Establishment</button>
            <button className="portal-btn">ICP Admin</button>
          </div>
          <div className="user-profile" onClick={handleLogout} style={{ cursor: 'pointer' }}>
            <div className="user-avatar">OM</div>
            <div className="user-info">
              <span className="user-name">Omar Al Mansoori</span>
              <span className="user-role">Account Owner</span>
            </div>
            <LogOut className="logout-icon" size={16} />
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="breadcrumb">
            <span className="company-name">{organization}</span> / <span className="current-page uppercase text-[12px] tracking-wider">{activeTab === 'dashboard' ? 'Dashboard' : 'Onboarding Journey'}</span>
          </div>
          <div className="header-actions">
            <div className="search-box">
              <Search className="search-icon" size={16} />
              <input type="text" placeholder="Search..." />
            </div>
            <button className="icon-btn"><Bell size={18} /></button>
          </div>
        </header>
        <div className="dashboard-content">
          {activeTab === 'onboarding' ? (
            <OnboardingJourney details={establishmentDetails} organization={organization} />
          ) : (
            <div className="dashboard-view animate-in fade-in duration-500">
               <div className="content-header">
                  <div className="greeting-section">
                    <p className="establishment-label uppercase">ESTABLISHMENT - {organization}</p>
                    <h1 className="text-3xl font-bold">Good morning, Omar.</h1>
                  </div>
                </div>
                <div className="metric-cards">
                  <div className="card">
                    <div className="card-header"><span className="card-title uppercase">TXNS • TODAY</span></div>
                    <div className="card-body"><div className="card-value">9,240</div></div>
                  </div>
                  <div className="card">
                    <div className="card-header"><span className="card-title uppercase">SUCCESS RATE</span></div>
                    <div className="card-body"><div className="card-value">99.82%</div></div>
                  </div>
                </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
