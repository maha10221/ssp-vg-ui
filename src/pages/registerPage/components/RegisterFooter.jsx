import React from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

const RegisterFooter = ({ step, onBack, onContinue }) => {
  const navigate = useNavigate();

  return (
    <div className="w-full mt-6 flex justify-between items-center border-t border-slate-200 pt-5 pb-8">

      {/* LEFT SIDE */}
      {step === 1 ? (
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-slate-500 text-[13px] font-bold hover:text-slate-800 transition group"
        >
          <LuChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to home
        </button>
      ) : (
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-slate-500 text-[13px] font-bold hover:text-slate-800 transition group"
        >
          <LuChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>
      )}

      {/* RIGHT SIDE */}
      {step < 6 && (
        <button
          onClick={onContinue}
          className="flex items-center gap-1.5 bg-[#0f172a] text-white text-[13px] font-bold px-5 py-2 rounded-[4px] shadow-sm hover:bg-slate-800 transition active:scale-[0.98]"
        >
          Continue
          <LuChevronRight size={14} strokeWidth={2.5} />
        </button>
      )}

    </div>
  );
};

export default RegisterFooter;