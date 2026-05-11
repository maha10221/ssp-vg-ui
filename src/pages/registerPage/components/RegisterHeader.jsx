import React from 'react';

const RegisterHeader = ({ step }) => {
  return (
    <header className="flex flex-col bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 bg-slate-900 text-white flex items-center justify-center font-bold text-[14px] rounded-lg shadow-sm">
            VG
          </div>
          <div className="flex flex-col">
            <h1 className="m-0 text-[16px] font-bold text-slate-900 leading-none tracking-tight">Register establishment</h1>
            <p className="m-0 text-[10px] font-bold text-slate-400 uppercase tracking-[1.5px] mt-1.5 font-mono">
              STEP {step} OF 6 . {step === 1 ? 'COMPANY DETAILS' : step === 2 ? 'SERVICES' : step === 3 ? 'TECHNICAL PARTNER' : step === 4 ? 'DOCUMENTS' : step === 5 ? 'KYC VERIFICATION' : 'REVIEW & SUBMIT'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Progress Bar for Mobile/General */}
      <div className="w-full h-1 bg-slate-100 overflow-hidden">
        <div 
          className="h-full bg-[#c5a04d] transition-all duration-500 ease-out" 
          style={{ width: `${(step / 6) * 100}%` }}
        />
      </div>
    </header>
  );
};

export default RegisterHeader;
