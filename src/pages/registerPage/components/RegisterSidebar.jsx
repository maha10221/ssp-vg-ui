import React from 'react';
import { LuCheck } from 'react-icons/lu';

const RegisterSidebar = ({ currentStep, onStepClick }) => {
  const steps = [
    { num: 1, label: 'Company details' },
    { num: 2, label: 'Services & Hardware Devices' },
    { num: 3, label: 'Technical Partner' },
    { num: 4, label: 'Documents' },
    { num: 5, label: 'KYC verification' },
    { num: 6, label: 'Review & submit' }
  ];

  return (
    <aside className="w-[170px] shrink-0">
      <div className="relative">
        {/* Vertical tracking line - Perfectly centered in the small circles */}
        <div
          className="absolute left-[9px] top-[9px] bottom-[9px] w-[1px] bg-[#e2e8f0]"
          style={{ zIndex: 0 }}
        ></div>

        <ul className="list-none p-0 m-0 flex flex-col gap-8 relative" style={{ zIndex: 1 }}>
          {steps.map((step) => {
            const isCompleted = currentStep > step.num;
            const isActive = currentStep === step.num;
            const isAccessible = step.num <= currentStep;

            let labelClass = "text-[13px] transition-colors text-left tracking-tight leading-none ";
            if (isActive) {
              labelClass += "text-[#0f172a] font-[700]";
            } else {
              labelClass += "text-[#94a3b8] font-medium";
            }

            let numberClass = "w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold transition-all shrink-0 relative z-10 ";
            if (isCompleted) {
              numberClass += "bg-[#c5a04d] text-white border-[#c5a04d]";
            } else if (isActive) {
              numberClass += "bg-[#0f172a] text-white border-[#0f172a]";
            } else {
              numberClass += "bg-white border-[#e2e8f0] text-[#cbd5e1]";
            }

            return (
              <li key={step.num} className="relative flex items-center h-[18px]">
                <button
                  onClick={() => isAccessible && onStepClick(step.num)}
                  disabled={!isAccessible}
                  className={`flex items-center gap-3 w-full outline-none bg-transparent transition-all ${isAccessible ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed'}`}
                >
                  <div className={numberClass}>
                    {isCompleted ? (
                      <LuCheck size={10} strokeWidth={4} />
                    ) : step.num}
                  </div>
                  <span className={labelClass}>{step.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};

export default RegisterSidebar;
