import React from 'react';
import { LuSparkles, LuScan, LuCreditCard, LuChevronRight, LuFingerprint, LuQrCode, LuMinus, LuPlus, LuFocus, LuIdCard, LuWifi, LuContact } from 'react-icons/lu';
import { SERVICE_SETUP_FEE } from '../../../config';

const ServicesSelection = ({
  services,
  selectedServices,
  toggleService,
  quantity,
  setQuantity,
  serviceError,
  currentPage,
  totalPages,
  onPageChange,
  hardwareDetails,
  loading
}) => {
  console.log("Hardware Details in Component:", hardwareDetails);

  // Helper for feature icons
  const getFeatureIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('card') || n.includes('slot')) return <LuCreditCard size={14} strokeWidth={2.2} />;
    if (n.includes('nfc') || n.includes('contactless')) return <LuWifi size={14} strokeWidth={2.2} />;
    if (n.includes('qr') || n.includes('scan')) return <LuQrCode size={14} strokeWidth={2.2} />;
    if (n.includes('finger') || n.includes('biometric')) return <LuFingerprint size={14} strokeWidth={2.2} />;
    return <LuChevronRight size={14} strokeWidth={2.2} />;
  };
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 duration-400">
      <div className="mb-6">
        <h2 className="m-0 mb-1 text-[18px] font-[600] text-[#0f172a] tracking-tight">Choose services</h2>
        <p className="m-0 text-[12px] text-[#64748b] leading-relaxed font-medium">
          You can activate more services later from your portal.
        </p>
        {serviceError && (
          <p className="mt-2 text-[12px] text-[#e13a3a] font-semibold flex items-center gap-1.5 bg-red-50 py-1.5 px-3 rounded border border-red-100 w-max">
            Please select at least one service to continue.
          </p>
        )}
      </div>

      {/* Services List */}
      <div className="flex flex-col gap-3 mb-8 max-h-[460px] overflow-y-auto overflow-x-hidden pr-1 custom-scrollbar">
        {loading ? (
          // Skeleton Loader for Services
          [...Array(10)].map((_, i) => (
            <div key={i} className="flex items-start bg-white border border-[#e2e8f0] rounded-[8px] py-5 px-7 animate-pulse shadow-sm">
              <div className="w-[19px] h-[19px] bg-slate-100 rounded-[4px] mr-6 mt-1 shrink-0"></div>
              <div className="flex-1 flex flex-col pr-7">
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-4 bg-slate-100 rounded w-8"></div>
                  <div className="h-5 bg-slate-100 rounded w-1/2"></div>
                </div>
                <div className="h-3 bg-slate-100 rounded w-1/4 mt-1"></div>
              </div>
              <div className="shrink-0 min-w-[140px] flex justify-end">
                <div className="h-4 bg-slate-100 rounded w-20"></div>
              </div>
            </div>
          ))
        ) : (
          services.map(srv => {
            const isSelected = selectedServices.includes(srv.id);

            // Dynamic initials logic: first letter of first 4 words
            const initials = srv.title
              ? srv.title.split(/\s+/)
                .slice(0, 4)
                .map(word => word[0])
                .join('')
                .toUpperCase()
              : 'N/A';

            let cardClass = "flex items-start bg-white border rounded-[8px] py-5 px-7 cursor-pointer transition-all ";
            if (isSelected) {
              cardClass += "border-[#0f172a] shadow-sm";
            } else {
              cardClass += "border-[#e2e8f0] hover:border-[#cbd5e1]";
            }

            let checkboxClass = "w-[19px] h-[19px] border rounded-[4px] flex items-center justify-center mr-6 mt-1 shrink-0 transition-all ";
            if (isSelected) {
              checkboxClass += "bg-[#c5a04d] border-[#c5a04d] text-white";
            } else {
              checkboxClass += "border-[#cbd5e1] bg-white";
            }

            return (
              <div key={srv.id} className={`${cardClass} flex-col sm:flex-row gap-4 sm:gap-0`} onClick={() => toggleService(srv.id)}>
                <div className="flex items-start flex-1 min-w-0">
                  <div className={checkboxClass}>
                    {isSelected && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col pr-0 sm:pr-7 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <span className="bg-[#f1f5f9] text-[#64748b] text-[10px] font-bold py-0.5 px-2 rounded-[3px] tracking-wide font-mono uppercase shrink-0">{initials}</span>
                      <span className="font-semibold text-[#0f172a] text-[15px] tracking-tight truncate">{srv.title}</span>
                    </div>
                    {srv.tag && (
                      <div className="text-[#94a3b8] text-[11px] font-medium tracking-tight uppercase truncate">
                        {srv.tag}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center text-left sm:text-right shrink-0 sm:min-w-[140px] pl-[43px] sm:pl-0">
                  <div className="flex flex-col items-start sm:items-end gap-0.5">
                    <div className="flex items-center gap-3">
                      <span className="text-[#94a3b8] text-[12px] font-medium">Setup</span>
                      <span className="text-[#64748b] text-[13px] font-[700] min-w-[70px]">AED {SERVICE_SETUP_FEE || '5,000'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#94a3b8] text-[12px] font-medium">Per TXN</span>
                      <span className="text-[#64748b] text-[13px] font-[700] min-w-[70px]">AED {srv.basePrice}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-2 mb-8 px-1">
          <div className="text-[11px] text-[#64748b] font-bold tracking-tight uppercase">
            Page {currentPage + 1} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onPageChange(Math.max(0, currentPage - 1)); }}
              disabled={currentPage === 0}
              className={`flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-[4px] transition-all uppercase tracking-tight ${currentPage === 0
                ? "bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100"
                : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
            >
              Previous
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onPageChange(Math.min(totalPages - 1, currentPage + 1)); }}
              disabled={currentPage >= totalPages - 1}
              className={`flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold rounded-[4px] transition-all uppercase tracking-tight ${currentPage >= totalPages - 1
                ? "bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100"
                : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Hardware Devices Section */}
      <div className="mt-10">
        <h3 className="text-[15px] font-[800] text-[#0f172a] m-0 mb-4 flex items-center gap-2 tracking-tight">
          <LuSparkles size={16} className="text-[#c5a04d]" strokeWidth={2.5} />
          Hardware Devices <span className="text-[#94a3b8] font-normal ml-0.5">(Optional)</span>
        </h3>

        <div className="bg-[#fffbeb] text-[#92400e] py-3 px-4 rounded-[6px] flex items-center gap-3 text-[12px] mb-5 border border-[#fef3c7]">
          <LuFocus size={16} className="text-[#d97706] shrink-0" strokeWidth={2.5} />
          <p className="m-0 font-medium">Devices are recommended based on your selected services. You can order them later too.</p>
        </div>

        <div className="flex flex-col gap-4">
          {hardwareDetails ? (
            <>
              {/* Dynamic Reader Card */}
              <div className="bg-white border border-[#e2e8f0] rounded-[8px] p-4 shadow-sm">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-10 h-10 bg-[#eff6ff] text-[#2563eb] rounded-md flex items-center justify-center shrink-0">
                    <LuIdCard size={20} strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <h4 className="m-0 mb-1 text-[14px] font-[800] text-[#0f172a] tracking-tight">
                      {hardwareDetails.deviceName}
                    </h4>
                    <p className="m-0 text-[12px] text-[#64748b] font-medium leading-none">
                      {hardwareDetails.devicedescription}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {hardwareDetails.features?.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-[#f8fafc] p-3 rounded-[6px] border border-[#f1f5f9]">
                      <div className="w-7 h-7 bg-[#fefce8] text-[#ca8a04] rounded flex items-center justify-center shrink-0">
                        {getFeatureIcon(feat.featureName)}
                      </div>
                      <div>
                        <h5 className="m-0 text-[12px] font-[800] text-[#0f172a] tracking-tight">{feat.featureName}</h5>
                        <p className="m-0 text-[11px] text-[#64748b] font-medium leading-tight mt-0.5">{feat.featureDescription}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Quantity Selector Card */}
              <div className="bg-white border border-[#e2e8f0] rounded-[8px] p-4 flex items-center gap-4 shadow-sm">
                <div className="w-10 h-10 bg-[#eff6ff] text-[#2563eb] rounded-md flex items-center justify-center shrink-0">
                  <LuIdCard size={20} strokeWidth={2} />
                </div>
                <div className="flex-1">
                  <h4 className="m-0 mb-1 text-[14px] font-semibold text-[#0f172a] tracking-tight">
                    {hardwareDetails.deviceName}
                  </h4>
                  <p className="m-0 text-[12px] text-[#64748b] font-medium leading-none">
                    National ID Reader - AED {hardwareDetails.pricePerUnit?.toLocaleString()}/unit
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    className="w-8 h-8 flex items-center justify-center cursor-pointer text-[#64748b] bg-white border border-[#e2e8f0] rounded-[4px] hover:bg-[#f8fafc] transition-all"
                    onClick={() => setQuantity(Math.max(0, quantity - 1))}
                  >
                    <LuMinus size={14} strokeWidth={3} />
                  </button>
                  <div className="w-6 flex items-center justify-center font-[800] text-[#0f172a] text-[15px]">
                    {quantity}
                  </div>
                  <button
                    className="w-8 h-8 flex items-center justify-center cursor-pointer text-[#64748b] bg-white border border-[#e2e8f0] rounded-[4px] hover:bg-[#f8fafc] transition-all"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <LuPlus size={14} strokeWidth={3} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 bg-white border border-dashed border-slate-200 rounded-[8px]">
              <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin mb-3"></div>
              <p className="text-[12px] text-slate-500 font-medium tracking-tight">Loading hardware details...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServicesSelection;